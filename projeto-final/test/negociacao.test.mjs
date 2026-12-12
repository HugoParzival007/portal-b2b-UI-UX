// Regras puras de Negociação (ESP-NEG-001) usadas pela interface real.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as N from '../public/js/negociacao.js';

test('negociacao.js não expõe mais API mockada em memória', () => {
  assert.equal('createNegociacaoApi' in N, false);
});

test('participacoes pelo maior resto (RN-05)', () => {
  assert.deepEqual(N.participacoes([600, 1950]), [0.2353, 0.7647]);
  const t = N.participacoes([1, 1, 1]);
  assert.equal(Math.round(t.reduce((a, b) => a + b, 0) * 10000), 10000);
  assert.deepEqual(N.participacoes([600]), [1]);
  assert.equal(Math.round(N.participacoes([1, 99999]).reduce((a, b) => a + b, 0) * 10000), 10000);
  assert.ok(N.participacoes([1, 99999])[0] >= 0.0001);
});

test('lerValor e constantes de status (ESP-NEG-001)', () => {
  assert.deepEqual(N.lerValor('2.625,50'), { ok: true, valor: 2625.5 });
  assert.deepEqual(N.lerValor('0,01'), { ok: true, valor: 0.01 });
  for (const s of ['', '0', '-5', '1,234', 'abc']) assert.equal(N.lerValor(s).ok, false, s);
  assert.ok(N.FINAIS.includes('ENCERRADO') && N.FINAIS.includes('DESERTO'));
  assert.equal(N.STATUS_NEG.LEILAO_DIRETO.ENCERRADO, 'Encerrado com venda');
  assert.equal(N.STATUS_NEG.VENDA_DIRETA.ENCERRADO, 'Venda fechada');
});
