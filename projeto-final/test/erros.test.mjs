// Testes unitários do tratamento centralizado de erros e avisos amigáveis (public/js/erros.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as E from '../public/js/erros.js';

const JS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'js');

test('erros.js: produto duplicado e conflitos de cadastro viram aviso amigável claro', () => {
  assert.match(E.mensagemErroApi(409, { codigo: 'PRODUTO_DUPLICADO' }, 'o serviço de Produtos', 'cadastrar o produto'), /já existe um produto cadastrado com esse nome/i);
  assert.match(E.mensagemErroApi(409, { detail: 'duplicate key value violates unique constraint uq_produto_nome' }, 'o serviço de Produtos', 'cadastrar o produto'), /já existe um produto cadastrado com esse nome/i);
  assert.match(E.mensagemErroApi(409, { detail: 'Já existe um produto com este nome.' }, 'o serviço de Produtos', 'cadastrar o produto'), /já existe um produto cadastrado com esse nome/i);
  assert.match(E.mensagemErroApi(409, { codigo: 'PRODUTO_COM_MOVIMENTACAO', detail: 'Produto em uso' }, 'o serviço de Produtos', 'excluir o produto'), /movimentação ou oferta vinculada/i);
  assert.match(E.mensagemErroApi(409, null, 'o serviço de Produtos', 'cadastrar o produto'), /Não é possível salvar o produto/i);
});

test('erros.js: todos os status HTTP comuns (400..504 e rede 0) retornam avisos amigáveis sem código cru ou inglês', () => {
  const casos = [
    [0, null, /temporariamente indisponível/i],
    [400, { detail: 'Bad Request' }, /inválidos ou estão incompletos/i],
    [401, { detail: 'Unauthorized' }, /sessão expirou/i],
    [403, { detail: 'Forbidden' }, /não tem permissão/i],
    [404, { detail: 'Not Found' }, /não foi encontrado/i],
    [405, { detail: 'Method Not Allowed' }, /não é permitida/i],
    [408, null, /demorou para responder/i],
    [409, { detail: 'Conflict' }, /conflito/i],
    [413, null, /tamanho máximo permitido/i],
    [415, null, /formato dos dados enviados/i],
    [422, { detail: 'Unprocessable Entity' }, /não atendem às regras/i],
    [429, { detail: 'Too Many Requests' }, /muitas tentativas/i],
    [500, { detail: 'Internal Server Error' }, /instabilidade interna/i],
    [502, { detail: 'Bad Gateway' }, /temporariamente indisponível/i],
    [503, { detail: 'Service Unavailable' }, /temporariamente indisponível/i],
    [504, { detail: 'Gateway Timeout' }, /demorou para responder/i],
  ];
  for (const [status, data, esperado] of casos) {
    const msg = E.mensagemErroApi(status, data, 'o serviço de Produtos', 'executar esta ação');
    assert.match(msg, esperado, `status ${status}: ${msg}`);
    assert.doesNotMatch(msg, /Internal Server Error|Not Found|Bad Request|Forbidden|Unauthorized|404|500|Erro:/i, `status ${status} vazou texto técnico: ${msg}`);
  }
});

test('erros.js: lista de validação humana é preservada e texto técnico SQL/stack é filtrado', () => {
  const val = E.mensagemErroApi(422, { codigo: 'VALIDACAO_INVALIDA', errors: [{ mensagem: 'O peso unitário deve ser maior que zero.' }] });
  assert.equal(val, 'O peso unitário deve ser maior que zero.');

  const sql = E.mensagemErroApi(500, { detail: 'SQLAlchemy IntegrityError: null value in column "nome"\nTraceback...' }, 'o serviço de Produtos', 'cadastrar o produto');
  assert.doesNotMatch(sql, /SQLAlchemy|IntegrityError|Traceback/);
  assert.match(sql, /Não foi possível cadastrar o produto/i);
});

test('erros.js: mensagemProblemaServico prioriza catálogo amigável sobre detail técnico', () => {
  const m1 = E.mensagemProblemaServico({ status: 404, body: { codigo: 'PEDIDO_NAO_ENCONTRADO', detail: '404 Not Found' } });
  assert.match(m1, /Não foi possível encontrar este pedido/i);
  assert.doesNotMatch(m1, /404|Not Found/);

  const m2 = E.mensagemProblemaServico({ status: 403, body: { codigo: 'CONFLITO_DE_INTERESSE', detail: 'Forbidden' } });
  assert.match(m2, /própria empresa/i);
});

test('avisoHtml, blocoAvisoHtml e toda a UI usam "Aviso:" em vez de "Erro:"', () => {
  const html = E.blocoAvisoHtml('Não é possível cadastrar o produto porque já existe um produto com esse nome.', { retry: true, cid: 'cid-123' });
  assert.match(html, /<strong>Aviso:<\/strong>/);
  assert.doesNotMatch(html, /<strong>Erro:<\/strong>/);
  assert.match(html, /Protocolo de atendimento:/);

  for (const file of ['app.js', 'auth.js', 'core.js', 'erros.js', 'pages.js']) {
    const src = readFileSync(path.join(JS_DIR, file), 'utf8');
    assert.doesNotMatch(src, /<strong>Erro:<\/strong>/, `${file} ainda exibe "<strong>Erro:</strong>"`);
  }
});
