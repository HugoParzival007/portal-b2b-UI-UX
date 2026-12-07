// /api/demandas/{id}: mesmo handler do /api/auth/*, que também repassa as chamadas de Demandas.
export { default } from '../auth/[...path].js';
