> REFERÊNCIA HISTÓRICA v1.0/v1.1 anterior. Não é baseline normativa desta revisão. Em caso de diferença, usar CASO/contrato, protocolo e casos TC atuais. Caminhos antigos são exemplos de organização futura; arquivos ausentes não devem ser presumidos.

# Modelo de bug — Portal B2B

Copiar o bloco abaixo para issue/ticket da equipe. Não usar dados pessoais reais nos exemplos.

## [BUG] UX-__ / FE-__ / HQA-__ — Resumo curto

**ID do caso:** ...  
**Versão, branch e commit:** ...  
**Status:** NOVO / TRIADO / EM_CORREÇÃO / PRONTO_PARA_RETESTE / VALIDADO / REABERTO / ENCERRADO  
**Severidade:** S0 / S1 / S2 / S3  
**Prioridade:** P0 / P1 / P2 / P3  
**Ambiente:** URL, browser/versão, SO, viewport, perfil demo  
**Dados utilizados:** IDs fictícios/fixture/REFERENCE_DATE  

### Pré-condições

Escrever estado inicial e perfil, inclusive filtros e estado dos mocks.

### Passos mínimos para reproduzir

1. ...
2. ...
3. ...

### Esperado

Descrever comportamento esperado com referência à seção/critério de aceite.

### Obtido

Descrever falha observada, mensagem e efeito no fluxo.

### Evidência

Print/vídeo/log sanitizado com data/URL e dados fictícios. Logs extensos: anexar link e citar somente linhas relevantes.

### Impacto / frequência

Sempre / intermitente (N de M) / depende da fixture. Bloqueia fluxo principal? Afeta também outros perfis?

### Investigação e reteste

**Hipótese/causa confirmada:** preencher somente com evidência.  
**PR/commit de correção:** ...  
**Teste de regressão novo/atualizado:** ...  
**Reteste QA:** aprovado / reprovado, data, evidência e versão.  

> Não usar `corrigido` como sinônimo de `retestado`. Bugs encerram após verificação e aceite conforme fluxo acordado.
