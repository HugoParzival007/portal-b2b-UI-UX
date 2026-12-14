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

test('valorDe, demandaAberta e motivoNaoApta (RN-07 com precoMaximo opcional; campos da API-05 e API-06)', () => {
  assert.equal(M.valorDe(20.5, 124), 2542);
  assert.equal(M.demandaAberta({ situacao: 'AGUARDANDO', prazoVencido: false }), true);
  assert.equal(M.demandaAberta({ situacao: 'AGUARDANDO', prazoVencido: true }), false);
  assert.equal(M.demandaAberta({ situacao: 'ATENDIDA', prazoVencido: false }), false);
  assert.equal(M.demandaAberta({ situacao: 'CANCELADA' }), false);
  const oferta = { fornecedorId: 't-forn', preco: 135 };
  const aberta = { situacao: 'AGUARDANDO', prazoVencido: false, saldoNegociavel: 10 };
  assert.equal(M.motivoNaoApta(oferta, null, 't-comp'), null);
  assert.equal(M.motivoNaoApta(oferta, { ...aberta, situacao: 'CANCELADA' }, 't-comp'), 'Demanda encerrada');
  assert.equal(M.motivoNaoApta(oferta, { ...aberta, prazoVencido: true }, 't-comp'), 'Demanda encerrada');
  assert.equal(M.motivoNaoApta(oferta, { ...aberta, precoMaximo: 150 }, 't-forn'), 'Oferta da sua empresa');
  assert.equal(M.motivoNaoApta(oferta, { ...aberta, precoMaximo: 132 }, 't-comp'), 'Acima do seu preço máximo');
  assert.equal(M.motivoNaoApta(oferta, { ...aberta, precoMaximo: null }, 't-comp'), null);
  assert.equal(M.motivoNaoApta(oferta, { ...aberta, saldoNegociavel: 0, precoMaximo: null }, 't-comp'), 'Demanda sem saldo negociável');
});
