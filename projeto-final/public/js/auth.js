// Identidade real via Identity-Service.
// Fala apenas com o proxy same-origin /api/auth/*: o token fica no servidor, em cookie httpOnly.
// Sem dependências do DOM no carregamento do módulo (os testes importam perfilOf em Node).

// Escopo do Identity -> perfil do portal. Papel sem entrada aqui (ex.: SUPPORT_AGENT) é recusado no login.
export const SCOPE_TO_PERFIL = { BUYER: 'comprador', SUPPLIER: 'fornecedor', CARRIER: 'transportadora', TENANT_ADMIN: 'admin' };
export const perfilOf = (context) => SCOPE_TO_PERFIL[context?.active_scope];

export const PROFILES = {
  comprador: { label: 'Comprador', home: '/dashboard' },
  fornecedor: { label: 'Fornecedor', home: '/fornecimentos' },
  transportadora: { label: 'Transportadora', home: '/fretes/solicitacoes' },
  admin: { label: 'Administrador da empresa', home: '/pedidos' },
  suporte: { label: 'Suporte (somente leitura)', home: '/pedidos' },
};

export function availableContextOptions(contexts, current = null) {
  return (Array.isArray(contexts) ? contexts : []).flatMap((c) =>
    (Array.isArray(c.available_scopes) ? c.available_scopes : [])
      .filter((s) => SCOPE_TO_PERFIL[s])
      .map((scope) => ({
        tenant_id: c.tenant_id,
        legal_name: c.legal_name || '',
        scope,
        perfil: SCOPE_TO_PERFIL[scope],
        current: !!current && c.tenant_id === current.tenant_id && scope === current.active_scope,
      }))
  );
}

async function call(path, method, body) {
  const r = await fetch(path, { method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body && JSON.stringify(body) });
  const data = r.status === 204 ? null : await r.json().catch(() => null);
  if (!r.ok) throw Object.assign(new Error(data?.detail || 'Falha na autenticação'), { status: r.status, code: data?.code });
  return data;
}
export const login = (email, password) => call('/api/auth/login', 'POST', { email, password });
export const switchContext = (tenant_id, scope) => call('/api/auth/context', 'POST', { tenant_id, scope });
export const logout = () => call('/api/auth/logout', 'POST');
export const changePassword = (email, current_password, new_password) => call('/api/auth/change-password', 'POST', { email, current_password, new_password });

// Política do Identity para a senha nova (o servidor é quem decide; aqui só evita uma ida e volta). '' = ok.
// Classes Unicode como o char.IsUpper/IsLower/IsDigit/!IsLetterOrDigit do Identity: letra acentuada conta como letra.
export const POLITICA_SENHA = 'De 12 a 128 caracteres, com letra maiúscula, letra minúscula, número e caractere especial.';
export function problemaSenha(nova, atual) {
  if (nova.length < 12 || nova.length > 128 || !/\p{Lu}/u.test(nova) || !/\p{Ll}/u.test(nova) || !/\p{Nd}/u.test(nova) || !/[^\p{L}\p{Nd}]/u.test(nova)) return `A senha nova não atende à política. ${POLITICA_SENHA}`;
  if (nova === atual) return 'A senha nova precisa ser diferente da senha temporária.';
  return '';
}
// Erros da troca de senha, pelo campo code (RFC 9457), não pelo texto.
const ERRO_TROCA = {
  'ERR-VAL-003': `A senha nova não foi aceita: fora da política ou igual à atual. ${POLITICA_SENHA}`,
  'ERR-AUTH-001': 'Senha temporária inválida ou vencida (ela vale 72 horas). Peça uma nova ao administrador da sua empresa.',
  'ERR-AUTH-004': 'Conta suspensa. Fale com o administrador da sua empresa.',
};

// Fail-closed: exige {"mode":"identity"} explícito de /api/auth/mode e consulta a sessão em /api/auth/me.
// Falha de rede, timeout, status de erro ou modo inesperado lançam erro, e o portal não abre.
export async function detect() {
  const r = await fetch('/api/auth/mode', { cache: 'no-store', signal: AbortSignal.timeout(10_000) });
  const mode = r.ok ? await r.json().catch(() => null) : null;
  if (mode?.mode !== 'identity') throw new Error('Modo de acesso do portal desconhecido');
  const me = await fetch('/api/auth/me', { cache: 'no-store', signal: AbortSignal.timeout(10_000) });
  return {
    me: me.ok ? await me.json() : null,
    logistica: !!mode.logistica,
    demandas: !!mode.demandas,
    pedidos: !!mode.pedidos,
    produtos: !!mode.produtos,
    fornecimentos: !!mode.fornecimentos,
    mercado: !!mode.mercado,
    negociacoes: !!mode.negociacoes,
  };
}

// Tela de acesso com a rota de volta (servidor e navegador montam igual).
export const loginUrl = (path) => (path === '/' ? '/login' : `/login?next=${encodeURIComponent(path)}`);
// 401 numa chamada de dados (issue #37): o servidor já tentou o refresh; a sessão acabou, volta ao login e depois a esta tela.
// Não usar em /api/auth/login, onde 401 é senha errada.
export const loginSe401 = (status) => { if (status === 401 && typeof location !== 'undefined') location.replace(loginUrl(location.pathname + location.search)); };
// Volta do login: só caminho deste portal. Recusa //host, barra invertida e caracteres de controle (redirecionamento aberto).
export const destinoSeguro = (next, fallback) => (/^\/(?!\/)[^\\\x00-\x20]*$/.test(next || '') ? next : fallback);

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BRAND = '<div class="brand"><span class="brand-mark" aria-hidden="true">B2B</span><span class="brand-name">Portal B2B</span></div>';

// Tela de acesso própria (sem topbar/menu): login e, se a conta tiver mais de um vínculo, escolha de empresa e papel.
// Resolve com { perfil, user } quando há contexto válido. `labels` = PROFILES (perfil -> { label }).
export function showLogin({ labels = PROFILES } = {}) {
  const root = document.getElementById('auth-root');
  document.body.classList.add('auth-mode'); root.hidden = false; document.title = 'Entrar · Portal B2B';
  return new Promise((resolve) => {
    const focus = () => root.querySelector('input, button')?.focus();
    const showError = (el, text) => { el.textContent = text; el.hidden = false; };

    function finish(context, user) {
      const perfil = perfilOf(context);
      if (!perfil) { logout().catch(() => { }); form(`O papel ${context.active_scope} não tem tela neste portal.`); return; }
      root.hidden = true; root.innerHTML = ''; document.body.classList.remove('auth-mode');
      resolve({ perfil, user });
    }

    function picker(contexts, user) {
      const options = availableContextOptions(contexts);
      root.innerHTML = `<main class="card auth-card" id="auth-main">${BRAND}<h1>Escolha o contexto</h1><p class="auth-sub">Selecione a empresa e o papel desta sessão.</p>
        <div class="auth-options">${options.map((o, i) => `<button type="button" class="btn btn-primary" data-i="${i}">${esc(o.legal_name)} — ${esc(labels[o.perfil].label)}</button>`).join('') || '<p class="auth-sub">Nenhum papel desta conta tem tela no portal.</p>'}</div>
        <div class="state state-error" role="alert" id="auth-err" hidden></div>
        <p class="auth-foot"><button type="button" class="btn-link" id="auth-other">Entrar com outra conta</button></p></main>`;
      const err = root.querySelector('#auth-err');
      root.querySelectorAll('[data-i]').forEach((b) => {
        b.onclick = () => {
          const o = options[Number(b.dataset.i)];
          switchContext(o.tenant_id, o.scope).then((r) => finish(r.context, user)).catch((e) => showError(err, e.message));
        };
      });
      root.querySelector('#auth-other').onclick = () => { logout().catch(() => { }); form(); };
      focus();
    }

    function form(error = '') {
      root.innerHTML = `<main class="card auth-card" id="auth-main">${BRAND}<h1>Entrar</h1><p class="auth-sub">Acesse o portal com a sua conta.</p>
        <form id="auth-form" novalidate>
          <div class="field"><label for="auth-email">E-mail</label><input id="auth-email" type="email" autocomplete="username" required></div>
          <div class="field"><label for="auth-pass">Senha</label><input id="auth-pass" type="password" autocomplete="current-password" required></div>
          <div class="state state-error" role="alert" id="auth-err" ${error ? '' : 'hidden'}>${esc(error)}</div>
          <button type="submit" class="btn btn-primary btn-block">Entrar</button>
        </form><p class="auth-foot">Acesso protegido pelo Identity-Service.</p></main>`;
      const f = root.querySelector('#auth-form'), err = root.querySelector('#auth-err'), btn = f.querySelector('button');
      f.onsubmit = async (e) => {
        e.preventDefault(); btn.disabled = true; err.hidden = true;
        const email = f.querySelector('#auth-email').value.trim(), senha = f.querySelector('#auth-pass').value;
        try {
          await entrar(email, senha);
        } catch (e2) {
          if (e2.code === 'ERR-AUTH-011') return trocaSenha(email, senha); // senha temporária: troca obrigatória
          showError(err, e2.status === 502 ? 'Identity-Service indisponível. Tente novamente.' : e2.message);
          btn.disabled = false;
        }
      };
      focus();
    }

    async function entrar(email, senha) {
      const r = await login(email, senha);
      if (r.context) finish(r.context, r.user); else picker(r.contexts, r.user);
    }

    // Primeiro acesso (issue #21): a senha temporária digitada no login fica só nesta closure e vai no corpo da troca.
    function trocaSenha(email, atual) {
      root.innerHTML = `<main class="card auth-card" id="auth-main">${BRAND}<h1>Defina sua nova senha</h1><p class="auth-sub">É o seu primeiro acesso: troque a senha temporária para continuar.</p>
        <form id="auth-form" novalidate>
          <div class="field"><label for="auth-email">E-mail</label><input id="auth-email" type="email" autocomplete="username" value="${esc(email)}" readonly></div>
          <div class="field"><label for="auth-new">Nova senha</label><input id="auth-new" type="password" autocomplete="new-password" required aria-describedby="auth-policy">
            <p class="hint" id="auth-policy">${POLITICA_SENHA}</p></div>
          <div class="field"><label for="auth-new2">Confirme a nova senha</label><input id="auth-new2" type="password" autocomplete="new-password" required></div>
          <div class="state state-error" role="alert" id="auth-err" hidden></div>
          <button type="submit" class="btn btn-primary btn-block">Salvar e entrar</button>
        </form><p class="auth-foot"><button type="button" class="btn-link" id="auth-other">Voltar ao login</button></p></main>`;
      const f = root.querySelector('#auth-form'), err = root.querySelector('#auth-err'), btn = f.querySelector('button');
      root.querySelector('#auth-other').onclick = () => form();
      f.onsubmit = async (e) => {
        e.preventDefault(); err.hidden = true;
        const nova = f.querySelector('#auth-new').value;
        const invalida = problemaSenha(nova, atual) || (nova !== f.querySelector('#auth-new2').value ? 'As duas senhas não são iguais.' : '');
        if (invalida) { showError(err, invalida); return; }
        btn.disabled = true;
        try {
          await changePassword(email, atual, nova);
        } catch (e2) {
          showError(err, e2.status === 502 ? 'Identity-Service indisponível. Tente novamente.' : ERRO_TROCA[e2.code] || e2.message);
          btn.disabled = false; return;
        }
        // 204: a senha temporária deixou de valer. Entra com a nova; se falhar, volta ao login com aviso.
        await entrar(email, nova).catch(() => form('Senha alterada. Entre com a nova senha.'));
      };
      f.querySelector('#auth-new').focus();
    }
    form();
  });
}
