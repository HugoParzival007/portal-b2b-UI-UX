// Carregamento pelo Vite; o protótipo continua sendo um script clássico.
// Isso preserva funções globais e bindings usados pelos handlers inline.
import prototypeScriptUrl from './main.js?url&no-inline';

const prototypeScript = document.createElement('script');
prototypeScript.src = prototypeScriptUrl;
prototypeScript.async = false;
document.body.append(prototypeScript);
