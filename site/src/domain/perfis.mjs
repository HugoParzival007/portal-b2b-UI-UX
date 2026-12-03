// Perfis e permissões DEMONSTRATIVOS. Não é autenticação nem autorização: tudo roda no navegador.
export const PROFILES = ['Comprador', 'Fornecedor', 'Transportadora'];
// Tela (chave de rota em app.js) -> perfil dono. Fonte única; antes ficava solta em app.js.
export const ROUTE_ROLE = { dashboard: 'Comprador', supplies: 'Fornecedor', demand: 'Comprador', negotiation: 'Comprador', order: 'Comprador', freight: 'Transportadora', tracking: 'Comprador' };
// Tela inicial de cada perfil após a entrada demonstrativa.
export const LANDING = { Comprador: 'dashboard', Fornecedor: 'supplies', Transportadora: 'freight' };
// Escopo do Identity-Service -> perfil do portal. TENANT_ADMIN fica de fora: o portal não tem tela de admin.
export const SCOPE_TO_PROFILE = { BUYER: 'Comprador', SUPPLIER: 'Fornecedor', CARRIER: 'Transportadora' };
export const canAccess = (profile, page) => ROUTE_ROLE[page] === profile;
export const pagesFor = profile => Object.keys(ROUTE_ROLE).filter(page => canAccess(profile, page));
