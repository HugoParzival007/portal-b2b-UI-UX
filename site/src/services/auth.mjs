import { SCOPE_TO_PROFILE } from '../domain/perfis.mjs';

// Cliente do proxy /api/auth/* (modo AUTH_MODE=identity). O token nunca passa por aqui: vive em cookie httpOnly.
async function call(path, method, body) {
  const r = await fetch(path, { method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body && JSON.stringify(body) });
  const data = r.status === 204 ? null : await r.json().catch(() => null);
  if (!r.ok) throw Object.assign(Error(data?.detail || 'Falha na autenticação'), { status: r.status, code: data?.code });
  return data;
}

// Perfil do portal para um contexto do Identity; undefined quando o escopo não tem tela (ex.: TENANT_ADMIN).
export const profileOf = context => SCOPE_TO_PROFILE[context?.active_scope];
export const login = (email, password) => call('/api/auth/login', 'POST', { email, password });
export const switchContext = (tenant_id, scope) => call('/api/auth/context', 'POST', { tenant_id, scope });
// undefined = modo demonstração (sem proxy o servidor devolve o index HTML); senão { me }, com me = null quando não há sessão.
export async function detect() {
  const r = await fetch('/api/auth/me');
  if (!(r.headers.get('content-type') || '').includes('json')) return undefined;
  return { me: r.ok ? await r.json() : null };
}
export const me =() => call('/api/auth/me', 'GET');
export const logout = () => call('/api/auth/logout', 'POST');
