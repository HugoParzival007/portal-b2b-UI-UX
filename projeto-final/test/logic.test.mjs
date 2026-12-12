// Testes unitários das regras puras de validação, formatação e transformação de contratos das APIs reais.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import * as L from '../public/js/logic.js';

const PRODUTOS_EXEMPLO = [
  { produto_id: '35000000-0000-4000-8000-000000000001', nome: 'Soja em grão', categoria: 'GRAOS', unidade: 'TON', tipo_transporte: 'GRANEL', peso_unitario_kg: null },
  { produto_id: '35000000-0000-4000-8000-000000000002', nome: 'Farelo de soja', categoria: 'SUBPRODUTOS', unidade: 'KG', tipo_transporte: 'CARGA_SECA', peso_unitario_kg: 50 },
  { produto_id: '35000000-0000-4000-8000-000000000003', nome: 'Leite UHT integral', categoria: 'LATICINIOS', unidade: 'CX', tipo_transporte: 'REFRIGERADO', peso_unitario_kg: 12 },
];

test('fixtures.json e funções exclusivamente de mock não existem mais', () => {
  assert.equal(existsSync(new URL('../public/fixtures.json', import.meta.url)), false);
  assert.equal('demoId' in L, false);
  assert.equal('validateDemandaInfo' in L, false);
  assert.equal('demandaPayload' in L, false);
});

test('parseDecimal: pt-BR, casas decimais e formatos inválidos', () => {
  assert.deepEqual(L.parseDecimal('2', 3), { ok: true, value: 2000 });
  assert.deepEqual(L.parseDecimal('2,5', 3), { ok: true, value: 2500 });
  assert.deepEqual(L.parseDecimal('150,00', 2), { ok: true, value: 15000 });
  assert.deepEqual(L.parseDecimal('1.234,56', 2), { ok: true, value: 123456 });
  assert.equal(L.parseDecimal('1,2345', 3).error, 'casas');
  assert.equal(L.parseDecimal('1,234', 2).error, 'casas');
  assert.equal(L.parseDecimal('abc', 2).error, 'formato');
  assert.equal(L.parseDecimal('', 2).error, 'vazio');
  assert.deepEqual(L.parseDecimal('-1', 3), { ok: true, value: -1000 });
});

test('fornecimentoFromApi, KPIs, filtros e paginação', () => {
  const f1 = L.fornecimentoFromApi({
    fornecimento_id: 'f-1', produto_id: PRODUTOS_EXEMPLO[0].produto_id,
    preco: 152, quantidade_disponivel: 2500, origem: { cidade: 'Sorriso', uf: 'MT' }, atualizado_em: '2026-12-10T12:00:00Z',
  }, PRODUTOS_EXEMPLO);
  const f2 = L.fornecimentoFromApi({
    fornecimento_id: 'f-2', produto_id: PRODUTOS_EXEMPLO[1].produto_id,
    preco: 0, quantidade_disponivel: 500, origem: { cidade: 'Rio Verde', uf: 'GO' }, atualizado_em: '2026-12-10T12:00:00Z',
  }, PRODUTOS_EXEMPLO);
  const f3 = L.fornecimentoFromApi({
    fornecimento_id: 'f-3', produto_id: PRODUTOS_EXEMPLO[2].produto_id,
    preco: 42.9, quantidade_disponivel: 0, origem: { cidade: 'Uberlândia', uf: 'MG' }, atualizado_em: '2026-12-10T12:00:00Z',
  }, PRODUTOS_EXEMPLO);

  assert.deepEqual([f1.produto, f1.categoria, f1.unidade, L.origemTexto(f1.origem), f1.qtd_milesimos, f1.preco_centavos], ['Soja em grão', 'GRAOS', 'TON', 'Sorriso/MT', 2500000, 15200]);
  assert.deepEqual(L.fornecimentoKpis([f1, f2, f3]), { disponiveis: 1, semPreco: 1, zeradas: 1, estoqueMilesimos: 2500500 });

  assert.deepEqual(L.filterFornecimentos([f1, f2, f3], { q: 'soja', categoria: 'GRAOS' }).map((i) => i.id), ['f-1']);
  assert.deepEqual(L.filterFornecimentos([f1, f2, f3], { q: 'SÓJA' }).map((i) => i.id), ['f-1', 'f-2']);
  assert.deepEqual(L.filterFornecimentos([f1, f2, f3], { q: 'uberlandia' }).map((i) => i.id), ['f-3']);
  assert.equal(L.filterFornecimentos([f1, f2, f3], { q: 'inexistente' }).length, 0);

  const doze = Array.from({ length: 12 }, (_, i) => ({ id: i + 1 }));
  const p1 = L.paginate(doze, 1, 10);
  assert.deepEqual([p1.start, p1.end, p1.total, p1.hasPrev, p1.hasNext], [1, 10, 12, false, true]);
  const p2 = L.paginate(doze, 2, 10);
  assert.deepEqual([p2.start, p2.end, p2.items.length, p2.hasNext], [11, 12, 2, false]);
});

test('validateFornecimento e validateAlteracao seguem ESP-FRN-001', () => {
  const pid = PRODUTOS_EXEMPLO[0].produto_id;
  const ok = { produto_id: pid, quantidade: '2.500', preco: '150,00', cidade: ' Sorriso ', uf: 'MT' };
  const r = L.validateFornecimento(ok, PRODUTOS_EXEMPLO);
  assert.equal(r.valid, true);
  assert.deepEqual(r.corpo, { produto_id: pid, preco: 150, quantidade_disponivel: 2500, origem: { cidade: 'Sorriso', uf: 'MT' } });

  const e = (over, opts) => L.validateFornecimento({ ...ok, ...over }, PRODUTOS_EXEMPLO, opts).errors;
  assert.ok(e({ produto_id: '' }).produto_id);
  assert.ok(e({ produto_id: 'inexistente' }).produto_id);
  assert.equal(e({ quantidade: '0' }).quantidade, undefined);
  assert.ok(e({ quantidade: '-1' }).quantidade);
  assert.match(e({ quantidade: '1,5' }).quantidade, /inteiro/);
  assert.ok(e({ quantidade: '2.147.483.648' }).quantidade);
  assert.equal(e({ quantidade: '2.147.483.647' }).quantidade, undefined);
  assert.equal(e({ preco: '0' }).preco, undefined);
  assert.ok(e({ preco: '1,234' }).preco);
  assert.ok(e({ preco: '-0,01' }).preco);
  assert.equal(e({ cidade: 'a'.repeat(100) }).cidade, undefined);
  assert.ok(e({ cidade: 'a'.repeat(101) }).cidade);
  assert.ok(e({ uf: 'mt' }).uf);

  const semOrigem = L.validateFornecimento({ produto_id: pid, quantidade: '10', preco: '50', cidade: '', uf: '' }, PRODUTOS_EXEMPLO, { origemOpcional: true });
  assert.equal(semOrigem.valid, true);
  assert.deepEqual(semOrigem.corpo, { produto_id: pid, preco: 50, quantidade_disponivel: 10 });
  assert.ok(e({ cidade: 'Sorriso', uf: '' }, { origemOpcional: true }).uf);

  const it = { id: 'f-1', preco_centavos: 15200, qtd_milesimos: 2500000 };
  const v = (f, base = it) => L.validateAlteracao({ preco: '', repor: '', ...f }, base);
  assert.deepEqual(v({ preco: '12', repor: '5' }).corpo, { preco: 12, repor: 5 });
  assert.ok(v({}).errors.preco);
  assert.ok(v({ repor: '0' }).errors.repor);
  assert.match(v({ repor: '1,5' }).errors.repor, /inteiro/);
  assert.ok(v({ repor: '2.147.483.647' }).errors.repor);
  assert.deepEqual(v({ repor: '2.147.483.647' }, { qtd_milesimos: 0 }).corpo, { repor: 2147483647 });

  const t = '2026-12-10T12:00:00Z';
  const alt = L.aplicarAlteracao(it, { preco: 12, repor: 5 }, t);
  assert.deepEqual([alt.preco_centavos, alt.qtd_milesimos, alt.atualizado_em], [1200, 2505000, t]);
  const enc = L.aplicarAlteracao(it, { encerrar: true }, t);
  assert.deepEqual([enc.qtd_milesimos, enc.preco_centavos, enc.id], [0, it.preco_centavos, it.id]);
});

test('Produtos: validateProduto e tratamento RFC 7807', () => {
  const ok = { nome: ' Soja em grão ', categoria: 'GRAOS', unidade: 'TON', tipo_transporte: 'GRANEL', peso_unitario_kg: '' };
  assert.deepEqual(L.validateProduto(ok), {
    errors: {}, valid: true,
    corpo: { nome: 'Soja em grão', categoria: 'GRAOS', unidade: 'TON', tipo_transporte: 'GRANEL', peso_unitario_kg: null },
  });
  assert.equal(L.validateProduto({ ...ok, peso_unitario_kg: '1,035' }).corpo.peso_unitario_kg, 1.035);
  assert.ok(L.validateProduto({ ...ok, nome: 'A' }).errors.nome);
  assert.ok(L.validateProduto({ ...ok, nome: 'a'.repeat(151) }).errors.nome);
  assert.ok(L.validateProduto({ ...ok, categoria: 'INVALIDA' }).errors.categoria);
  assert.ok(L.validateProduto({ ...ok, unidade: 'M3' }).errors.unidade);
  assert.ok(L.validateProduto({ ...ok, tipo_transporte: 'AEREO' }).errors.tipo_transporte);
  assert.ok(L.validateProduto({ ...ok, peso_unitario_kg: '0' }).errors.peso_unitario_kg);
  assert.ok(L.validateProduto({ ...ok, peso_unitario_kg: '1,2345' }).errors.peso_unitario_kg);

  assert.match(L.mensagemErroApi(401, null), /sessão/i);
  assert.match(L.mensagemErroApi(403, null), /permissão/i);
  assert.match(L.mensagemErroApi(409, { codigo: 'PRODUTO_COM_MOVIMENTACAO' }), /movimentação|oferta/i);
  assert.match(L.mensagemErroApi(422, { code: 'EMPRESA_NAO_CADASTRADA' }), /empresa ainda não está cadastrada/i);
  assert.match(L.mensagemErroApi(422, { type: 'urn:problem:EMPRESA_SEM_ENDERECO' }), /endereço principal/i);
  assert.match(L.mensagemErroApi(422, { codigo: 'PRODUTO_INEXISTENTE' }), /catálogo/i);
  assert.match(L.mensagemErroApi(503, null, 'o serviço de Produtos'), /indisponível/i);
});

test('Demanda (ESP-DEM-001): validateDemandaReal, recorrência e payload camelCase', () => {
  const base = { produtoId: '35000000-0000-4000-8000-000000000001', quantidade: '500', unidade: 'TON', precoMaximo: '150,50', cidade: 'Goiânia', uf: 'GO', prazoDesejado: '2026-12-20', tipo: 'UNICA', frequencia: '', frequenciaSegundos: '' };
  assert.equal(L.validateDemandaReal(base, '2026-12-10').valid, true);
  assert.ok(L.validateDemandaReal({ ...base, quantidade: '0' }, '2026-12-10').errors.quantidade);
  assert.ok(L.validateDemandaReal({ ...base, quantidade: '1,5' }, '2026-12-10').errors.quantidade);
  assert.ok(L.validateDemandaReal({ ...base, unidade: 't' }, '2026-12-10').errors.unidade);
  assert.ok(L.validateDemandaReal({ ...base, uf: 'XX' }, '2026-12-10').errors.uf);
  assert.ok(L.validateDemandaReal({ ...base, prazoDesejado: '2026-12-09' }, '2026-12-10').errors.prazoDesejado);
  assert.equal(L.validateDemandaReal({ ...base, precoMaximo: '', prazoDesejado: '' }, '2026-12-10').valid, true);

  const pUnica = L.demandaRealPayload(base);
  assert.equal(pUnica.produtoId, base.produtoId);
  assert.equal(pUnica.quantidade, 500);
  assert.equal(pUnica.precoMaximo, 150.5);
  assert.deepEqual(pUnica.destino, { cidade: 'Goiânia', uf: 'GO' });
  assert.equal(pUnica.tipo, 'UNICA');
  assert.ok(pUnica.prazoDesejado.endsWith('Z'));
  assert.equal('frequencia' in pUnica, false);

  assert.equal(L.validateDemandaRecorrenciaReal({ frequencia: 'SEMANAL' }).valid, true);
  assert.ok(L.validateDemandaRecorrenciaReal({ frequencia: '' }).errors.frequencia);
  assert.ok(L.validateDemandaRecorrenciaReal({ frequencia: 'SEGUNDOS', frequenciaSegundos: '0' }).errors.frequenciaSegundos);
  assert.equal(L.validateDemandaRecorrenciaReal({ frequencia: 'SEGUNDOS', frequenciaSegundos: '60' }).valid, true);

  assert.equal(L.demandaRealPayload({ ...base, tipo: 'RECORRENTE', frequencia: 'SEMANAL' }).frequencia, 'SEMANAL');
  assert.equal(L.demandaRealPayload({ ...base, tipo: 'RECORRENTE', frequencia: 'SEGUNDOS', frequenciaSegundos: '60' }).frequenciaSegundos, 60);
});

test('countdown, relativeTime, validateOcorrencia e formatação pt-BR', () => {
  const ref = Date.parse('2026-12-10T10:00:00Z');
  const exp = Date.parse('2026-12-10T12:18:00Z');
  assert.equal(L.countdown(ref, exp).text, '02h 18min 00s');
  assert.equal(L.countdown(exp, exp).expired, true);
  assert.equal(L.countdown(exp + 3600000, exp).text, '00h 00min 00s');
  assert.equal(L.relativeTime(exp, ref), 'em 2 horas');
  assert.equal(L.relativeTime(ref, exp), 'há 2 horas');

  assert.equal(L.validateOcorrencia({ tipo: 'ATRASO', descricao: 'x' }).valid, true);
  assert.equal(L.validateOcorrencia({ tipo: 'ATRASO', descricao: 'x'.repeat(500) }).valid, true);
  assert.ok(L.validateOcorrencia({ tipo: 'ATRASO', descricao: 'x'.repeat(501) }).errors.descricao);
  assert.ok(L.validateOcorrencia({ tipo: '', descricao: 'x' }).errors.tipo);
  assert.ok(L.validateOcorrencia({ tipo: 'ATRASO', descricao: '   ' }).errors.descricao);

  assert.equal(L.formatBRL(245000000), 'R$ 2.450.000,00');
  assert.equal(L.formatBRL(15200), 'R$ 152,00');
  assert.equal(L.formatQty(2500000), '2.500');
  assert.equal(L.formatQty(2500), '2,5');
  assert.equal(L.formatDate('2026-12-20'), '20/12/2026');
  assert.equal(L.formatDateTime('2026-12-10T12:18:00-03:00'), '10/12/2026 12:18');
  assert.equal(L.spDay(Date.parse('2026-12-10T23:30:00-03:00')), '2026-12-10');
  assert.equal(L.normalize('Sorriso - MT'), L.normalize('sorriso-mt'));
});
