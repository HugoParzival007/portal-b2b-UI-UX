> REFERÊNCIA HISTÓRICA v1.0/v1.1 anterior. Não é baseline normativa desta revisão. Em caso de diferença, usar CASO/contrato, protocolo e casos TC atuais. Caminhos antigos são exemplos de organização futura; arquivos ausentes não devem ser presumidos.

# Matriz de rastreabilidade — Portal B2B v1.1

| Requisito | Referência/descrição | Casos DEV | Casos QA | Evidência/estado |
|---|---|---|---|---|
| UX-01 | Dashboard, KPIs e navegação | FE-01-01, FE-01-02, FE-01-03 | HQA-01 | PENDENTE: anexar links/commit |
| UX-02 | Gestão de fornecimentos | FE-02-01, FE-02-02, FE-02-03, FE-02-04 | HQA-02, HQA-03 | PENDENTE: anexar links/commit |
| UX-03 | Wizard de nova demanda e recorrência | FE-03-01, FE-03-02, FE-03-03, FE-03-04, FE-03-05, FE-03-06 | HQA-04, HQA-05, HQA-06 | PENDENTE: anexar links/commit |
| UX-04 | Comparação, contraproposta e escolha | FE-04-01, FE-04-02, FE-04-03, FE-04-04 | HQA-07, HQA-08 | PENDENTE: anexar links/commit |
| UX-05 | Pedido, valores, timeline | FE-05-01, FE-05-02, FE-05-03 | HQA-09, HQA-10 | PENDENTE: anexar links/commit |
| UX-06 | Cargas e cotação | FE-06-01, FE-06-02, FE-06-03, FE-06-04 | HQA-11, HQA-12 | PENDENTE: anexar links/commit |
| UX-07 | Tracking, mapa e eventos | FE-07-01, FE-07-02, FE-07-03, FE-07-04 | HQA-13, HQA-14 | PENDENTE: anexar links/commit |
| GLOBAL | Rotas, perfis, acessibilidade e layout | FE-X-01, FE-X-02, FE-X-03, FE-X-04, FE-X-05, FE-X-06 | HQA-15, HQA-16, HQA-17, HQA-18, HQA-19, HQA-20 | PENDENTE: anexar links/commit |

**Regra:** requisito sem caso associado precisa de novo caso ou justificativa; caso sem evidência é NÃO EXECUTADO. Identificar release, ambiente e responsável ao preencher.

## Matriz de riscos

| Risco | Impacto | Mitigação/teste | Dono |
|---|---|---|---|
| Autorização confundida com perfil demo | alto | FE-X-01/HQA-17; registrar que API real é externa | DEV/Backend |
| Total monetário incoerente | alto | FE-05-01/HQA-09; decimals + conferência independente | DEV/QA |
| Negociação/pedido de fixtures incompatíveis | alto | G0 revisão de IDs + FE-X-06 | DEV |
| Formulários perdem dados após falha | médio | FE-X-04/HQA-06 | DEV/QA |
| Tracking apresentado como GPS real | alto | FE-07-02/HQA-14 + aviso demo | DEV/QA |
| Mobile com controles inacessíveis | médio | FE-X-02/HQA-15 | DEV/QA |