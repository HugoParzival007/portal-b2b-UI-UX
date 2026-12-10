// Testes unitários das regras puras e da coerência das fixtures (node --test).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as L from '../public/js/logic.js';

const fx = JSON.parse(readFileSync(new URL('../public/fixtures.json', import.meta.url), 'utf8'));

test('UX-PED-03/04: linhas, subtotal e total em centavos; frete somado uma vez', () => {
  const t = L.orderTotals(fx['PED-A'].itens, fx['PED-A'].frete_centavos);
  assert.deepEqual(t.linhas, [5880000, 3200000, 3598000]);
  assert.equal(t.subtotal, 12678000);
  assert.equal(t.subtotal, fx['PED-A'].subtotal_centavos);
  assert.equal(t.total, 13498000);
  assert.equal(t.total, fx['PED-A'].total_centavos);
  assert.equal(L.formatBRL(t.total), 'R$ 134.980,00');
});

test('UX-PED-04/B: arredondamento half-up por linha sem float (1,005 un x R$1,00 = R$1,01)', () => {
  assert.equal(L.lineTotalCents(1005, 100), 101);
  assert.equal(L.lineTotalCents(1004, 100), 100);
  assert.equal(L.lineTotalCents(333, 1), 0);
  assert.equal(L.lineTotalCents(1500, 1), 2); // 1,5 centavo -> 2 (half-up)
  const t = L.orderTotals([{ qtd_milesimos: 1005, preco_centavos: 100 }, { qtd_milesimos: 1005, preco_centavos: 100 }], 50);
  assert.equal(t.subtotal, 202);
  assert.equal(t.total, 252);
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

test('UX-DASH-02: variações arredondadas 20/14/7/50', () => {
  const d = fx['DASH-A'];
  assert.deepEqual(d.kpi_atuais.map((v, i) => L.kpiVariation(v, d.kpi_anteriores[i])), [20, 14, 7, 50]);
});

test('UX-DASH-06: atividades em ordem decrescente e tempo relativo pelo relógio do cenário', () => {
  const d = fx['DASH-A'];
  const now = Date.parse(d.REFERENCE_DATE);
  const sorted = L.sortByDateDesc(d.atividades);
  assert.deepEqual(sorted.map((a) => a.id), ['ACT-01', 'ACT-02', 'ACT-03', 'ACT-04']);
  assert.deepEqual(sorted.map((a) => L.relativeTime(L.parseISO(a.data), now)), ['há 2 horas', 'há 4 horas', 'há 6 horas', 'há 1 dia']);
  assert.match(sorted[2].texto, /AgroBrasil/);
  assert.equal(d.atividade_pedido.fornecedor, fx['PED-A'].fornecedor);
});

const PRD = fx['PRD-A'].itens;
const forA = () => fx['FOR-A'].itens.map((i) => L.fornecimentoFromApi(i, PRD));

test('UX-FOR-01: KPIs de FOR-A = 7 com estoque, 6.600 t, 1 zerada (sem status, ESP-FRN-001)', () => {
  const items = forA();
  assert.deepEqual(L.fornecimentoKpis(items), { disponiveis: 7, semPreco: 0, zeradas: 1, estoqueMilesimos: 6600000 });
  const r = L.validateFornecimento({ produto_id: 'PROD-01', quantidade: '2', preco: '150', cidade: 'Sorriso', uf: 'MT' }, PRD);
  assert.deepEqual(r.corpo, fx['FOR-VALIDO']);
  const novo = L.fornecimentoFromApi({ ...r.corpo, fornecimento_id: 'X', unidade: 'TON', atualizado_em: '2025-04-14T21:00:00Z' }, PRD);
  assert.deepEqual(L.fornecimentoKpis([...items, novo]), { disponiveis: 8, semPreco: 0, zeradas: 1, estoqueMilesimos: 6602000 });
  // Preço 0 com estoque fica fora da vitrine do Mercado: não conta como oferta na vitrine.
  assert.deepEqual(L.fornecimentoKpis([...items, { ...novo, preco_centavos: 0 }]), { disponiveis: 7, semPreco: 1, zeradas: 1, estoqueMilesimos: 6602000 });
  // UN, CX e L não entram no estoque em toneladas; KG converte.
  assert.equal(L.fornecimentoKpis([{ unidade: 'L', qtd_milesimos: 5000 }, { unidade: 'KG', qtd_milesimos: 500000 }]).estoqueMilesimos, 500);
});

test('UX-FOR-02: fixtures no formato da API (produto do catálogo, origem {cidade, uf}, sem status)', () => {
  const cats = Object.keys(L.CATEGORIA_LABEL);
  for (const p of PRD) assert.ok(cats.includes(p.categoria) && Object.keys(L.UNIDADE_LABEL).includes(p.unidade), p.produto_id);
  for (const f of [...fx['FOR-A'].itens, ...fx['FOR-PAG'].itens]) {
    const p = PRD.find((x) => x.produto_id === f.produto_id);
    assert.ok(p, f.fornecimento_id);
    assert.equal(f.unidade, p.unidade);
    assert.deepEqual(Object.keys(f.origem).sort(), ['cidade', 'uf']);
    assert.ok(L.UFS_IBGE.includes(f.origem.uf));
    assert.equal(f.status, undefined);
  }
  const it = forA()[0];
  assert.deepEqual([it.produto, it.categoria, it.unidade, L.origemTexto(it.origem), it.qtd_milesimos, it.preco_centavos], ['Soja em grão', 'GRAOS', 'TON', 'Sorriso/MT', 2500000, 15200]);
});

test('UX-FOR-03: filtros combinados, sem acento/maiúsculas, vazio e limpar', () => {
  const items = forA();
  assert.deepEqual(L.filterFornecimentos(items, { q: 'soja', categoria: 'GRAOS' }).map((i) => i.id), ['FOR-01']);
  assert.deepEqual(L.filterFornecimentos(items, { q: 'SÓJA' }).map((i) => i.id), ['FOR-01', 'FOR-04', 'FOR-07']);
  assert.deepEqual(L.filterFornecimentos(items, { q: 'oleo' }).map((i) => i.id), ['FOR-07']);
  assert.deepEqual(L.filterFornecimentos(items, { q: 'graos' }).map((i) => i.id), ['FOR-01', 'FOR-02', 'FOR-06']);
  assert.deepEqual(L.filterFornecimentos(items, { q: 'parana' }).map((i) => i.id), ['FOR-05']);
  assert.equal(L.filterFornecimentos(items, { q: 'inexistente-xyz' }).length, 0);
  assert.equal(L.filterFornecimentos(items, {}).length, 8);
});

test('UX-FOR-08: paginação 10 por página (FOR-PAG e FOR-A)', () => {
  const pag = fx['FOR-PAG'].itens;
  const p1 = L.paginate(pag, 1, 10);
  assert.deepEqual([p1.start, p1.end, p1.total, p1.hasPrev, p1.hasNext], [1, 10, 12, false, true]);
  const p2 = L.paginate(pag, 2, 10);
  assert.deepEqual([p2.start, p2.end, p2.items.length, p2.hasNext], [11, 12, 2, false]);
  assert.equal(L.paginate(pag, 99, 10).page, 2);
  const a = L.paginate(fx['FOR-A'].itens, 1, 10);
  assert.deepEqual([a.start, a.end, a.total, a.hasNext], [1, 8, 8, false]);
});

test('UX-FOR-06: validações do fornecimento e corpo da API-04', () => {
  const ok = { produto_id: 'PROD-01', quantidade: '2.500', preco: '150,00', cidade: ' Sorriso ', uf: 'MT' };
  const r = L.validateFornecimento(ok, PRD);
  assert.equal(r.valid, true);
  assert.deepEqual(r.corpo, { produto_id: 'PROD-01', preco: 150, quantidade_disponivel: 2500, origem: { cidade: 'Sorriso', uf: 'MT' } });
  const e = (over, opts) => L.validateFornecimento({ ...ok, ...over }, PRD, opts).errors;
  assert.ok(e({ produto_id: '' }).produto_id);
  assert.ok(e({ produto_id: 'PROD-X' }).produto_id); // evita 422 PRODUTO_INEXISTENTE
  assert.equal(e({ quantidade: '0' }).quantidade, undefined); // 0 é aceito no cadastro (fora da vitrine)
  assert.equal(L.validateFornecimento({ ...ok, quantidade: '0' }, PRD).corpo.quantidade_disponivel, 0);
  assert.ok(e({ quantidade: '-1' }).quantidade);
  assert.match(e({ quantidade: '1,5' }).quantidade, /inteiro/);
  assert.match(e({ quantidade: '1,234' }).quantidade, /inteiro/);
  assert.ok(e({ quantidade: '2.147.483.648' }).quantidade);
  assert.equal(e({ quantidade: '2.147.483.647' }).quantidade, undefined);
  assert.equal(e({ preco: '0' }).preco, undefined); // RN-16: preço zero é permitido
  assert.ok(e({ preco: '1,234' }).preco);
  assert.ok(e({ preco: 'abc' }).preco);
  assert.ok(e({ preco: '-0,01' }).preco);
  assert.ok(e({ cidade: '   ' }).cidade);
  assert.equal(e({ cidade: 'a'.repeat(100) }).cidade, undefined);
  assert.ok(e({ cidade: 'a'.repeat(101) }).cidade);
  assert.ok(e({ uf: 'mt' }).uf);
  assert.ok(e({ uf: 'XX' }).uf);
  // Com origemOpcional=true (modo real quando empresa já pode ter endereço principal): origem vazia é omitida.
  const semOrigem = L.validateFornecimento({ produto_id: 'PROD-01', quantidade: '10', preco: '50', cidade: '', uf: '' }, PRD, { origemOpcional: true });
  assert.equal(semOrigem.valid, true);
  assert.deepEqual(semOrigem.corpo, { produto_id: 'PROD-01', preco: 50, quantidade_disponivel: 10 });
  // Preencher só cidade ou só UF continua exigindo o par completo.
  assert.ok(e({ cidade: 'Sorriso', uf: '' }, { origemOpcional: true }).uf);
  assert.ok(e({ cidade: '', uf: 'MT' }, { origemOpcional: true }).cidade);
});

test('UX-FOR-09: alterar e encerrar seguem a API-07 (preco, repor inteiro 1..2147483647, encerrar)', () => {
  const it = forA()[0];
  const v = (f, base = it) => L.validateAlteracao({ preco: '', repor: '', ...f }, base);
  assert.deepEqual(v({ preco: '12', repor: '5' }).corpo, { preco: 12, repor: 5 });
  assert.deepEqual(v({ preco: '0' }).corpo, { preco: 0 });
  assert.ok(v({}).errors.preco); // corpo vazio não é aceito
  assert.ok(v({ repor: '0' }).errors.repor);
  assert.match(v({ repor: '1,5' }).errors.repor, /inteiro/);
  assert.ok(v({ repor: '2.147.483.648' }).errors.repor);
  assert.ok(v({ repor: '2.147.483.647' }).errors.repor); // passaria de 2.147.483.647 com os 2.500 atuais
  assert.deepEqual(v({ repor: '2.147.483.647' }, { qtd_milesimos: 0 }).corpo, { repor: 2147483647 });
  const t = '2025-04-15T12:00:00Z';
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

test('UX-DEM-02/05: campos obrigatórios e limites de data', () => {
  const ref = '2025-04-14';
  const base = { produto: 'Soja em grão', quantidade: '500', unidade: 't', local: 'Goiânia-GO', data: '2025-04-20', tipo: 'recorrente' };
  assert.equal(L.validateDemandaInfo(base, ref).valid, true);
  assert.ok(L.validateDemandaInfo({ ...base, quantidade: '0' }, ref).errors.quantidade);
  assert.ok(L.validateDemandaInfo({ ...base, data: '2025-04-13' }, ref).errors.data);
  assert.equal(L.validateDemandaInfo({ ...base, data: '2025-04-14' }, ref).valid, true);
  const r = L.validateRecorrencia({ ...base, frequencia: 'semanal', fim: '2025-04-19' });
  assert.equal(r.errors.fim, 'Data final não pode anteceder a primeira entrega.');
  assert.equal(L.validateRecorrencia({ ...base, frequencia: 'semanal', fim: '2025-04-20' }).valid, true);
  assert.equal(L.validateRecorrencia({ ...base, frequencia: 'semanal', fim: '2025-04-21' }).valid, true);
  assert.ok(L.validateRecorrencia({ ...base, frequencia: '', fim: '2025-04-21' }).errors.frequencia);
});

test('UX-DEM-04/B: payload de demanda única não contém recorrência', () => {
  const f = { produto: 'Soja', quantidade: '500', unidade: 't', local: 'Goiânia-GO', data: '2025-04-20', tipo: 'unica', frequencia: 'semanal', fim: '2025-05-20' };
  assert.equal('recorrencia' in L.demandaPayload(f), false);
  assert.deepEqual(L.demandaPayload({ ...f, tipo: 'recorrente' }).recorrencia, { frequencia: 'semanal', fim: '2025-05-20', quantidade_por_ocorrencia: true });
});

test('Demanda real (issue #31): validateDemandaReal, recorrência e payload camelCase', () => {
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

test('UX-NEG-02/04: total = 500 t x preço; ordenação crescente por valor, empate por ID', () => {
  const n = fx['NEG-A'];
  for (const p of n.propostas) assert.equal(L.lineTotalCents(n.quantidade_t * 1000, p.preco_t_centavos), p.total_centavos);
  assert.deepEqual(L.sortPropostas(n.propostas, 'asc').map((p) => [p.fornecedor, p.total_centavos / 100]), [['AgroBrasil', 2450000], ['CoopAgro', 2560000], ['CampoFértil', 2710000]]);
  const tie = [{ id: 'B', total_centavos: 1 }, { id: 'A', total_centavos: 1 }];
  assert.deepEqual(L.sortPropostas(tie).map((p) => p.id), ['A', 'B']);
});

test('UX-NEG-01/08: contador nunca negativo e expira em expiresAt', () => {
  const n = fx['NEG-A'];
  const ref = Date.parse(n.REFERENCE_DATE);
  const exp = Date.parse(n.expiresAt);
  assert.equal(L.countdown(ref, exp).text, '02h 18min 00s');
  assert.equal(L.countdown(exp - 1000, exp).expired, false);
  assert.equal(L.countdown(exp, exp).expired, true);
  assert.equal(L.countdown(exp + 3600000, exp).text, '00h 00min 00s');
});

test('UX-NEG-06: contraproposta valor positivo, prazo inteiro positivo, mensagem até 500', () => {
  assert.equal(L.validateContraproposta({ valor: '2400000', prazo: '10', mensagem: '' }).valid, true);
  assert.ok(L.validateContraproposta({ valor: '0', prazo: '10' }).errors.valor);
  assert.ok(L.validateContraproposta({ valor: '10', prazo: '1,5' }).errors.prazo);
  assert.ok(L.validateContraproposta({ valor: '10', prazo: '0' }).errors.prazo);
  assert.equal(L.validateContraproposta({ valor: '10', prazo: '1', mensagem: 'x'.repeat(500) }).valid, true);
  assert.ok(L.validateContraproposta({ valor: '10', prazo: '1', mensagem: 'x'.repeat(501) }).errors.mensagem);
});

test('UX-FRT-02/03: ordem por coleta desc com empate por ID; filtros combinados', () => {
  const c = fx['FRT-A'].cargas;
  assert.deepEqual(L.sortCargas(c).map((x) => x.id), ['FRT-12', 'FRT-10', 'FRT-11', 'FRT-09', 'FRT-08', 'FRT-06', 'FRT-07', 'FRT-04', 'FRT-05', 'FRT-03', 'FRT-02', 'FRT-01']);
  assert.deepEqual(L.filterCargas(c, { origem: 'Sorriso-MT', destino: 'Santos-SP', carga: 'soja' }).map((x) => x.id), ['FRT-01']);
  assert.deepEqual(L.filterCargas(c, { origem: 'sorriso - mt', destino: 'SANTOS-sp', carga: 'SOJA' }).map((x) => x.id), ['FRT-01']);
  assert.deepEqual(L.filterCargas(c, { data: '2025-04-21' }).map((x) => x.id), ['FRT-10', 'FRT-11']);
  assert.equal(L.filterCargas(c, { origem: 'Sorriso-MT', data: '2025-04-15' }).length, 0);
  assert.equal(L.filterCargas(c, {}).length, 12);
});

test('UX-FRT-05/06: cotação - limites de igualdade aceitos e inválidos bloqueados', () => {
  const carga = fx['FRT-A'].cargas[0];
  const ref = '2025-04-14';
  const ok = { valor: '8200,00', entrega: '2025-04-18', validade: '2025-04-14', observacoes: '' };
  assert.equal(L.validateCotacao(ok, carga, ref).valid, true);
  assert.equal(L.validateCotacao({ ...ok, entrega: '2025-04-14' }, carga, ref).valid, true);
  assert.ok(L.validateCotacao({ ...ok, valor: '0' }, carga, ref).errors.valor);
  assert.ok(L.validateCotacao({ ...ok, valor: '1,234' }, carga, ref).errors.valor);
  assert.ok(L.validateCotacao({ ...ok, entrega: '2025-04-13' }, carga, ref).errors.entrega);
  assert.ok(L.validateCotacao({ ...ok, entrega: '2025-04-19' }, carga, ref).errors.entrega);
  assert.ok(L.validateCotacao({ ...ok, validade: '2025-04-13' }, carga, ref).errors.validade);
  assert.ok(L.validateCotacao({ ...ok, entrega: '' }, carga, ref).errors.entrega);
  assert.equal(L.validateCotacao({ ...ok, observacoes: 'x'.repeat(500) }, carga, ref).valid, true);
  assert.ok(L.validateCotacao({ ...ok, observacoes: 'x'.repeat(501) }, carga, ref).errors.observacoes);
});

test('UX-RAS-02/05: datas absolutas, relativo pelo relógio do cenário e conversão t/kg', () => {
  const r = fx['RAS-A'];
  const now = Date.parse(r.REFERENCE_DATE);
  assert.equal(L.formatDateTime(r.previsao), '26/09/2025 14:30');
  assert.equal(L.relativeTime(L.parseISO(r.previsao), now), 'em 2 dias');
  assert.equal(L.relativeTime(L.parseISO(r.previsao), now + 86400000), 'em 1 dia');
  assert.equal(L.formatQty(r.quantidade_kg), '24');
  assert.equal(L.formatBRL(r.valor_centavos), 'R$ 192.000,00');
  assert.notEqual(r.rota_percentual, Math.round((r.eventos_concluidos / r.eventos_total) * 100));
});

test('UX-RAS-08: ocorrência exige tipo e descrição 1..500', () => {
  assert.equal(L.validateOcorrencia({ tipo: 'Atraso', descricao: 'x' }).valid, true);
  assert.equal(L.validateOcorrencia({ tipo: 'Atraso', descricao: 'x'.repeat(500) }).valid, true);
  assert.ok(L.validateOcorrencia({ tipo: 'Atraso', descricao: 'x'.repeat(501) }).errors.descricao);
  assert.ok(L.validateOcorrencia({ tipo: '', descricao: 'x' }).errors.tipo);
  assert.ok(L.validateOcorrencia({ tipo: 'Atraso', descricao: '   ' }).errors.descricao);
});

test('UX-GLB-12: IDs únicos, referências existentes e cenários coerentes', () => {
  const ids = [
    ...fx['FOR-A'].itens.map((i) => i.fornecimento_id), ...fx['PRD-A'].itens.map((p) => p.produto_id), ...fx['FRT-A'].cargas.map((c) => c.id), ...fx['NEG-A'].propostas.map((p) => p.id),
    ...fx['DASH-A'].negociacoes.map((n) => n.id), ...fx['DASH-A'].atividades.map((a) => a.id), ...fx['DASH-A'].cotacoes.map((c) => c.id),
    ...fx['RAS-A'].eventos.map((e) => e.id), ...fx['RAS-A'].documentos.map((d) => d.id), fx['PED-A'].id, fx['RAS-A'].id,
  ];
  // NG-2048 aparece no dashboard como referência à negociação NEG-A (mesma entidade, não duplicata).
  assert.ok(fx['DASH-A'].negociacoes.some((n) => n.id === fx['NEG-A'].id));
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(fx['FOR-PAG'].itens.map((i) => i.fornecimento_id)).size, 12);
  const routes = ['/negociacoes/NG-2048', '/pedidos/PD-4578'];
  for (const a of [...fx['DASH-A'].atividades, ...fx['DASH-A'].negociacoes]) if (a.rota) assert.ok(routes.includes(a.rota));
  const ng = fx['DASH-A'].negociacoes.find((n) => n.id === 'NG-2048');
  assert.equal(ng.valor_centavos, fx['NEG-A'].propostas.find((p) => p.fornecedor === ng.fornecedor).total_centavos);
  assert.equal(fx['PED-A'].servico_frete.valor_centavos, fx['PED-A'].frete_centavos);
  assert.equal(fx['PED-A'].destino, fx['PED-A'].servico_frete.destino);
  assert.equal(fx['RAS-A'].eventos.filter((e) => e.concluido).length, fx['RAS-A'].eventos_concluidos);
  assert.equal(fx['RAS-A'].eventos.length, fx['RAS-A'].eventos_total);
  for (const c of fx['FRT-A'].cargas) assert.ok(c.coleta <= c.prazo);
  assert.notEqual(fx['NEG-A'].REFERENCE_DATE, fx['PED-A'].REFERENCE_DATE);
  assert.match(fx['RAS-A'].REFERENCE_DATE, /^2025-09/);
});

test('formatação pt-BR', () => {
  assert.equal(L.formatBRL(245000000), 'R$ 2.450.000,00');
  assert.equal(L.formatBRL(15200), 'R$ 152,00');
  assert.equal(L.formatQty(2500000), '2.500');
  assert.equal(L.formatQty(2500), '2,5');
  assert.equal(L.formatDate('2025-04-20'), '20/04/2025');
  assert.equal(L.formatDateTime('2025-04-10T12:18:00-03:00'), '10/04/2025 12:18');
  assert.equal(L.spDay(Date.parse('2025-04-14T23:30:00-03:00')), '2025-04-14');
  assert.equal(L.normalize('Sorriso - MT'), L.normalize('sorriso-mt'));
});
