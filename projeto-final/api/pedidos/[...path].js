// /api/pedidos/{id}[/historico|/destino]: mesmo handler do /api/auth/*, que também repassa as chamadas de Pedidos.
export { default } from '../auth/[...path].js';
