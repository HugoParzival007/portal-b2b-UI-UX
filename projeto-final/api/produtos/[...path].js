// /api/produtos/{id}: mesmo handler do /api/auth/*, que também repassa as chamadas de Produtos.
export { default } from '../auth/[...path].js';
