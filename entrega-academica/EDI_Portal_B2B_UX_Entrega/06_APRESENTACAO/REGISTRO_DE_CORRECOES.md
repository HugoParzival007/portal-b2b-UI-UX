# Registro de correções da auditoria

**Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

**Revisão:** 1.1 - 21/10/2026. **Situação:** pré-experimental; sem conformidade de software comprovada.

## Alcance desta revisão

Esta revisão atende à solicitação de correções e de identificação da dupla. Os arquivos de origem foram preservados separadamente. Não houve implementação de frontend, consulta direta ao EAD, aprovação humana simulada ou produção de resultado científico. Datas e valores das fixtures são dados sintéticos de demonstração.

O registro abaixo responde aos 19 achados de AUDITORIA_FINAL_EDI_UX.md. “Corrigido” descreve alteração verificável do documento/instrumento; não é homologação do software nem encerra as dependências humanas citadas. A auditoria original permanece histórica.

| Achado | Prioridade | Situação | Local | Correção / verificação restante |
|---|---|---|---|---|
| EDI-A01 | P0 | PENDENTE | E4 / protocolo | Não há experimento nem evidência >=85%. Executar a rodada e registrar resultados reais. |
| EDI-A02 | P1 | PENDENTE | Contrato DEC-EXT-01/02 | Confirmar enunciado original/fonte e aceite docente do recorte UX. |
| EDI-A03 | P1 | CORRIGIDO NA DOCUMENTAÇÃO | CASO v1.1 | 66 requisitos individualizados, com entradas, ações, saídas, A/B, exceções e dependências; ratificar antes do uso. |
| EDI-A04 | P1 | CORRIGIDO NA DOCUMENTAÇÃO | Inventário / casos / calculadora | Rubrica específica A/B e regra uniforme de pontuação; calibrar revisores antes da geração. |
| EDI-A05 | P1 | CORRIGIDO NA DOCUMENTAÇÃO | Matriz / 66 TC | Cada ID tem TC dedicado; cenários históricos são auxiliares. |
| EDI-A06 | P1 | CORRIGIDO NA DOCUMENTAÇÃO | Contrato COB-01 / README | Fronteira normativa e exclusões explícitas; aprovação do recorte continua em A02. |
| EDI-A07 | P1 | PARCIAL | Contrato / fixtures | Navegação e dados detalhados como propostas; ratificação humana pendente. |
| EDI-A08 | P1 | CORRIGIDO NO INSTRUMENTO | integridade.py / congelador | Insumos obrigatórios, sete imagens, contexto, configuração e aprovação com hashes; ausência bloqueia. |
| EDI-A09 | P1 | CORRIGIDO NO INSTRUMENTO | Calculadora | Confere baseline, IDs, N, hashes, notas e avaliadores. Não autentica a veracidade de uma assinatura. |
| EDI-A10 | P1 | CORRIGIDO NO INSTRUMENTO | Calculadora / QA | Exige prova local e vínculo/hash para nota positiva; declara cálculo preliminar e revisão humana. |
| EDI-A11 | P1 | PARCIAL | Protocolo / configuração | Ponto final, orçamento e contexto definidos como proposta; ambiente/modelo e ratificação reais pendentes. |
| EDI-A12 | P2 | CORRIGIDO NA DOCUMENTAÇÃO | E4 / protocolo | Limiar numérico, críticos e homologação tratados separadamente. |
| EDI-A13 | P2 | CORRIGIDO NA DOCUMENTAÇÃO | E2 / E3 | Campos O/C/P e exemplo EX-RF-001, sem falsa aprovação nem colisão com ID real. |
| EDI-A14 | P2 | CORRIGIDO NA DOCUMENTAÇÃO | Mapa de referências | Caminhos antigos identificados como históricos; runners inexistentes não são entregas. |
| EDI-A15 | P2 | CORRIGIDO NO INSTRUMENTO | Geradores antigos | Desativados explicitamente; saídas de medição usam criação exclusiva, sem sobrescrita. |
| EDI-A16 | P2 | CORRIGIDO NA DOCUMENTAÇÃO | QUAL-01 / GLB-11 | Matriz obrigatória unificada; outras dimensões históricas são exploratórias. |
| EDI-A17 | P2 | PARCIAL | Identificação / referências | Dupla com nomes completos e bibliografia conferida; nomes QA, assinaturas e aprovação ainda pendentes. |
| EDI-A18 | P3 | CORRIGIDO NA DOCUMENTAÇÃO | E4 / protocolo | Template/contexto descrito como tratamento fixo, sem alegação causal de variável manipulada. |
| EDI-A19 | P3 | CORRIGIDO NA DOCUMENTAÇÃO | E1 / prompt | Gates DOC e IMP separados; estados e termos explicitados. |

## Sequência mínima para liberar o experimento

1. Confirmar fonte e aceite docente do recorte UX.
2. Ratificar decisões, rubricas e limites com UX/QA; designar avaliadores independentes.
3. Preencher configuração real e guardar contexto/aprovações; congelar baseline.
4. Executar geração, testes e avaliação independente, preservando falhas.
5. Calcular apenas com evidências revisadas e concluir E4 com resultado real.

## Parecer desta revisão

As lacunas de redação, rastreabilidade e integridade dos instrumentos foram tratadas. A documentação contém propostas completas para revisão humana, mas ainda depende de confirmação de fontes, escopo, decisões e configuração para congelamento. A EDI completa ainda não satisfaz a entrega final com comprovação de 85%.

## Organização dos arquivos

O PDF consolidado reúne a documentação atual e as sete referências visuais. A pasta PDF do pacote contém também versões para leitura de cada documento, dados e código dos instrumentos. Os documentos anteriores estão identificados como históricos, sem autoridade sobre a baseline atual. Markdown, CSV, JSON e Python permanecem no pacote para preenchimento, execução e auditoria; PDF não substitui o artefato Markdown exigido.

## Adendo EXP-UX-01

Após a auditoria documental, o usuário autorizou implementação exploratória. O frontend foi produzido e verificado parcialmente. Consultar a nova pasta 07 para estado atual; as situações da tabela acima registram a revisão documental anterior. A01 segue pendente de comprovação experimental, sem aprovação automática ou dados fictícios.


## Atualização de 26/10/2026 - medição real dos 66

Produto 1.2.3/instrumento 2.0.1 avaliado em 132 rotinas A/B. Pontos58/66=87,88% automático exploratório; oito não comprovados com zero; sem falhas automáticas. Os 609 hashes foram conferidos. Etapas/foco da negociação e seletores/oráculos foram corrigidos antes do reteste, conforme revisão preservada. Nesta consolidação não houve mudança no código avaliado ou no instrumento, apenas atualização documental. Fonte: AVALIACAO_66_REAL/rodada_2. Mantidos registros originais de 77,27%, três rodadas 33 e documentação anterior. QA humano/aceite e provas manuais seguem pendentes.
