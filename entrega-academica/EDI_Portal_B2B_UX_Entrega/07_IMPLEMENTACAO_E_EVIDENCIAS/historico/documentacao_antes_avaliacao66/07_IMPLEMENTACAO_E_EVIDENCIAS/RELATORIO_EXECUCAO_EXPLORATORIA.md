# Relatório da execução exploratória EXP-UX-01

**Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

## Resultado e escopo

Foi produzido um frontend local de sete telas para o Portal B2B. A versão 1.2.2 passou nas 33 verificações internas executadas no computador do usuário: 12 de interação e 21 de layout. Os sete hashes do resultado coincidem com o código entregue. Os dados são fictícios e os envios alteram apenas o estado em memória.

A interface pode ser demonstrada sem backend. O resultado não comprova a conformidade integral dos 66 requisitos nem os 85% exigidos pela atividade. Backend, autenticação real e integração global não foram avaliados.

## Método efetivamente usado

1. Preservação de 38 documentos, fixtures e imagens de entrada em snapshot exploratório com SHA256, antes da geração.
2. Consulta ao protótipo anterior e às regras candidatas v1.1; geração assistida por LLM de HTML/CSS/JavaScript sem framework.
3. Testes locais de regras, HTTP e sintaxe e revisão estática por outro agente, com correções registradas.
4. Primeira rodada enviada pelo usuário: 19 passes e 14 falhas de localização dos selects.
5. Correção de nomes acessíveis, seguida de 31 passes e duas falhas responsivas de fornecimentos.
6. Correção da trilha da grid, seguida de 33 passes e zero falhas na suíte selecionada.
7. Consolidação das provas e dos limites, preservando as três tentativas e a ficha formal em branco.

O usuário autorizou a implementação exploratória ao pedir a conclusão das pendências. Não houve sessão limpa de primeira geração, configuração completa do modelo, baseline humana previamente aprovada ou QA humano independente. O piloto não foi reclassificado retroativamente como R1 formal. Aprovação, congelamento e independência são controles do protocolo do projeto; não são citações literais adicionais do enunciado fornecido. O original do EAD não foi consultado.

## Evidências reais

| Etapa | Resultado | Arquivo de referência |
|---|---|---|
| Regras puras | 24 testes passaram | evidencias/testes_modelo.tap e reteste_121_modelo.tap |
| HTTP e fallback | Sete rotas HTTP200; HTML completo conferido na versão 1.2.2 | evidencias/reteste_122_http.log |
| Primeira rodada no navegador | 19 passaram, 14 falharam | frontend/historico-qa/resultado_recebido_20261025.json |
| Segunda rodada no navegador | 31 passaram, 2 falharam | frontend/historico-qa/resultado_recebido_20261025_232429.json |
| Terceira rodada no navegador | 33 passaram, zero falhas | frontend/historico-qa/resultado_recebido_20261025_233322.json |
| Código e ambiente | Commit, hashes e versões observadas | RESULTADOS_TECNICOS.json e frontend/VERSAO.json |
| Avaliação integral dos 66 critérios | Não realizada | Ficha formal permanece em branco |

Na geração local: Node v24.22.1, Python 3.12.14, Linux x64. Na terceira rodada enviada: Node v22.23.2, navegador reportado 151.0.7922.34 e Python MSYS2/UCRT64 no Windows; versão do SO não informada. A geração, os testes locais e os testes do usuário ocorreram em ambientes distintos.

A terceira rodada ocorreu em 25/10/2026, 23:33, America/Sao_Paulo. Seu anexo original contém 21 capturas e o JSON. Os registros recebidos não foram alterados. Os bloqueios iniciais do navegador deste ambiente constam no histórico, mas não apagam as execuções posteriores no computador do usuário. Não houve necessidade de repetir a suíte para atualizar os documentos.

## Implementação e decisões

O HTML independente contém estilos, fixtures e lógica de navegação, formulário e estados. Há fornecimentos, demandas, negociação, pedidos, fretes e rastreamento. A abertura e os comandos de reprodução estão no README da implementação.

HTML/CSS/JavaScript preservam a abertura direta do protótipo disponível. React/TypeScript/Vite era opção candidata para integração, não requisito ratificado. Reload/reset apagam os registros. Não há banco, login real, envio de mensagens, emissão fiscal, pagamento ou GPS.

A revisão estática identificou e corrigiu descarte incompleto de dados, URL divergente após cancelamento de navegação, restauração da paginação e foco após renderização. As rodadas de navegador localizaram rótulos que incorporavam as opções e mínimo automático da grid responsiva. As correções mantiveram o escopo e os dados; nenhum caso foi retirado.

## Validade e limitações

Os 33 resultados sustentam somente a suíte selecionada, não os 66 requisitos completos. Cada teste pode verificar partes de vários requisitos ou somente um subaceite. Não se calcula C com N=33 nem se atribui nota aos IDs por relação parcial.

A aprovação de layout cobre medidas e estrutura limitada. Faltam avaliações completas de teclado, foco, contraste, leitores de tela, zoom/reflow, usabilidade e alguns fluxos e negativos da rubrica. Um frontend acadêmico e uma sequência exploratória não permitem concluir superioridade causal do template ou confiabilidade geral da LLM.

A versão completa da LLM não foi exportada; o piloto não teve controle experimental de 120 minutos. Não foram inventados responsáveis ou aprovações.

## Conclusão

**Piloto implementado; suíte interna selecionada aprovada na versão 1.2.2. Avaliação integral e comprovação dos 85% pendentes.**

Consultar REVISAO_RESULTADOS_QA.md para a proveniência das rodadas e GUIA_PARA_CONCLUIR_AVALIACAO_66.md para as tarefas restantes. O grupo pode apresentar o frontend e os resultados reais já observados, declarando o recorte e os limites. A EDI completa ainda não está experimentalmente comprovada.
