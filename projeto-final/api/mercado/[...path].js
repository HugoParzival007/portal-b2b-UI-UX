// /api/mercado/*: mesmo handler do /api/auth/*, que também repassa as chamadas do Mercado.
export { default } from '../auth/[...path].js';
