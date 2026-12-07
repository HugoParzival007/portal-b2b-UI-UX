import test from 'node:test';
import assert from 'node:assert/strict';
import { progressoEstimado, percentual, horaDoModulo, intervaloPolling, etapasConcluidas, mensagemErro, ErroLogistica } from '../public/js/logistica.js';

const T = (iso) => Date.parse(iso);
const emTransito = { status: 'EM_TRANSITO', progresso: 0.5, posicaoEm: '2026-12-07T10:00:00Z', previsaoChegada: '2026-12-07T20:00:00Z' };

test('progresso estimado segue a fórmula do grupo 5 e nunca mostra 100% antes do ENTREGUE', () => {
  assert.equal(progressoEstimado(emTransito, T('2026-12-07T10:00:00Z')), 0.5);
  assert.equal(progressoEstimado(emTransito, T('2026-12-07T15:00:00Z')), 0.75); // 0,5 + 0,5 × 5/10
  assert.equal(progressoEstimado(emTransito, T('2026-12-07T09:00:00Z')), 0.5, 'antes da posição não volta');
  assert.equal(progressoEstimado(emTransito, T('2026-12-08T00:00:00Z')), 0.999, 'passou da previsão: para em 99,9%');
  assert.equal(percentual(progressoEstimado(emTransito, T('2026-12-08T00:00:00Z'))), 99);
  assert.equal(progressoEstimado({ ...emTransito, progresso: 1 }, 0), 0.999);
  assert.equal(progressoEstimado({ status: 'ENTREGUE', progresso: 0.98 }, 0), 1);
  assert.equal(progressoEstimado({ status: 'AGUARDANDO_COLETA', progresso: 0, posicaoEm: null, previsaoChegada: null }, 0), 0);
  assert.equal(progressoEstimado({ ...emTransito, posicaoEm: null }, T('2026-12-07T15:00:00Z')), 0.5, 'sem posição: progresso informado');
  assert.equal(progressoEstimado({ ...emTransito, previsaoChegada: emTransito.posicaoEm }, T('2026-12-07T15:00:00Z')), 0.5, 'previsão inválida');
});

test('relógio do módulo avança pelo fator desde a leitura; polling de 2 s só com relógio acelerado', () => {
  const base = { horaDoModulo: '2026-12-07T10:00:00Z', fator: 360, lidoEm: 1000 };
  assert.equal(horaDoModulo(base, 1000), T('2026-12-07T10:00:00Z'));
  assert.equal(horaDoModulo(base, 11000), T('2026-12-07T11:00:00Z')); // 10 s reais × 360 = 1 h
  assert.equal(intervaloPolling(1), 5000);
  assert.equal(intervaloPolling(360), 2000);
});

test('eventos concluídos contam etapas distintas, não posições repetidas', () => {
  const ev = ['VIAGEM_ALOCADA', 'COLETA_REALIZADA', 'POSICAO', 'POSICAO', 'OCORRENCIA'].map((tipo) => ({ tipo }));
  assert.equal(etapasConcluidas(ev), 3);
  assert.equal(etapasConcluidas([]), 0);
});

test('mensagens de erro por status e código do grupo 5', () => {
  assert.match(mensagemErro(new ErroLogistica(401, {})), /sessão expirou/);
  assert.match(mensagemErro(new ErroLogistica(403, { codigo: 'CONTEXTO_NAO_SELECIONADO' })), /empresa/);
  assert.match(mensagemErro(new ErroLogistica(404, { codigo: 'ENTREGA_NAO_ENCONTRADA' })), /não encontrada/);
  assert.match(mensagemErro(new ErroLogistica(0, null)), /não respondeu/);
  assert.match(mensagemErro(new ErroLogistica(502, { code: 'ERR-UPSTREAM' })), /não respondeu/);
});
