// Página /login (só com AUTH_MODE=identity): login e escolha de contexto; depois volta à rota pedida.
import { showLogin, destinoSeguro, PROFILES } from './auth.js';

const { perfil } = await showLogin({ labels: PROFILES });
location.replace(destinoSeguro(new URLSearchParams(location.search).get('next'), PROFILES[perfil].home));
