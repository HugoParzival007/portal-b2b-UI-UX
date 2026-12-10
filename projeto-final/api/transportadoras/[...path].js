// Mesmo handler do /api/auth/*: o proxy de auth também repassa as rotas de transportadoras do grupo 5.
export { default } from '../auth/[...path].js';
