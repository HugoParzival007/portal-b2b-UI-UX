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
  let r;
  try {
    r = await fetch(path, { method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body && JSON.stringify(body) });
  } catch {
    throw Object.assign(new Error('Não foi possível conectar ao serviço de autenticação. Verifique sua conexão e tente novamente.'), { status: 0, code: 'ERR-NETWORK' });
  }
  const data = r.status === 204 ? null : await r.json().catch(() => null);
  if (!r.ok) throw Object.assign(new Error(data?.detail || 'Não foi possível concluir a autenticação.'), { status: r.status, code: data?.code });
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
// Erros de autenticação e troca de senha, pelo campo code (RFC 9457), sempre em formato amigável.
const ERRO_AUTH = {
  'ERR-AUTH-001': 'Não foi possível entrar porque o e-mail ou a senha estão incorretos.',
  'ERR-AUTH-002': 'Não é possível continuar porque sua sessão expirou. Entre novamente.',
  'ERR-AUTH-003': 'Não é possível entrar agora porque a conta foi bloqueada temporariamente após várias tentativas incorretas. Aguarde alguns minutos e tente novamente.',
  'ERR-AUTH-004': 'Não é possível entrar porque esta conta está suspensa. Fale com o administrador da sua empresa.',
  'ERR-CTX-001': 'Não é possível selecionar esta empresa porque sua conta não possui vínculo ativo com ela.',
  'ERR-CTX-002': 'Não é possível acessar esta empresa porque ela está suspensa. Fale com o administrador.',
  'ERR-CTX-003': 'Não é possível entrar com este perfil porque o escopo não está ativo para esta empresa.',
  'ERR-CTX-007': 'Não é possível continuar porque sua conta não tem permissão para esta ação.',
  'ERR-VAL-001': 'Não foi possível enviar os dados. Verifique o preenchimento dos campos e tente novamente.',
  'ERR-VAL-003': 'Não foi possível continuar porque o e-mail ou a senha não atendem ao formato exigido.',
  'ERR-CONFIG': 'Não foi possível concluir o acesso devido a uma pendência de configuração no servidor. Avise o suporte.',
  'ERR-NETWORK': 'Não foi possível conectar ao serviço de autenticação. Verifique sua conexão e tente novamente.',
};
const ERRO_TROCA = {
  'ERR-VAL-003': `Não foi possível salvar a nova senha porque ela está fora da política ou é igual à atual. ${POLITICA_SENHA}`,
  'ERR-AUTH-001': 'Não foi possível trocar a senha porque a senha temporária é inválida ou venceu (validade de 72 horas). Peça uma nova ao administrador da sua empresa.',
  'ERR-AUTH-004': 'Não é possível trocar a senha porque esta conta está suspensa. Fale com o administrador da sua empresa.',
};
function mensagemAuth(e, tabela = ERRO_AUTH) {
  if (e?.code && tabela[e.code]) return tabela[e.code];
  if (e?.code && ERRO_AUTH[e.code]) return ERRO_AUTH[e.code];
  if (!e?.status || [500, 502, 503, 504].includes(e.status)) return 'Não foi possível conectar ao serviço de autenticação no momento. Tente novamente em instantes.';
  if (e.status === 429) return 'Não é possível tentar novamente agora porque houve muitas tentativas seguidas. Aguarde alguns instantes.';
  if (e.status === 404) return 'Não foi possível concluir a ação porque o recurso solicitado não foi encontrado.';
  if (e.status === 403) return 'Não é possível executar esta ação porque o acesso não foi autorizado.';
  if (e.status === 401) return 'Não foi possível confirmar suas credenciais. Verifique os dados informados e tente novamente.';
  return 'Não foi possível concluir a ação no momento. Tente novamente em instantes.';
}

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
const EYE_OPEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>';
const passField = (id, autocomplete, extra = '') =>
  `<div class="password-wrap"><input id="${id}" type="password" autocomplete="${autocomplete}" required${extra}><button type="button" class="password-toggle" data-toggle-pass="${id}" aria-label="Mostrar senha" aria-pressed="false" title="Mostrar senha">${EYE_OPEN}</button></div>`;
function bindPasswordToggles(container) {
  container.querySelectorAll('[data-toggle-pass]').forEach((b) => {
    b.onclick = () => {
      const inp = container.querySelector(`#${b.dataset.togglePass}`);
      if (!inp) return;
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      const label = show ? 'Ocultar senha' : 'Mostrar senha';
      b.setAttribute('aria-pressed', String(show));
      b.setAttribute('aria-label', label);
      b.title = label;
      b.innerHTML = show ? EYE_OFF : EYE_OPEN;
    };
  });
}

// Tela de acesso própria (sem topbar/menu): login e, se a conta tiver mais de um vínculo, escolha de empresa e papel.
// Resolve com { perfil, user } quando há contexto válido. `labels` = PROFILES (perfil -> { label }).
export function showLogin({ labels = PROFILES } = {}) {
  const root = document.getElementById('auth-root');
  document.body.classList.add('auth-mode'); root.hidden = false; document.title = 'Entrar · Portal B2B';
  return new Promise((resolve) => {
    const focus = () => root.querySelector('input, button')?.focus();
    const showError = (el, text) => { el.innerHTML = `<strong>Aviso:</strong> ${esc(text)}`; el.hidden = false; };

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
          switchContext(o.tenant_id, o.scope).then((r) => finish(r.context, user)).catch((e) => showError(err, mensagemAuth(e)));
        };
      });
      root.querySelector('#auth-other').onclick = () => { logout().catch(() => { }); form(); };
      focus();
    }

    function form(error = '') {
      root.innerHTML = `<main class="card auth-card" id="auth-main">${BRAND}<h1>Entrar</h1><p class="auth-sub">Acesse o portal com a sua conta.</p>
        <form id="auth-form" novalidate>
          <div class="field"><label for="auth-email">E-mail</label><input id="auth-email" type="email" autocomplete="username" required></div>
          <div class="field"><label for="auth-pass">Senha</label>${passField('auth-pass', 'current-password')}</div>
          <div class="state state-error" role="alert" id="auth-err" ${error ? '' : 'hidden'}>${error ? `<strong>Aviso:</strong> ${esc(error)}` : ''}</div>
          <button type="submit" class="btn btn-primary btn-block">Entrar</button>
        </form><p class="auth-foot">Acesso protegido pelo Identity-Service.</p></main>`;
      const f = root.querySelector('#auth-form'), err = root.querySelector('#auth-err'), btn = f.querySelector('button[type="submit"]');
      bindPasswordToggles(f);
      f.onsubmit = async (e) => {
        e.preventDefault(); btn.disabled = true; err.hidden = true;
        const email = f.querySelector('#auth-email').value.trim(), senha = f.querySelector('#auth-pass').value;
        try {
          await entrar(email, senha);
        } catch (e2) {
          if (e2.code === 'ERR-AUTH-011') return trocaSenha(email, senha); // senha temporária: troca obrigatória
          showError(err, mensagemAuth(e2));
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
          <div class="field"><label for="auth-new">Nova senha</label>${passField('auth-new', 'new-password', ' aria-describedby="auth-policy"')}
            <p class="hint" id="auth-policy">${POLITICA_SENHA}</p></div>
          <div class="field"><label for="auth-new2">Confirme a nova senha</label>${passField('auth-new2', 'new-password')}</div>
          <div class="state state-error" role="alert" id="auth-err" hidden></div>
          <button type="submit" class="btn btn-primary btn-block">Salvar e entrar</button>
        </form><p class="auth-foot"><button type="button" class="btn-link" id="auth-other">Voltar ao login</button></p></main>`;
      const f = root.querySelector('#auth-form'), err = root.querySelector('#auth-err'), btn = f.querySelector('button[type="submit"]');
      bindPasswordToggles(f);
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
          showError(err, mensagemAuth(e2, ERRO_TROCA));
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
