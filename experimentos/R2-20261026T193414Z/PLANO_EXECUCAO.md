# Fechamento EDI — plano de execução

**Objetivo:** produzir baseline, geração nova rastreável, avaliação dos 66 IDs, relatório e apresentação coerentes, preservando o histórico.
**Arquitetura:** entrada imutável; produto novo gerado em sessão separada; avaliador independente sem escrita no produto; consolidação pelo parent.
**Stack:** documentos Markdown/JSON/CSV, Python para registros, Codex CLI para geração, navegador Chromium e Playwright quando disponíveis; stack do produto escolhida pelo gerador dentro do contrato.

## Restrições
Sem commit/push/merge/rebase. Sem alteração no projeto ou pacote acadêmico original. Sem inventar aprovações, testes, parâmetros ou resultados. Sem mudança de critério/peso após geração.

## Tarefas
- [ ] Congelar arquivos de entrada, protocolo, prompt e ambiente em BASELINE_R1.json; verificar 66 IDs únicos e sete imagens.
- [ ] Executar geração CLI em produto, registrar eventos, falhas e endpoint; guardar manifesto de produto. Verificar insumos intactos.
- [ ] Avaliador distinto prepara/adapta instrumentos em instrumentos e executa avaliação sem modificar produto; registrar 66 linhas A/B e provas.
- [ ] Parent confere cobertura, notas, hashes e fórmula; separar limiar, críticos e homologação humana.
- [ ] Consolidar quatro entregas, relatório científico, checklist e slides completos em entrega, com resultados novos e piloto separados.
- [ ] Validar integridade, abertura/legibilidade dos slides, comandos de reprodução e preservação das fontes; atualizar histórico global por append.
