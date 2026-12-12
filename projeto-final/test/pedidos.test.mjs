// Regras puras de Pedidos (ESP-PED-001) usadas pela interface real.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../public/js/pedidos.js';

test('pedidos.js não expõe mais API mockada, massa fictícia nem tokens demo', () => {
  assert.equal('createPedidosApi' in P, false);
  assert.equal('massaPedidos' in P, false);
  assert.equal('COMPRADOR' in P, false);
  assert.equal('FORNECEDOR' in P, false);
  assert.equal('AGORA_REF' in P, false);
});

test('validarDestino: mensagens por campo e limites do contrato ESP-PED-001', () => {
  assert.deepEqual(P.validarDestino({ cidade: 'Anápolis', uf: 'GO' }, '2026-12-10'), {});
  assert.deepEqual(P.validarDestino({ cidade: 'Anápolis', uf: 'GO', dataEntregaDesejada: '2026-12-10' }, '2026-12-10'), {});
  assert.ok(P.validarDestino({ cidade: '', uf: 'GO' }, '2026-12-10').cidade);
  assert.ok(P.validarDestino({ cidade: 'a'.repeat(256), uf: 'GO' }, '2026-12-10').cidade);
  assert.ok(P.validarDestino({ cidade: 'X', uf: 'ZZ' }, '2026-12-10').uf);
  assert.ok(P.validarDestino({ cidade: 'X', uf: 'GO', dataEntregaDesejada: '2026-12-09' }, '2026-12-10').dataEntregaDesejada);
  assert.ok(P.validarDestino({ cidade: 'X', uf: 'GO', dataEntregaDesejada: '2026-02-30' }, '2026-01-01').dataEntregaDesejada);
  assert.ok(P.validarDestino({ cidade: 'X', uf: 'GO', extra: 1 }, '2026-12-10').corpo);
});
