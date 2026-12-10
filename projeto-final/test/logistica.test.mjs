import test from 'node:test';
import assert from 'node:assert/strict';
import { progressoEstimado, percentual, horaDoModulo, intervaloPolling, etapasConcluidas, mensagemErro, ErroLogistica, validarCotacao, diaSeguinte, mensagemCotacao, mensagemTransportadora, textoDesempenho, mensagemEscolha, mensagemFrete, temSinoReal, rotuloSino, contadorSino, situacaoEntregaPedido, mensagemOcorrencia, mensagemDocumento, validarMotorista, validarVeiculo, mensagemFrota } from '../public/js/logistica.js';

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

// Cotação digitada da transportadora (ESP-TRP-001 API-08, RN-08), issue #20.
const CARGA = { data_coleta_prevista: '2026-11-11', data_entrega_desejada: '2026-11-20' };
const ok = { valor: '5.800,00', entrega: '2026-11-17', validade: '2026-11-10', observacoes: '  Coleta pela manhã  ' };

test('cotação válida vira o corpo da API-08: reais com 2 casas, datas como vieram, observações aparadas', () => {
  const r = validarCotacao(ok, CARGA, '2026-11-10');
  assert.equal(r.valid, true); assert.equal(r.aposDesejada, false);
  assert.deepEqual(r.corpo, { valor: 5800, dataEntregaPrevista: '2026-11-17', validaAte: '2026-11-10', observacoes: 'Coleta pela manhã' });
  assert.deepEqual(validarCotacao({ ...ok, valor: '0,01', observacoes: '   ' }, CARGA, '2026-11-10').corpo, { valor: 0.01, dataEntregaPrevista: '2026-11-17', validaAte: '2026-11-10' });
  assert.equal(validarCotacao({ ...ok, entrega: '2026-11-21' }, CARGA, '2026-11-10').aposDesejada, true, 'depois da data desejada: aceita, com confirmação');
  assert.equal(validarCotacao({ ...ok, entrega: '2026-11-21' }, { ...CARGA, data_entrega_desejada: null }, '2026-11-10').aposDesejada, false);
});

test('cotação inválida: valor fora da faixa, entrega até a coleta, validade antes da hora do módulo, observações acima de 255', () => {
  const erros = (f) => Object.keys(validarCotacao({ ...ok, ...f }, CARGA, '2026-11-10').errors);
  assert.deepEqual(erros({ valor: '' }), ['valor']);
  assert.deepEqual(erros({ valor: '0' }), ['valor']);
  assert.deepEqual(erros({ valor: '1,234' }), ['valor']);
  assert.deepEqual(erros({ valor: '10.000.000,01' }), ['valor']);
  assert.deepEqual(erros({ valor: '10.000.000,00' }), []);
  assert.deepEqual(erros({ entrega: '2026-11-11' }), ['entrega'], 'no dia da coleta: 0 dias úteis');
  assert.deepEqual(erros({ entrega: '2026-11-12' }), []);
  assert.deepEqual(erros({ validade: '2026-11-09' }), ['validade']);
  assert.deepEqual(erros({ observacoes: 'x'.repeat(256) }), ['observacoes']);
  assert.deepEqual(erros({ observacoes: 'x'.repeat(255) }), []);
  assert.equal(validarCotacao({ ...ok, valor: '' }, CARGA, '2026-11-10').corpo, null);
  assert.equal(diaSeguinte('2026-12-31'), '2027-01-01');
});

test('mensagens da cotação e da lista por código do módulo de Transportadoras', () => {
  assert.match(mensagemCotacao(new ErroLogistica(409, { codigo: 'COTACAO_JA_ENVIADA' })), /já cotou/);
  assert.match(mensagemCotacao(new ErroLogistica(422, { codigo: 'SEM_FROTA_LIVRE' })), /veículo livre/);
  assert.equal(mensagemCotacao(new ErroLogistica(422, { codigo: 'DADOS_INVALIDOS', detail: 'valor: deve ser > 0' })), 'valor: deve ser > 0');
  assert.match(mensagemCotacao(new ErroLogistica(403, { codigo: 'SEM_TRANSPORTADORA' })), /não tem transportadora/);
  assert.match(mensagemTransportadora(new ErroLogistica(401, {})), /sessão expirou/);
  assert.match(mensagemTransportadora(new ErroLogistica(0, null)), /não respondeu/);
});

// Comparação e escolha do frete pelo comprador (ESP-LOG-001 API-06/API-07, RN-26), issue #20.
test('pontualidade: sem histórico, com percentual e com atraso médio', () => {
  assert.equal(textoDesempenho({ entregas: 0, pct_no_prazo: null, atraso_medio_horas: null }), 'Sem histórico');
  assert.equal(textoDesempenho(undefined), 'Sem histórico');
  assert.equal(textoDesempenho({ entregas: 1, pct_no_prazo: 1, atraso_medio_horas: 0 }), '100% no prazo em 1 entrega');
  assert.equal(textoDesempenho({ entregas: 3, pct_no_prazo: 0.6667, atraso_medio_horas: 2.5 }), '67% no prazo em 3 entregas; atraso médio de 2,5 h');
});

test('mensagens da escolha do frete por código do módulo de Logística', () => {
  assert.match(mensagemEscolha(new ErroLogistica(409, { codigo: 'FRETE_JA_ESCOLHIDO' })), /já foi escolhido/);
  assert.match(mensagemEscolha(new ErroLogistica(409, { codigo: 'PRAZO_DE_ESCOLHA_ENCERRADO' })), /prazo/);
  assert.match(mensagemEscolha(new ErroLogistica(404, { codigo: 'SOLICITACAO_NAO_ENCONTRADA' })), /não encontrada/);
  assert.match(mensagemFrete(new ErroLogistica(403, { codigo: 'PERFIL_NAO_PERMITIDO' })), /perfil/);
  assert.match(mensagemFrete(new ErroLogistica(0, null)), /não respondeu/);
});

// Sino (ESP-LOG-001 API-17 a API-19), issue #20.
test('sino: real só para comprador e fornecedor; rótulo acessível e contador', () => {
  assert.equal(temSinoReal('comprador'), true); assert.equal(temSinoReal('fornecedor'), true);
  assert.equal(temSinoReal('transportadora'), false); assert.equal(temSinoReal('admin'), false);
  assert.equal(rotuloSino(0), 'Notificações'); assert.equal(rotuloSino(1), 'Notificações, 1 não lida'); assert.equal(rotuloSino(3), 'Notificações, 3 não lidas');
  assert.equal(contadorSino(0), ''); assert.equal(contadorSino(7), '7'); assert.equal(contadorSino(120), '99+');
});

// Pedido → entrega (API-11), issue #20.
test('entrega do pedido: 404 diz que o frete não foi escolhido; outros erros seguem a mensagem de frete', () => {
  assert.match(situacaoEntregaPedido({ status: 404, codigo: 'ENTREGA_NAO_ENCONTRADA' }), /frete não foi escolhido/);
  assert.match(situacaoEntregaPedido({ status: 401 }), /sessão expirou/);
  assert.match(situacaoEntregaPedido({ status: 503 }), /não respondeu/);
});

// Ocorrências e documentos (API-15 e API-16), issue #20 item 6.
test('ocorrência e documento: códigos do módulo viram mensagens próprias; o resto segue a mensagem de entrega', () => {
  assert.match(mensagemOcorrencia({ status: 409, codigo: 'ENTREGA_ENCERRADA' }), /cancelada ou recusada/);
  assert.match(mensagemOcorrencia({ status: 422, codigo: 'DADOS_INVALIDOS' }), /1 a 500/);
  assert.match(mensagemOcorrencia({ status: 404 }), /Entrega não encontrada/);
  assert.match(mensagemDocumento({ status: 409, codigo: 'DOCUMENTO_INDISPONIVEL' }), /depois que a carga é coletada/);
  assert.match(mensagemDocumento({ status: 0 }), /não respondeu/);
});

// Frota (ESP-TRP-001 API-11, API-12, API-15 e API-16), issue #20 item 6.
test('frota: motorista e veículo válidos viram o corpo do módulo; inválidos dão erro por campo', () => {
  const m = validarMotorista({ nome: '  Roberto Nunes ', telefone: '', cnhNumero: '12345678901', cnhCategoria: 'E', cnhValidade: '2030-01-31' });
  assert.deepEqual(m.corpo, { nome: 'Roberto Nunes', telefone: null, cnhNumero: '12345678901', cnhCategoria: 'E', cnhValidade: '2030-01-31' });
  assert.deepEqual(Object.keys(validarMotorista({ nome: 'Jo', cnhNumero: '123', cnhCategoria: 'A', cnhValidade: '' }).errors), ['nome', 'cnhNumero', 'cnhCategoria', 'cnhValidade']);
  const v = validarVeiculo({ placa: 'pas-6j78', tipo: 'CARRETA_SIDER', capacidadeKg: '28.000', carga_GRANEL: true, carga_CARGA_SECA: false, categoriaCnhExigida: 'E' });
  assert.deepEqual(v.corpo, { placa: 'PAS6J78', tipo: 'CARRETA_SIDER', capacidadeKg: 28000, tiposCarga: ['GRANEL'], categoriaCnhExigida: 'E' });
  assert.deepEqual(Object.keys(validarVeiculo({ placa: 'AB1234', tipo: 'X', capacidadeKg: '80001', categoriaCnhExigida: 'A' }).errors), ['placa', 'tipo', 'capacidadeKg', 'tiposCarga', 'categoriaCnhExigida']);
  assert.match(mensagemFrota({ status: 409, codigo: 'PLACA_DUPLICADA' }), /placa já está cadastrada/);
  assert.match(mensagemFrota({ status: 503 }), /não respondeu/);
});
