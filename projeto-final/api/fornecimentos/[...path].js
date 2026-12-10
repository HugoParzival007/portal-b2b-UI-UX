// /api/fornecimentos/{id}: mesmo handler do /api/auth/*, que também repassa as chamadas de Fornecimentos.
export { default } from '../auth/[...path].js';
