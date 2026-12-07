// Identidade real via Identity-Service (só quando o servidor sobe com AUTH_MODE=identity).
// Fala apenas com o proxy same-origin /api/auth/*: o token fica no servidor, em cookie httpOnly.
// Sem dependências do DOM no carregamento do módulo (os testes importam perfilOf em Node).

// Escopo do Identity -> perfil do portal. Papel sem entrada aqui (ex.: SUPPORT_AGENT) é recusado no login.
export const SCOPE_TO_PERFIL = { BUYER: 'comprador', SUPPLIER: 'fornecedor', CARRIER: 'transportadora', TENANT_ADMIN: 'admin' };
export const perfilOf = (context) => SCOPE_TO_PERFIL[context?.active_scope];

async function call(path, method, body) {
  const r = await fetch(path, { method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body && JSON.stringify(body) });
  const data = r.status === 204 ? null : await r.json().catch(() => null);
  if (!r.ok) throw Object.assign(new Error(data?.detail || 'Falha na autenticação'), { status: r.status, code: data?.code });
  return data;
}
export const login = (email, password) => call('/api/auth/login', 'POST', { email, password });
export const switchContext = (tenant_id, scope) => call('/api/auth/context', 'POST', { tenant_id, scope });
export const logout = () => call('/api/auth/logout', 'POST');

// undefined = modo demonstração. Senão { me, logistica }, com me = null quando não há sessão e logistica = rastreamento real ligado.
// /api/auth/mode responde JSON em qualquer servidor deste projeto; num deploy estático (Vercel) cai no index.html e vira "demo".
export async function detect() {
  const mode = await fetch('/api/auth/mode').then((r) => ((r.headers.get('content-type') || '').includes('json') ? r.json() : null)).catch(() => null);
  if (mode?.mode !== 'identity') return undefined;
  const r = await fetch('/api/auth/me');
  return { me: r.ok ? await r.json() : null, logistica: !!mode.logistica };
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BRAND = '<div class="brand"><span class="brand-mark" aria-hidden="true">B2B</span><span class="brand-name">Portal B2B</span></div>';

// Tela de acesso própria (sem topbar/menu): login e, se a conta tiver mais de um vínculo, escolha de empresa e papel.
// Resolve com { perfil, user } quando há contexto válido. `labels` = PROFILES do core.js (perfil -> { label }).
export function showLogin({ labels }) {
  const root = document.getElementById('auth-root');
  document.body.classList.add('auth-mode'); root.hidden = false; document.title = 'Entrar · Portal B2B';
  return new Promise((resolve) => {
    const focus = () => root.querySelector('input, button')?.focus();
    const showError = (el, text) => { el.textContent = text; el.hidden = false; };

    function finish(context, user) {
      const perfil = perfilOf(context);
      if (!perfil) { logout().catch(() => {}); form(`O papel ${context.active_scope} não tem tela neste portal.`); return; }
      root.hidden = true; root.innerHTML = ''; document.body.classList.remove('auth-mode');
      resolve({ perfil, user });
    }

    function picker(contexts, user) {
      const options = contexts.flatMap((c) => c.available_scopes.filter((s) => SCOPE_TO_PERFIL[s]).map((s) => [c, s]));
      root.innerHTML = `<main class="card auth-card" id="auth-main">${BRAND}<h1>Escolha o contexto</h1><p class="auth-sub">Selecione a empresa e o papel desta sessão.</p>
        <div class="auth-options">${options.map(([c, s], i) => `<button type="button" class="btn btn-primary" data-i="${i}">${esc(c.legal_name)} — ${esc(labels[SCOPE_TO_PERFIL[s]].label)}</button>`).join('') || '<p class="auth-sub">Nenhum papel desta conta tem tela no portal.</p>'}</div>
        <div class="state state-error" role="alert" id="auth-err" hidden></div>
        <p class="auth-foot"><button type="button" class="btn-link" id="auth-other">Entrar com outra conta</button></p></main>`;
      const err = root.querySelector('#auth-err');
      root.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => {
        const [c, s] = options[Number(b.dataset.i)];
        switchContext(c.tenant_id, s).then((r) => finish(r.context, user)).catch((e) => showError(err, e.message));
      }; });
      root.querySelector('#auth-other').onclick = () => { logout().catch(() => {}); form(); };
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
        try {
          const r = await login(f.querySelector('#auth-email').value.trim(), f.querySelector('#auth-pass').value);
          if (r.context) finish(r.context, r.user); else picker(r.contexts, r.user);
        } catch (e2) {
          showError(err, e2.status === 502 ? 'Identity-Service indisponível. Tente novamente.' : e2.message);
          btn.disabled = false;
        }
      };
      focus();
    }
    form();
  });
}
