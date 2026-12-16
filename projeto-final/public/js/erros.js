// Tratamento centralizado de erros e avisos amigáveis do Portal B2B.
// Converte respostas HTTP (400..504, falha de rede) e erros RFC 7807 / RFC 9457 de todos os microsserviços
// em avisos claros no formato "Não é/foi possível <ação> porque <motivo>.", sem expor prefixos técnicos ("Erro:", "404", stack traces).

// Extrai o código de erro padronizado (codigo, code, error_code ou último segmento de type).
export function codigoProblema(data) {
  if (!data || typeof data !== 'object') return '';
  if (data.codigo) return String(data.codigo).trim();
  if (data.code) return String(data.code).trim();
  if (data.error_code) return String(data.error_code).trim();
  if (typeof data.type === 'string' && data.type !== 'about:blank') {
    const seg = data.type.split(/[/:]/).pop();
    if (seg) return seg.trim();
  }
  return '';
}

// Catálogo unificado de códigos de negócio e infraestrutura de todos os microsserviços.
export const MENSAGENS_CODIGO = {
  // Sessão, autenticação e contexto (Identity / BFF)
  TOKEN_INVALIDO: 'Não é possível continuar porque sua sessão expirou ou é inválida. Entre novamente para prosseguir.',
  'ERR-AUTH-001': 'Não foi possível confirmar suas credenciais. Verifique os dados informados e tente novamente.',
  'ERR-AUTH-002': 'Não é possível continuar porque sua sessão expirou ou é inválida. Entre novamente para prosseguir.',
  'ERR-AUTH-003': 'Não é possível acessar agora porque a conta foi bloqueada temporariamente após várias tentativas incorretas. Aguarde alguns minutos e tente novamente.',
  'ERR-AUTH-004': 'Não é possível acessar o portal porque esta conta está suspensa. Fale com o administrador da sua empresa.',
  'ERR-AUTH-005': 'Não é possível continuar porque sua sessão foi encerrada. Entre novamente para prosseguir.',
  'ERR-AUTH-006': 'Não é possível continuar porque sua sessão foi encerrada por segurança. Entre novamente para prosseguir.',
  'ERR-AUTH-011': 'Não é possível entrar antes de trocar a senha temporária do primeiro acesso.',
  CONTEXTO_NAO_SELECIONADO: 'Não é possível executar esta ação porque nenhuma empresa está selecionada nesta sessão. Saia e entre escolhendo uma empresa.',
  'ERR-CTX-001': 'Não é possível executar esta ação porque sua conta não possui vínculo ativo com esta empresa.',
  'ERR-CTX-002': 'Não é possível executar esta ação porque a empresa selecionada está suspensa. Fale com o administrador.',
  'ERR-CTX-003': 'Não é possível executar esta ação porque o escopo selecionado não está ativo para esta empresa.',
  'ERR-CTX-004': 'Não é possível executar esta ação com o modo de visão selecionado.',
  'ERR-CTX-005': 'Não é possível concluir o cadastro porque este e-mail já está em uso.',
  'ERR-CTX-006': 'Não é possível concluir a ação porque o papel escolhido não é compatível com os escopos ativos da empresa.',
  'ERR-CTX-007': 'Não é possível executar esta ação porque seu perfil ou empresa não tem permissão para ela.',
  'ERR-CTX-008': 'Não foi possível encontrar o registro solicitado. Atualize a tela e tente novamente.',
  'ERR-CTX-009': 'Não é possível executar esta ação devido a uma regra de proteção da conta ou da empresa.',
  ACESSO_NEGADO: 'Não é possível executar esta ação porque seu perfil ou empresa não tem permissão para ela.',
  PERFIL_NAO_PERMITIDO: 'Não é possível executar esta ação porque seu perfil não tem permissão para esta operação.',

  // Produtos (ESP-PRD-001)
  PRODUTO_DUPLICADO: 'Não é possível salvar o produto porque já existe um produto cadastrado com esse nome no catálogo.',
  PRODUTO_JA_EXISTE: 'Não é possível salvar o produto porque já existe um produto cadastrado com esse nome no catálogo.',
  PRODUTO_JA_CADASTRADO: 'Não é possível salvar o produto porque já existe um produto cadastrado com esse nome no catálogo.',
  PRODUTO_NOME_DUPLICADO: 'Não é possível salvar o produto porque já existe um produto cadastrado com esse nome no catálogo.',
  NOME_DUPLICADO: 'Não é possível salvar o produto porque já existe um produto cadastrado com esse nome no catálogo.',
  DUPLICATE_PRODUCT: 'Não é possível salvar o produto porque já existe um produto cadastrado com esse nome no catálogo.',
  PRODUTO_COM_MOVIMENTACAO: 'Não é possível alterar ou excluir este produto porque ele já possui movimentação ou oferta vinculada.',
  PRODUTO_INEXISTENTE: 'Não foi possível continuar porque o produto selecionado não existe no catálogo. Atualize a lista e tente novamente.',
  PRODUTO_NAO_ENCONTRADO: 'Não foi possível encontrar o produto solicitado no catálogo. Atualize a lista e tente novamente.',

  // Fornecimentos (ESP-FRN-001)
  EMPRESA_NAO_CADASTRADA: 'Não é possível executar esta ação porque sua empresa ainda não está cadastrada no serviço. Conclua o cadastro da empresa antes de continuar.',
  EMPRESA_SEM_ENDERECO: 'Não é possível publicar a oferta porque sua empresa ainda não possui endereço principal cadastrado. Informe a cidade e a UF de origem para esta oferta.',
  FORNECIMENTO_NAO_ENCONTRADO: 'Não foi possível encontrar esta oferta. Ela pode ter sido encerrada ou removida.',
  FORNECIMENTO_INEXISTENTE: 'Não foi possível encontrar esta oferta. Ela pode ter sido encerrada ou removida.',
  FORNECIMENTO_DUPLICADO: 'Não é possível publicar esta oferta porque já existe um fornecimento cadastrado com esses dados.',
  OFERTA_DUPLICADA: 'Não é possível publicar esta oferta porque já existe uma oferta cadastrada com esses dados.',

  // Demandas (ESP-DEM-001)
  DEMANDA_NAO_ENCONTRADA: 'Não foi possível encontrar esta demanda. Ela pode ter sido cancelada ou pertencer a outra empresa.',
  DEMANDA_ENCERRADA: 'Não é possível executar esta ação porque a demanda já está encerrada.',
  DEMANDA_JA_ENCERRADA: 'Não é possível executar esta ação porque a demanda já está encerrada.',
  DEMANDA_CANCELADA: 'Não é possível executar esta ação porque a demanda já foi cancelada.',
  DEMANDA_COM_NEGOCIACAO: 'Não é possível cancelar esta demanda porque ela já possui uma negociação em andamento.',

  // Mercado (ESP-MRC-001)
  OFERTA_INDISPONIVEL: 'Não é possível abrir a negociação porque a oferta não possui mais quantidade disponível.',
  PRECO_ACIMA_DO_MAXIMO: 'Não é possível negociar esta oferta porque o preço está acima do preço máximo da sua demanda.',
  NEGOCIACAO_JA_ABERTA: 'Não é possível abrir outra negociação porque já existe uma negociação aberta entre esta demanda e esta oferta.',
  QUANTIDADE_ACIMA_DO_SALDO: 'Não é possível continuar porque a quantidade informada ultrapassa o saldo negociável da demanda.',
  QUANTIDADE_INDISPONIVEL: 'Não é possível continuar porque a quantidade informada ultrapassa o disponível da oferta.',
  CONFLITO_DE_INTERESSE: 'Não é possível negociar esta oferta porque ela pertence à sua própria empresa.',
  PRODUTO_DIFERENTE: 'Não é possível continuar porque a oferta selecionada é de outro produto.',
  SUGESTAO_NAO_ENCONTRADA: 'Não foi possível encontrar esta sugestão de leilão para a sua empresa. Atualize a lista.',
  SUGESTAO_ENCERRADA: 'Não é possível participar porque esta sugestão de leilão não está mais ativa. Atualize a lista.',
  ACEITE_NAO_ENCONTRADO: 'Não foi possível localizar a participação da sua empresa neste lote. Recarregue a lista.',
  ACEITE_JA_REGISTRADO: 'Não é possível entrar novamente porque sua empresa já está neste lote. Use "Alterar quantidade".',
  OFERTA_DE_OUTRA_EMPRESA: 'Não é possível usar esta oferta porque ela não pertence à sua empresa.',
  FORNECEDOR_EM_LEILAO: 'Não é possível entrar neste lote porque sua empresa já participa de um leilão aberto deste produto.',

  // Negociação (ESP-NEG-001)
  NEGOCIACAO_NAO_ENCONTRADA: 'Não foi possível encontrar esta negociação para a sua empresa.',
  LEILAO_NAO_ABERTO: 'Não é possível enviar o lance porque o leilão não está aberto no momento.',
  NEGOCIACAO_ENCERRADA: 'Não é possível executar esta ação porque esta negociação já foi encerrada.',
  FORA_DA_VEZ: 'Não é possível enviar outra proposta agora porque é necessário aguardar a resposta da outra parte.',
  COMPRA_IMEDIATA: 'Não é possível enviar contraproposta porque a compra pelo preço anunciado fecha automaticamente após a reserva do estoque.',
  RESERVA_PENDENTE: 'Não é possível concluir agora porque a reserva de estoque ainda não foi confirmada.',
  MODO_INCOMPATIVEL: 'Não é possível executar esta operação para o modo atual desta negociação.',
  LANCE_INSUFICIENTE: 'Não é possível registrar o lance porque o valor deve atingir ao menos o próximo lance mínimo.',
  PROPOSTA_ACIMA_DA_OFERTA: 'Não é possível enviar a contraproposta porque o valor não pode superar o preço anunciado da oferta.',

  // Pedidos (ESP-PED-001)
  PEDIDO_NAO_ENCONTRADO: 'Não foi possível encontrar este pedido para a sua empresa.',
  TRANSICAO_INVALIDA: 'Não é possível informar este destino porque o pedido já possui destino registrado ou não está aguardando essa etapa.',

  // Logística e Transportadoras (ESP-LOG-001 / ESP-TRP-001)
  ENTREGA_NAO_ENCONTRADA: 'Não foi possível encontrar esta entrega para a sua empresa.',
  SOLICITACAO_NAO_ENCONTRADA: 'Não foi possível encontrar esta solicitação de frete. Atualize a lista.',
  FRETE_JA_ESCOLHIDO: 'Não é possível escolher o frete porque o frete deste pedido já foi escolhido.',
  SEM_COTACAO_PARA_ESCOLHER: 'Não é possível selecionar o frete porque ainda não há cotação disponível para escolha.',
  SOLICITACAO_ENCERRADA: 'Não é possível continuar porque o prazo desta solicitação de frete já terminou.',
  PRAZO_DE_ESCOLHA_ENCERRADO: 'Não é possível escolher manualmente porque o prazo para escolher terminou e o módulo seleciona pela regra automática.',
  COTACAO_NAO_ENCONTRADA: 'Não foi possível encontrar esta cotação. Atualize a lista para ver as opções disponíveis.',
  COTACAO_JA_ENVIADA: 'Não é possível enviar outra cotação porque sua transportadora já cotou esta carga.',
  CARGA_INCOMPATIVEL: 'Não é possível cotar esta carga porque sua transportadora não atende este tipo de carga ou UF.',
  PRAZO_INVALIDO: 'Não é possível enviar a cotação porque a entrega precisa ocorrer pelo menos 1 dia útil depois da coleta.',
  VALIDADE_INVALIDA: 'Não é possível enviar a cotação porque a validade informada já passou na hora do módulo.',
  SEM_FROTA_LIVRE: 'Não é possível cotar esta carga porque sua transportadora não tem veículo livre compatível no momento.',
  SEM_TRANSPORTADORA: 'Não é possível executar esta ação porque sua empresa não tem transportadora cadastrada no módulo de Transportadoras.',
  ENTREGA_ENCERRADA: 'Não é possível registrar ocorrência porque esta entrega foi cancelada ou recusada.',
  DOCUMENTO_INDISPONIVEL: 'Não é possível abrir este documento agora. O comprovante de coleta só existe depois que a carga é coletada.',
  MOTORISTA_DUPLICADO: 'Não é possível cadastrar o motorista porque já existe um motorista com esta CNH na sua transportadora.',
  PLACA_DUPLICADA: 'Não é possível cadastrar o veículo porque esta placa já está cadastrada no sistema.',
  MOTORISTA_EM_VIAGEM: 'Não é possível desativar este motorista porque ele está em viagem. Aguarde a conclusão da entrega.',
  VEICULO_EM_VIAGEM: 'Não é possível desativar este veículo porque ele está em viagem. Aguarde a conclusão da entrega.',
  OUTRA_TRANSPORTADORA: 'Não é possível alterar este cadastro porque esta frota pertence a outra transportadora.',
  MOTORISTA_NAO_ENCONTRADO: 'Não foi possível encontrar este motorista. Atualize a lista.',
  VEICULO_NAO_ENCONTRADO: 'Não foi possível encontrar este veículo. Atualize a lista.',

  // Genéricos / BFF / Infraestrutura
  IDEMPOTENCIA_CONFLITO: 'Não é possível repetir esta operação porque este envio já foi registrado com outros dados. Recarregue a tela para conferir.',
  VALIDACAO_INVALIDA: 'Não foi possível concluir a ação porque os dados enviados são inválidos. Revise os campos e tente novamente.',
  DADOS_INVALIDOS: 'Não foi possível concluir a ação porque os dados enviados foram recusados. Revise os campos e tente novamente.',
  'ERR-VAL-001': 'Não foi possível processar a ação porque os dados enviados estão incompletos ou em formato inválido.',
  'ERR-VAL-003': 'Não foi possível concluir a ação porque algum campo não atende às regras exigidas. Revise os dados e tente novamente.',
  'ERR-BAD-REQUEST': 'Não foi possível processar a solicitação porque os dados enviados são inválidos.',
  'ERR-NOT-FOUND': 'Não foi possível encontrar o recurso solicitado no servidor.',
  'ERR-REQ-001': 'Não foi possível encontrar o recurso solicitado no servidor.',
  'ERR-REQ-004': 'Não foi possível processar a solicitação porque o formato enviado não é suportado.',
  'ERR-REQ-005': 'Não é possível repetir esta ação agora porque o limite de tentativas foi atingido. Tente novamente mais tarde.',
  'ERR-CONFIG': 'Não foi possível completar a solicitação devido a uma pendência de configuração no servidor. Avise o suporte.',
  'ERR-UPSTREAM': 'Não foi possível concluir a ação porque o serviço está temporariamente indisponível. Tente novamente em instantes.',
  'ERR-SYS-002': 'Não foi possível concluir a ação porque o serviço está temporariamente indisponível. Tente novamente em instantes.',
  DEPENDENCIA_INDISPONIVEL: 'Não foi possível concluir a ação porque o serviço está temporariamente indisponível. Tente novamente em instantes.',
  ERRO_INTERNO: 'Não foi possível concluir a ação devido a uma instabilidade interna. Tente novamente em instantes.',
};

// Padrões de mensagens técnicas / em inglês / jargão de banco ou HTTP que não devem aparecer cruas para o usuário.
const PADRAO_TECNICO = /(?:^|\b)(?:internal server error|bad request|not found|forbidden|unauthorized|method not allowed|conflict|request timeout|gone|payload too large|unsupported media type|precondition failed|unprocessable entity|unprocessable content|service unavailable|bad gateway|gateway timeout|too many requests|failed to fetch|networkerror|aborterror|syntaxerror|typeerror|duplicate key|unique constraint|foreign key|integrityerror|sqlexception|psycopg|sqlalchemy|null value in column|stack trace|traceback|econnrefused|etimedout|enotfound|err-[a-z]+-\d+|status\s*code\s*\d{3}|http\s*\d{3}|cannot\s+(?:get|post|put|patch|delete)\s+\/)\b/i;

function textoBruto(data) {
  if (!data) return '';
  if (typeof data === 'string') return data.trim();
  if (typeof data !== 'object') return '';
  return String(data.detail || data.message || data.mensagem || data.title || '').trim();
}

function pareceTecnico(texto) {
  if (!texto) return true;
  if (texto.length > 260 || /[\r\n]/.test(texto)) return true;
  if (/^\s*[{[]/.test(texto)) return true;
  if (/^[A-Z0-9_.-]{3,}$/.test(texto)) return true;
  return PADRAO_TECNICO.test(texto);
}

// Detecta conflitos comuns quando o microsserviço responde 409 ou texto cru de banco sem código específico.
function inferirPorTexto(status, bruto, acao) {
  if (!bruto) return '';
  const low = bruto.toLowerCase();
  if (/movimenta|vincu|em uso/.test(low) && /produt/i.test(`${low} ${acao || ''}`)) {
    return MENSAGENS_CODIGO.PRODUTO_COM_MOVIMENTACAO;
  }
  const ehDuplicado = /duplic|j[aá]\s+(?:existe|cadastrad)|already\s+exists|unique\s+constraint|mesmo\s+nome/.test(low);
  if (ehDuplicado) {
    if (/produt|nome/.test(low) || /produt/i.test(acao || '')) {
      return 'Não é possível salvar o produto porque já existe um produto cadastrado com esse nome no catálogo.';
    }
    if (/cnh|motorista/.test(low)) return MENSAGENS_CODIGO.MOTORISTA_DUPLICADO;
    if (/placa|ve[ií]culo/.test(low)) return MENSAGENS_CODIGO.PLACA_DUPLICADA;
    if (/e-?mail/.test(low)) return MENSAGENS_CODIGO['ERR-CTX-005'];
    return acao
      ? `Não é possível ${acao} porque já existe um registro cadastrado com esses dados.`
      : 'Não é possível concluir a ação porque já existe um registro cadastrado com esses dados.';
  }
  return '';
}

function extrairErrosValidacao(data) {
  if (!Array.isArray(data?.errors) || !data.errors.length) return '';
  const msgs = data.errors
    .map((e) => {
      const m = String(e?.mensagem || e?.message || e?.detail || '').trim();
      return m && !pareceTecnico(m) ? m : '';
    })
    .filter(Boolean);
  return msgs.join(' ');
}

function limparAcao(acao) {
  return String(acao || '').trim().replace(/\.+$/, '');
}

// Fallback amigável por status HTTP para qualquer caso não mapeado por código específico.
function mensagemPorStatus(status, { acao = '', servico = 'o serviço', data = null } = {}) {
  const act = limparAcao(acao);
  const alvo = act ? `Não foi possível ${act}` : 'Não foi possível concluir a ação';
  const naoPode = act ? `Não é possível ${act}` : 'Não é possível executar esta ação';
  const bruto = textoBruto(data);
  const amigavel = bruto && !pareceTecnico(bruto) ? bruto : '';

  if (status === 401) return MENSAGENS_CODIGO.TOKEN_INVALIDO;
  if (status === 403) return `${naoPode} porque seu perfil ou empresa não tem permissão para esta operação.`;
  if (status === 404) {
    if (/produt/i.test(act)) return 'Não foi possível encontrar o produto solicitado no catálogo. Atualize a lista e tente novamente.';
    return `${alvo} porque o registro ou recurso solicitado não foi encontrado. Atualize a tela e tente novamente.`;
  }
  if (status === 405) return `${naoPode} porque esta operação não é permitida neste recurso.`;
  if (status === 408 || status === 504) return `${alvo} porque ${servico} demorou para responder. Tente novamente em instantes.`;
  if (status === 409) {
    if (amigavel) return amigavel;
    if (/produt/i.test(act)) return 'Não é possível salvar o produto porque já existe um registro com esse nome ou conflito no catálogo.';
    return `${naoPode} porque há um conflito com os dados já cadastrados. Atualize a tela e tente novamente.`;
  }
  if (status === 413) return `${alvo} porque os dados enviados excedem o tamanho máximo permitido.`;
  if (status === 415) return `${alvo} porque o formato dos dados enviados não é aceito pelo serviço.`;
  if (status === 422) {
    const valMsgs = extrairErrosValidacao(data);
    if (valMsgs) return valMsgs;
    if (amigavel) return amigavel;
    return `${alvo} porque alguns dados informados não atendem às regras do sistema. Revise os campos e tente novamente.`;
  }
  if (status === 400) {
    const valMsgs = extrairErrosValidacao(data);
    if (valMsgs) return valMsgs;
    if (amigavel) return amigavel;
    return `${alvo} porque os dados enviados são inválidos ou estão incompletos. Revise os campos e tente novamente.`;
  }
  if (status === 429) return `${naoPode} agora porque houve muitas tentativas em sequência. Aguarde alguns instantes e tente novamente.`;
  if (status === 500) return `${alvo} devido a uma instabilidade interna no servidor. Tente novamente em instantes.`;
  if (status === 502 || status === 503 || status === 0) {
    return `${alvo} porque ${servico} está temporariamente indisponível. Tente novamente em instantes.`;
  }
  return amigavel || `${alvo} no momento. Tente novamente em instantes.`;
}

// Resolve a mensagem final amigável para qualquer erro de API / rede / BFF.
// Prioridade: 401 -> overrides do módulo -> catálogo central por código -> inferência de conflito/duplicidade -> fallback por status HTTP.
export function mensagemAmigavel({ status = 0, data = null, codigo = '', servico = 'o serviço', acao = '', overrides = null } = {}) {
  const cod = String(codigo || codigoProblema(data) || '').trim();
  const codUpper = cod.toUpperCase();
  if (status === 401 || codUpper === 'TOKEN_INVALIDO' || codUpper === 'ERR-AUTH-002') {
    return MENSAGENS_CODIGO.TOKEN_INVALIDO;
  }
  if (cod && overrides) {
    if (Object.hasOwn(overrides, cod)) return overrides[cod];
    if (Object.hasOwn(overrides, codUpper)) return overrides[codUpper];
  }
  if (['VALIDACAO_INVALIDA', 'DADOS_INVALIDOS', 'ERR-VAL-001', 'ERR-VAL-003'].includes(codUpper)) {
    const valMsgs = extrairErrosValidacao(data);
    if (valMsgs) return valMsgs;
  }
  if (cod) {
    if (Object.hasOwn(MENSAGENS_CODIGO, cod)) return MENSAGENS_CODIGO[cod];
    if (Object.hasOwn(MENSAGENS_CODIGO, codUpper)) return MENSAGENS_CODIGO[codUpper];
  }
  const inferida = inferirPorTexto(status, textoBruto(data), acao);
  if (inferida) return inferida;
  return mensagemPorStatus(status, { acao, servico, data });
}

// Compatível com a assinatura já usada em logic.js e testes: mensagemErroApi(status, data, servico?, acao?)
export function mensagemErroApi(status, data, servico = 'o serviço', acao = '') {
  return mensagemAmigavel({ status, data, servico, acao });
}

// Formata mensagem amigável a partir da resposta normalizada { status, body } de Pedidos / Mercado / Negociação.
export function mensagemProblemaServico(res, { servico = 'o serviço', acao = '', overrides = null } = {}) {
  const pb = res?.body || {};
  return mensagemAmigavel({
    status: res?.status ?? pb.status ?? 0,
    data: pb,
    codigo: pb.codigo || pb.code || '',
    servico,
    acao,
    overrides,
  });
}

// Utilitários de exibição padronizada sem "Erro:": sempre apresenta como "Aviso: <motivo>".
function escHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function avisoHtml(msg, { retry = false, retryType = 'button', retryAttr = 'data-retry', cid = null, rotulo = 'Aviso' } = {}) {
  const ref = cid ? `<p class="muted small">Protocolo de atendimento: <code>${escHtml(cid)}</code></p>` : '';
  const btn = retry
    ? `<div class="row-actions"><button type="${retryType}" class="btn btn-secondary" ${retryAttr}>Tentar novamente</button></div>`
    : '';
  return `<p><strong>${escHtml(rotulo)}:</strong> ${escHtml(msg)}</p>${ref}${btn}`;
}

export function blocoAvisoHtml(msg, opts = {}) {
  return `<div class="state state-error" role="alert">${avisoHtml(msg, opts)}</div>`;
}
