> REFERÊNCIA HISTÓRICA v1.0/v1.1 anterior. Não é baseline normativa desta revisão. Em caso de diferença, usar CASO/contrato, protocolo e casos TC atuais. Caminhos antigos são exemplos de organização futura; arquivos ausentes não devem ser presumidos.

# Pacote de entrega ao grupo de testes — Portal B2B

> **MODELO NÃO PREENCHIDO.** Deve ser preenchido pelo time de UX/frontend no momento do repasse. A equipe de QA é independente e registra o próprio parecer.

## 1. Identificação da versão

| Campo | Valor |
|---|---|
| Versão do frontend / tag | PREENCHER |
| Branch e commit SHA | PREENCHER |
| Responsável DEV/UX | PREENCHER |
| Data de congelamento (timezone) | PREENCHER |
| Ambiente / URL / porta | PREENCHER |
| Versão Node/npm e SO | PREENCHER |
| Browsers alvo | PREENCHER |
| Link do design ou sete PNGs | `assets/01-dashboard.png` ... `07-rastreamento.png` |

## 2. Como rodar

1. Instalar Node compatível informado no `package.json`/README do projeto.
2. `npm ci` somente quando houver lockfile válido e ambiente aprovado (não executar em máquinas de QA desconhecidas sem alinhar).
3. `npm run dev` (ou comando real confirmado) e navegar à URL documentada.
4. Selecionar perfil de demonstração explícito: comprador / fornecedor / transportadora. **Troca de perfil no frontend não é teste de segurança do backend.**
5. Garantir dataset `data/fixtures-demo.json`, relógio de demo e IDs correspondentes à versão entregue; registrar reset de dados entre casos.
6. Executar casos da seção 6 em `PLANO_DE_TESTES.md`, registrando evidências e issues.

> Estes são exemplos de execução. No envio ao QA, substituir por comandos efetivamente testados pela equipe.

## 3. Escopo incluído e limitações

- [ ] UX-01 Dashboard
- [ ] UX-02 Fornecimentos
- [ ] UX-03 Nova demanda
- [ ] UX-04 Negociação
- [ ] UX-05 Pedido
- [ ] UX-06 Cotações de frete
- [ ] UX-07 Rastreamento
- [ ] Responsividade e acessibilidade
- [ ] Mocks explicitamente identificados
- **Integrações ausentes:** especificar aqui quais APIs, GPS, autorização e documentos são apenas simulações.
- **Pendências `[VALIDAR]`:** listar regras não aprovadas, impacto e dono.

## 4. Evidência da validação interna

| Comando/caso | Data | Status real | Commit | Arquivo de log/print | Responsável |
|---|---|---|---|---|---|
| npm run typecheck | — | NÃO EXECUTADO | — | — | — |
| npm run lint | — | NÃO EXECUTADO | — | — | — |
| npm run build | — | NÃO EXECUTADO | — | — | — |
| npm run test:unit | — | NÃO EXECUTADO | — | — | — |
| npm run test:components | — | NÃO EXECUTADO | — | — | — |
| npm run test:e2e | — | NÃO EXECUTADO | — | — | — |
| npm run test:a11y | — | NÃO EXECUTADO | — | — | — |
| npm run test:visual | — | NÃO EXECUTADO | — | — | — |

Não declarar nenhum comando aprovado sem execução efetiva; usar `BLOQUEADO` com razão quando não configurado.

## 5. Diretrizes para o grupo de testes

- Priorizar HQA-09 (totais), HQA-17 (perfis/demo) e os caminhos críticos HQA-04, HQA-07, HQA-11.
- Explorar falhas de rede simulada, filtros vazios, datas inválidas e responsividade além dos casos prescritos.
- Abrir bug utilizando `MODELO_DE_BUG.md`; anexar captura/vídeo, ambiente, dados e passos de reprodução.
- Reexecutar bugs corrigidos e regressões, linkando IDs dos casos.
- Solicitar esclarecimentos sobre `[VALIDAR]` em vez de assumir comportamento definitivo.

## 6. Parecer final da equipe QA

| Campo | Preenchimento pelo grupo QA |
|---|---|
| Versão homologada | — |
| Casos executados / aprovados / reprovados / bloqueados | — |
| Bugs P0 / P1 / P2 / P3 remanescentes | — |
| Retestes executados | — |
| Decisões pendentes | — |
| Parecer: APROVADO / COM RESSALVAS / REPROVADO | — |
| Responsável do grupo / data | — |

**Regra final:** PRONTO PARA QA ≠ HOMOLOGADO. A IA não pode preencher o parecer pelo grupo de testes.
