"""Servidor local com fallback SPA. Não publica o projeto na Internet."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import argparse
root=Path(__file__).resolve().parent
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root),**kwargs)
 def do_GET(self):
  path=self.path.split('?',1)[0]
  if path=='/' or ('.' not in path.rsplit('/',1)[-1] and not path.startswith('/src/')):self.path='/Portal_B2B_Demonstracao.html'
  super().do_GET()
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--porta',type=int,default=8766);a=p.parse_args();server=ThreadingHTTPServer(('127.0.0.1',a.porta),Handler);print(f'Abrir http://127.0.0.1:{server.server_address[1]}',flush=True);server.serve_forever()
