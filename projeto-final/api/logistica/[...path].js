// Mesmo handler do /api/auth/*: o proxy de auth também repassa as leituras do módulo de Logística.
export { default } from '../auth/[...path].js';
