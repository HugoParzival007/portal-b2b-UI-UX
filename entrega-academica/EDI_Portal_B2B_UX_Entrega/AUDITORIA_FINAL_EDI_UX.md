# Adendo metodológico - média ponderada - 26/10/2026

**Versão metodológica 1.2, exploratória e posterior ao conhecimento dos resultados.** Fórmula vigente da reanálise: **C_ponderado = 100 × soma(peso_i × nota_i) / soma(peso_i)**. As notas 1/0,5/0, criticidades e os 66 IDs permanecem.

O protocolo anterior já definia pesos iguais. A configuração explícita 10_PESOS_IGUAIS_1_0_0.json mantém peso 1 em todos os IDs: **58/66 = 87,878787...%**. A configuração 11_PROPOSTA_PESOS_CRITICOS_1_0_0.json é somente proposta CRITICO=2/NORMAL=1: **69/79 = 87,341772...%**, pendente de confirmação. Não há aprovação de pesos, homologação ou definição prospectiva presumidas.

Todos os critérios, inclusive não comprovados, mantêm peso no denominador. A comparação do limiar usa valores exatos, antes de arredondar. Bloqueio/interrupção não produz percentual. Críticos GLB-09/10 com zero continuam bloqueando prontidão separadamente do percentual. A nova análise reutiliza notas da rodada 1.2.5; não houve nova execução do navegador pela mudança da fórmula.

Calculadora atual da reanálise: **04_AGENTES_E_SCRIPTS/calcular_conformidade_ponderada.py**. Um comando em frontend: **python EXECUTAR_REANALISE_PONDERADA.py**. O instrumento/browser 2.0.1 e a calculadora formal simples anteriores são históricos preservados. Consulte RELATORIO_REANALISE_PONDERADA.md e ponderada-v1 para configuração, resultados e validação.

**Registro anterior preservado abaixo; fórmulas/percentuais simples são históricos.**

---

# Adendo de continuidade - 26/10/2026

**Estado vigente da continuidade:** produto **1.2.5**, instrumento **2.0.1**. Nova avaliação exploratória local: **132 rotinas A/B, 58/66 pontos = 87,878787...%**, sem divergências automáticas e com insumos congelados intactos. Oito notas zero e críticos UX-GLB-09/10 permanecem: provas adicionais não substituem confirmações manuais nem homologação.

Reparo comprovado: menu mobile fechado recebia Tab fora da tela; menu aberto deixava foco sair para o fundo. Corrigidos visibilidade, foco e isolamento do fundo. Revisão apontou uma regressão intermediária de Escape na confirmação de formulário; foi reproduzida, corrigida e retestada na versão 1.2.5.

Passaram 26 testes do modelo, cinco da pontuação e dez verificações complementares. Foram coletadas 21 combinações de tela/resolução e zoom **nativo de 200%** nas sete rotas, com chrome.tabs.setZoom/getZoom, sem CSS zoom ou deviceScaleFactor. Axe manteve 16 nós de contraste inconclusivo; não são 16 defeitos confirmados. Anúncio efetivo por leitor de tela e QA humano não foram executados.

Detalhes, comandos, versões e lacunas: [relatório de continuidade](RELATORIO_CONTINUIDADE_AUTONOMA.md). Provas atuais completas e matriz dos 66: 07_IMPLEMENTACAO_E_EVIDENCIAS/CONTINUIDADE_AUTONOMA. Fontes recebidas e medições intermediárias preservadas. A conferência histórica de 609 arquivos é uma afirmação do material recebido: nesta pasta reduzida só seis dessas provas estavam disponíveis, íntegras; 603 estavam ausentes. A rodada nova contém suas próprias provas completas conferidas por SHA256.

**Entrega e reprodução:** demonstrar o HTML atual; executar `python EXECUTAR_CONTINUIDADE.py` a partir de frontend. O launcher não tem pause, faz build antes do congelamento, gera logs/manifesto/ZIP e retorna 1 quando há provas pendentes. O dossiê e slides anteriores retratam 1.2.3; usar também os suplementos de continuidade. Sem assinatura inventada, acesso ao EAD ou conformidade global.


---

**Registro anterior preservado abaixo. Valores, versões e pendências referem-se à sua data; o estado vigente é o adendo acima.**

# AUDITORIA FINAL EDI UX

**Atualização:** 26/10/2026. **Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade. **Escopo:** documentação e frontend de sete telas. Referência docente: transcrição fornecida, sem acesso direto ao EAD.

## 1. Resumo executivo

Na avaliação exploratória do produto 1.2.3 com o instrumento 2.0.1, foram executadas 132 rotinas A/B sobre 66 critérios candidatos. A pontuação automática foi de **58/66 pontos (87,88%)**, ultrapassando numericamente o limiar de 85%. Oito critérios permaneceram não comprovados e receberam zero, sem exclusão do denominador. Não foram registradas divergências automáticas. Revisão manual, aceite do recorte e homologação independente permanecem pendentes.

Documentação preparada, implementação realizada e experimento automático executado são evidências distintas. A medição não é homologação formal. Parecer: **DOCUMENTAÇÃO NECESSITA CORREÇÕES**, concentradas em evidências manuais, decisões e registros. Não é preciso implementar backend para demonstrar o frontend.

## 2. Matriz de atendimento ao enunciado

| Exigência | Classificação | Evidência e limite |
|---|---|---|
| A. Processo de análise | ATENDIDA | E1 descreve etapas, papéis, entradas/saídas, validação, rastreabilidade e mudanças |
| B. Modelo Markdown padronizado | ATENDIDA | E2 genérico e reutilizável, mantido editável |
| C. Instruções de preenchimento | ATENDIDA | E3 com campos, exemplos, escrita, checklist e congelamento |
| Utilizar LLM para gerar código | ATENDIDA no piloto | Código frontend gerado com assistência de LLM; configuração completa do modelo indisponível |
| Critérios e métricas | PARCIALMENTE ATENDIDA | 66 IDs, rubricas A/B e cálculo aplicados; ratificação e oito verificações manuais pendentes |
| Experimentação prática | ATENDIDA no piloto | Duas avaliações amplas, a atual com 132 rotinas e hashes verificados |
| Aplicar método científico | PARCIALMENTE ATENDIDA | Pergunta, hipóteses, variáveis, controles, evidências e limites documentados; R1 formal não executada conforme protocolo |
| D. Relatório técnico demonstrando >=85% | PARCIALMENTE ATENDIDA | E4 contém 58/66=87,88% automático exploratório; recorte/aceites, oito lacunas e homologação pendentes |
| Análise e melhorias | ATENDIDA no piloto | Tentativas preservadas, causas de produto/instrumento diferenciadas e reteste completo |
| Aprendizagem colaborativa | PARCIALMENTE ATENDIDA | Hugo e Eduardo identificados; registros específicos de contribuição/validação ainda não apresentados |
| Correspondência com EAD original | NÃO VERIFICÁVEL | Fonte original não acessada |
| Recorte UX aceito como entrega EDI | NÃO VERIFICÁVEL | Sem aceite docente registrado |
| Conformidade global do produto | NÃO VERIFICÁVEL | Backend e integrações fora da medição |

## 3. Avaliação das quatro entregas

E1: processo genérico com etapas, responsáveis, entradas/saídas, elicitação, classificação, validação e mudanças. E2: modelo Markdown reutilizável, IDs, funcionais/não funcionais, regras, fluxos, exceções, dependências e rastreabilidade. E3: preenchimento, exemplos, campos e checklist. E4: atualizado com a execução e cálculo reais; hipóteses, ambiente, versões, dados, histórico e ameaças explícitos. E1-E3 atendem documentalmente. E4 atende parcialmente como entrega final, pelos controles/aceites e oito lacunas pendentes.

## 4. Avaliação específica do grupo UX

As sete telas estão implementadas com fixtures e estado em memória. Protótipo e sete referências originais preservados. Sem mudança de escopo, sem backend real. As aprovações das propostas em decisões/contratos não foram inferidas da imagem nem da implementação. Oito critérios de UX ainda exigem confirmação manual.

## 5. Preparação para LLM

Há artefato genérico, instância preenchida, contratos, fixtures, critérios A/B, prompt e código gerado. Isso reduz decisões arbitrárias, sem garantir geração idêntica. Modelo completo, parâmetros, sessão limpa e todos os prompts efetivos não estão integralmente registrados. A especificação continua candidata onde falta ratificação humana.

## 6. Metodologia científica

A Entrega4 distingue piloto de R1, registra pergunta/H0/H1, variáveis, controles, ambiente, método, número de execuções, resultados e limitações. Congelamento técnico ocorreu antes da avaliação, não antes de toda a geração. Uma sequência assistida e corrigida não comprova causalidade do template. Independência e aprovações são controles adotados pelo grupo, não exigências extras atribuídas literalmente ao professor.

## 7. Medição dos 85%

C=100×58/66=87,878787...%. Denominador fixo, 58 notas 1 e oito notas 0, sem meia nota ou exclusão. Conferidos 609 arquivos com SHA256; nenhuma divergência; fontes recebidas iguais ao código/instrumento local avaliado. 132 rotinas executadas, 131 resultados técnicos PASSOU e um inconclusivo, sem substituir confirmações manuais. GLB-09/10 são críticos com zero: prontidão bloqueada pelo protocolo, independentemente do limiar numérico observado. A conformidade global permanece NÃO VERIFICÁVEL.

## 8. Estratégia de testes e handoff

Testes internos: 26 do modelo, cinco da pontuação e 132 callbacks A/B na última preparação/rodada. Suíte 33 anterior preservada e vinculada ao produto 1.2.2. Evidências por ID em CSV/manifesto e anexo original. QA humano independente não registrado; integração externa não executada. Positivos/negativos automatizados estão nos callbacks, com partes manuais explícitas. Acessibilidade integral, usabilidade e integração não foram provadas pela automação. Reteste após mudança deve preservar resultado original e identificar nova versão; não rerodar só para mudar relatório.

## 9. Problemas priorizados

| ID / prioridade | Exigência e documento/seção | Evidência | Risco | Correção mínima e verificação |
|---|---|---|---|---|
| AT-01 / P0 | D, método científico; E4 §§7,10; protocolo §3 | GLB-09/10 críticos com zero; provas manuais ausentes | Bloqueia prontidão pelo protocolo do grupo | Executar rubricas com avaliador identificado; anexar observação/prova datada e emitir parecer sem alterar notas originais |
| AT-02 / P1 | D, testes/evidências; E4 §7 | Outros seis critérios não comprovados: GLB-08/11, DASH-01/03, NEG-03, RAS-06 | Cobertura manual incompleta | Completar somente subaceites pendentes; cada ID deve ter evidência e decisão rastreável |
| AT-03 / P1 | D, reprodutibilidade; E4 §§2,10 | Modelo completo/parâmetros/sessão limpa ausentes; piloto fora dos controles da R1 | Não reproduz primeira geração sob protocolo formal | Manter limitação; registrar dados futuros prospectivamente. R1 própria se mantida, sem aprovação retroativa |
| AT-04 / P1 | Objetivo geral/escopo; matriz e decisões do caso | Aceite do recorte e propostas não registrado | Professor pode não aceitar UX isolado como entrega integral | Obter decisão real do professor sobre recorte e suficiência do piloto; registrar data/responsável/fonte |
| AT-05 / P1 | D, método; E4 §10 e handoff | QA humano independente/parecer não registrado | Conflito de avaliação e protocolo não cumprido | Identificar revisor real e registrar parecer, ou revisão justificada/prospectiva do protocolo; não declarar subagente como humano |
| AT-06 / P2 | Evidências auditáveis; E4 §9 | Pacote reduzido não duplica screenshots/traces | Professor recebe manifesto sem bytes das provas se anexo faltar | Enviar anexo original de 98.483.534 bytes e conferir SHA256 informado; pacote explica caminhos |
| AT-07 / P2 | Colaboração; E4 §10 | Integrantes identificados sem registro de contribuições detalhado | Autoria de tarefas pode ser presumida incorretamente | Dupla registrar apenas atividades realmente feitas e revisar atribuições |
| AT-08 / P2 | Correspondência oficial; enunciado fornecido | Original EAD não acessado | Divergência de formato/prazo/escopo não verificável | Conferir original quando disponível e registrar diferenças; manter fonte como transcrição até lá |

P0 significa impedimento para declarar atendimento completo/homologação no protocolo vigente, não invalidação do cálculo automático 87,88% já observado. Os defeitos de instrumento da primeira rodada foram corrigidos no reteste; não devem permanecer apresentados como falhas atuais do produto.

## 10. Decisões pendentes de aprovação

Aceite docente do recorte UX e suficiência do resultado exploratório; ratificação das propostas em contratos/decisões; identificação do QA independente e aprovadores; manter ou revisar prospectivamente o protocolo confirmatório. Não inventar assinatura de Hugo/Eduardo/professor. A autorização do usuário para implementar/testar não equivale a aceite docente.

## 11. Correções mínimas necessárias

Completar as oito provas manuais, priorizando teclado/foco/contraste. Registar apenas aprovações reais. Conservar 87,88% como automático exploratório, preservar todas as tentativas e anexar ZIP original. Não alterar inventário para ultrapassar limiar. Nova geração formal apenas se exigida pelo protocolo mantido/decisão docente, sem rebatizar retroativamente o piloto.

## 12. Checklist antes da entrega

- [x] Hugo e Eduardo identificados nos documentos atuais.
- [x] Quatro entregas e modelo Markdown disponíveis.
- [x] Código 1.2.3 e instrumento 2.0.1 coincidem com fontes avaliadas.
- [x] CSV dos 66 IDs preenchido; denominação automático exploratório.
- [x] C recalculado 58/66=87,88%; oito não comprovados com zero.
- [x] 609 arquivos conferidos; resultados e tentativas anteriores preservados.
- [x] EAD não consultado declarado; backend fora da medição.
- [ ] Oito verificações manuais concluídas com provas reais.
- [ ] Recorte/decisões e parecer humano registrados.
- [ ] Confirmar formato final de submissão no EAD.
- [ ] Anexar ZIP original de evidências ao envio quando exigidas provas completas.

## 13. Parecer técnico e acadêmico

**DOCUMENTAÇÃO NECESSITA CORREÇÕES.** A consolidação atual contém resultado experimental automático real acima de 85% no recorte UX e permite apresentar o frontend e a medição com evidências. As correções restantes são delimitadas; não se recomenda reescrita integral.

**EDI completa: ainda não comprovada em todos os controles/aceites.** O limiar numérico foi observado, mas isso não supre as oito lacunas, críticos com zero e homologação prevista pelo grupo. Aceitação final e equivalência do recorte à atividade dependem do professor. Não há evidência de conformidade global do Portal B2B.
