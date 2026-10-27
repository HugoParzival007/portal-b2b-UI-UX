"""Verifica o fallback HTTP. Não executa JavaScript nem navegador."""
from pathlib import Path
import importlib.util,threading,urllib.request
p=Path(__file__).resolve().parents[1]/'servir.py';spec=importlib.util.spec_from_file_location('servidor',p);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
server=m.ThreadingHTTPServer(('127.0.0.1',0),m.Handler);thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
expected=(p.parent/'Portal_B2B_Demonstracao.html').read_bytes()
try:
 for route in ['/dashboard','/fornecimentos','/demandas/nova','/negociacoes/NG-2048','/pedidos/PD-4578','/fretes/solicitacoes','/fretes/entregas/FR-1084']:
  with urllib.request.urlopen('http://127.0.0.1:'+str(server.server_port)+route) as r:
   body=r.read()
   assert r.status==200 and body==expected;print('PASSOU HTTP',route,r.status,'HTML completo',len(body),'bytes')
finally:server.shutdown();server.server_close()
print('7 rotas com HTTP200. Não comprova renderização no navegador.')
