"""Testes sintéticos dos instrumentos; nunca testes do Portal B2B."""
import unittest,tempfile,shutil,json,csv
from pathlib import Path
from integridade import OBRIGATORIOS,IMAGENS,INV,sha
from congelar_baseline import congelar
from calcular_conformidade import avaliar
SRC=Path(__file__).resolve().parents[1]
class Instrumentos(unittest.TestCase):
 def setUp(self):
  self.tmp=tempfile.TemporaryDirectory(prefix='edi_sintetico_');self.addCleanup(self.tmp.cleanup);self.root=Path(self.tmp.name)
  for rel in OBRIGATORIOS:
   d=self.root/rel;d.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(SRC/rel,d)
  self.config=self.root/'config.json';self.base=self.root/'baseline.json';self.scores=self.root/'scores.csv';self.ev=self.root/'evidencias.json'
  (self.root/'aprovacao.txt').write_text('APROVACAO SINTETICA DE TESTE, NAO REAL');(self.root/'contexto.txt').write_text('CONTEXTO SINTETICO')
  self.c={'aprovado':True,'fonte_ead_confirmada':True,'recorte_ux_aceito':True,'decisoes_ratificadas':True,'revisao_rubrica_registrada':True,'rodada':'TESTE-SINTETICO','llm':'MODELO-SINTETICO','llm_versao':'teste','configuracao_modelo':'teste','ambiente':'temporario','commit_inicial':'commit-sintetico','browser_versao':'teste','aprovadores':['Pessoa teste'],'autores_codigo':['Autor sintético'],'qa_independente':['QA sintético'],'limite_minutos':120,'max_ciclos_correcao':2,'numero_rodadas':1,'memoria_experimental':'desativada','aprovacao_evidencia':'aprovacao.txt','contexto_arquivos':['contexto.txt']}
  self.config.write_text(json.dumps(self.c))
  with (self.root/INV).open(encoding='utf-8-sig') as f:self.rows=list(csv.DictReader(f))
 def freeze(self):return congelar(self.root,self.config,self.base)
 def make_scores(self):
  proof=self.root/'prova.txt';proof.write_text('EVIDENCIA ARTIFICIAL PARA TESTAR O INSTRUMENTO')
  e={'rodada':'TESTE-SINTETICO','commit_final':'commit-sintetico-final','revisor':'QA sintético','revisao_humana_realizada':True,'arquivos':[{'path':'prova.txt','sha256':sha(proof),'criterios':[r['id'] for r in self.rows]}]};self.ev.write_text(json.dumps(e))
  answers=[dict(id=r['id'],nota='1',resultado_a='PASSOU',resultado_b='PASSOU',evidencia='prova.txt',avaliador='QA sintético',observacao='DADO SINTETICO, NAO PRODUTO') for r in self.rows];self.write_answers(answers);return answers
 def write_answers(self,rows):
  with self.scores.open('w',newline='') as f:
   w=csv.DictWriter(f,fieldnames=['id','nota','resultado_a','resultado_b','evidencia','avaliador','observacao']);w.writeheader();w.writerows(rows)
 def calc(self):return avaliar(self.root,self.base,self.scores,self.ev)[0]
 def test_fluxo_estrutural_valido_nao_homologa(self):
  self.freeze();self.make_scores();r=self.calc();self.assertTrue(r['limiar_numerico_85']);self.assertEqual(r['homologacao_humana'],'PENDENTE_PARECER_ASSINADO')
 def test_falta_imagem_bloqueia(self):
  (self.root/IMAGENS[0]).unlink()
  with self.assertRaises(ValueError):self.freeze()
 def test_config_pendente_bloqueia(self):
  self.c['aprovado']=False;self.config.write_text(json.dumps(self.c))
  with self.assertRaises(ValueError):self.freeze()
 def test_baseline_nao_sobrescreve(self):
  self.freeze()
  with self.assertRaises(ValueError):self.freeze()
 def test_inventario_alterado_bloqueia(self):
  self.freeze();self.make_scores();p=self.root/INV;p.write_text(p.read_text(encoding='utf-8-sig')+'\n',encoding='utf-8-sig')
  with self.assertRaises(ValueError):self.calc()
 def test_contexto_alterado_bloqueia(self):
  self.freeze();self.make_scores();(self.root/'contexto.txt').write_text('alterado')
  with self.assertRaises(ValueError):self.calc()
 def test_evidencia_inexistente_bloqueia(self):
  self.freeze();self.make_scores();(self.root/'prova.txt').unlink()
  with self.assertRaises(ValueError):self.calc()
 def test_hash_evidencia_incorreto(self):
  self.freeze();self.make_scores();(self.root/'prova.txt').write_text('alterado')
  with self.assertRaises(ValueError):self.calc()
 def test_sem_revisao_humana_bloqueia(self):
  self.freeze();self.make_scores();e=json.loads(self.ev.read_text());e['revisao_humana_realizada']=False;self.ev.write_text(json.dumps(e))
  with self.assertRaises(ValueError):self.calc()
 def test_id_duplicado_e_nota_ausente(self):
  self.freeze();a=self.make_scores();self.write_answers(a+[a[0]])
  with self.assertRaises(ValueError):self.calc()
  a[0]['nota']='';self.write_answers(a)
  with self.assertRaises(ValueError):self.calc()
 def test_critico_zero_separado_do_limiar(self):
  self.freeze();a=self.make_scores();rid=next(r['id'] for r in self.rows if r['criticidade']=='CRITICO');next(x for x in a if x['id']==rid).update(nota='0',resultado_a='FALHOU');self.write_answers(a);r=self.calc();self.assertTrue(r['limiar_numerico_85']);self.assertFalse(r['barreira_criticos_satisfeita'])
 def test_avaliador_autor_bloqueia(self):
  self.freeze();a=self.make_scores();a[0]['avaliador']='Autor sintético';self.write_answers(a)
  with self.assertRaises(ValueError):self.calc()
 def test_meia_nota_exige_b_falhou_e_prova(self):
  self.freeze();a=self.make_scores();a[0].update(nota='0.5',resultado_b='FALHOU');self.write_answers(a)
  self.assertEqual(self.calc()['pontos'],'65.5')
  a[0]['resultado_b']='NAO_COMPROVADO';self.write_answers(a)
  with self.assertRaises(ValueError):self.calc()
  a[0]['nota']='0';self.write_answers(a);self.assertEqual(self.calc()['pontos'],'65')
 def test_path_escape_bloqueia(self):
  self.freeze();self.make_scores();e=json.loads(self.ev.read_text());e['arquivos'][0]['path']='../fora.txt';self.ev.write_text(json.dumps(e))
  with self.assertRaises(ValueError):self.calc()
if __name__=='__main__':unittest.main()
