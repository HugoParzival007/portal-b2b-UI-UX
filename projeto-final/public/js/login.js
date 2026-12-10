// Página /login (só com AUTH_MODE=identity, issue #22): login e escolha de contexto; depois volta à rota pedida.
import { showLogin, destinoSeguro } from './auth.js';
import { PROFILES } from './core.js';

const { perfil } = await showLogin({ labels: PROFILES });
location.replace(destinoSeguro(new URLSearchParams(location.search).get('next'), PROFILES[perfil].home));
