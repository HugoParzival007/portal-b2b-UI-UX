// Regras puras do Mercado (ESP-MRC-001) usadas pela interface real.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../public/js/mercado.js';

test('mercado.js não expõe mais API mockada nem tabelas PRODUTOS/EMPRESAS hardcoded', () => {
  assert.equal('createMercadoApi' in M, false);
  assert.equal('PRODUTOS' in M, false);
  assert.equal('EMPRESAS' in M, false);
  assert.equal('nomeEmpresa' in M, false);
  assert.equal('produtoPorId' in M, false);
});

test('lerQuantidade e quantidadeValida: positiva, até 2 casas decimais e máximo 9.999.999.999,99', () => {
  assert.deepEqual(M.lerQuantidade('12,5'), { ok: true, valor: 12.5 });
  assert.deepEqual(M.lerQuantidade('1.234,56'), { ok: true, valor: 1234.56 });
  assert.deepEqual(M.lerQuantidade('9.999.999.999,99'), { ok: true, valor: 9999999999.99 });
  for (const s of ['', '   ', '0', '0,00', '-1', '1,234', '12.5', '1,2,3', '1e3', '10000000000']) {
    assert.equal(M.lerQuantidade(s).ok, false, s);
  }
  assert.equal(M.quantidadeValida(12.5), true);
  assert.equal(M.quantidadeValida(0), false);
  assert.equal(M.quantidadeValida(1.234), false);
});

test('valorDe e motivoNaoApta (RN-07 com precoMaximo opcional)', () => {
  assert.equal(M.valorDe(20.5, 124), 2542);
  const oferta = { fornecedorId: 't-forn', precoUnitario: 135 };
  assert.equal(M.motivoNaoApta(oferta, null, 't-comp'), null);
  assert.equal(M.motivoNaoApta(oferta, { situacao: 'ENCERRADA', saldoNegociavel: 10 }, 't-comp'), 'Demanda encerrada');
  assert.equal(M.motivoNaoApta(oferta, { situacao: 'ABERTA', saldoNegociavel: 10, precoMaximo: 150 }, 't-forn'), 'Oferta da sua empresa');
  assert.equal(M.motivoNaoApta(oferta, { situacao: 'ABERTA', saldoNegociavel: 10, precoMaximo: 132 }, 't-comp'), 'Acima do seu preço máximo');
  assert.equal(M.motivoNaoApta(oferta, { situacao: 'ABERTA', saldoNegociavel: 10, precoMaximo: null }, 't-comp'), null);
  assert.equal(M.motivoNaoApta(oferta, { situacao: 'ABERTA', saldoNegociavel: 0, precoMaximo: null }, 't-comp'), 'Demanda sem saldo negociável');
});
