# Protocolo prospectivo R6 — PROPOSTA (não ratificado, não iniciado)

Redigido em 2026-11-19, depois da R5 e antes de qualquer R6. Não altera o protocolo R5 (`12_PROTOCOLO_R5_PROPOSTA.md`) nem as notas da R5. Só vale depois de ratificado pela dupla UX e QA (DEC-TEC-02). Nada aqui é retroativo.

## 1. Motivo
Na R5, a avaliação automatizada dos 8 critérios manuais chegou a 63/66 (`experimentos/R5-20261119T114138Z/avaliacao/suplementar/`), mas o protocolo R5 exige pessoa nesses critérios ("IA não substitui"). O projeto quer avaliação o mais autônoma possível. Esta proposta define **antes** da rodada em que condições uma avaliação automatizada independente pode ter valor formal.

## 2. O que não muda
Os 66 critérios, os textos A/B, as 13 criticidades, os pesos iguais, a rubrica (1 / 0,5 / 0), o denominador 66 e a regra "subaceite sem prova = 0". A meta interna continua 63/66 sem crítico com 0.

## 3. O que muda (sujeito a ratificação)
1. **Especificação v1.3** (nova baseline, novos hashes), com as lições da R5 como requisitos de qualidade dos IDs existentes, sem criar IDs nem mudar A/B:
   - ciclo de vida de listeners e diálogos: revisitar uma tela não abre diálogos duplicados (D1);
   - hierarquia de cabeçalhos sem saltos;
   - borda de controles com contraste ≥ 3:1;
   - toasts dispensáveis que não cobrem ações.
   A especificação muda; a rubrica não.
2. **Geração:** igual à R5, com mais duas regras:
   - copiar `produto/` para `execucao/gerador/snapshots/ciclo<N>/` antes de cada correção;
   - isolar o gerador por sistema de arquivos (usuário ou contêiner sem acesso ao repositório), sem hooks globais de estilo.
3. **Avaliação automatizada independente** (pode ter valor formal se as quatro condições abaixo forem cumpridas e ratificadas):
   - **Avaliador de outra família de modelo** (não Claude) ou ferramenta determinística, sem acesso à especificação v1.3 em rascunho nem ao histórico de geração.
   - **Instrumentos congelados antes da geração:** os scripts dos 66 casos de teste são escritos, revisados e congelados por hash antes de o produto existir. Os scripts da R5 (`avaliacao/instrumentos/`, `avaliacao/suplementar/instrumentos/`) servem de base. Executa-se só o que foi congelado; ajuste de instrumento após ver o produto gera nova versão registrada e reexecução completa.
   - **Prova executável por subaceite:** cada A/B tem asserção, captura e trace. Para os critérios manuais:
     - **zoom 200%:** perfil com `default_zoom_level` e prova de `devicePixelRatio`, método já validado na R5;
     - **leitor de tela:** NVDA instalado e automatizado com captura da fala (por exemplo, Guidepup ou o log de fala do NVDA; viabilidade **não verificada**). Sem fala capturada, o subaceite fica `NAO_COMPROVADO`;
     - **inspeção visual** (DASH-01, DASH-03, NEG-03, RAS-06): checklist objetivo derivado do texto A/B, congelado antes, com captura obrigatória.
   - **Dois avaliadores automatizados independentes:** executam os mesmos instrumentos congelados. Uma divergência no veredito de qualquer critério não se resolve por IA: o critério fica `NAO_COMPROVADO` até revisão humana.
4. **Papel humano mínimo:** uma pessoa do grupo revisa uma amostra (todos os críticos e todos os critérios manuais) comparando as capturas e traces com o veredito, e assina o parecer. É revisão de evidência, não execução de teste; leva menos tempo que a homologação completa. Sem essa assinatura, o resultado é "técnico", não "formal".

## 4. Gates (todos antes de gerar)
| Gate | Condição |
|---|---|
| R6-G1 | Esta proposta e a especificação v1.3 ratificadas pela dupla UX e QA, com assinatura de Eduardo |
| R6-G2 | Professor informado da mudança de método nos critérios manuais (confirmação ou ausência registrada) |
| R6-G3 | Instrumentos dos 66 casos de teste congelados por hash, com teste de fumaça contra um produto que não seja da R6 |
| R6-G4 | Leitor de tela automatizado funcionando e capturando fala, ou registro de que GLB-08 B ficará `NAO_COMPROVADO` |
| R6-G5 | Avaliadores designados: família de modelo, versão e ambiente registrados |
| R6-G6 | Gerador isolado por sistema de arquivos; insumos congelados por hash |

## 5. Relação com a R5
A R5 permanece com nota formal 57/66 e leitura técnica 63/66, como registrado. A R6 não "corrige" a R5. Se a R6 não for feita, a R5 pode ser concluída pela homologação humana prevista no protocolo dela.

## 6. Limitação desta proposta
Mudar quem avalia os critérios manuais é mudança de método. A validade depende de o professor aceitar evidência automatizada no lugar de inspeção humana. Nenhum resultado da R6 deve ser comparado à R5 sem registrar essa diferença.
