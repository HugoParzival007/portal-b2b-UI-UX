# Ciclo interno 2 — último

2026-10-26T19:54:23Z: sintaxe app.js passou. 37/37 testes de domínio passaram novamente.

Navegador 19:54:28Z–19:55:19Z: 19 grupos passaram, 3 falharam. Relatório completo e falhas preservados em cycle-2-final/. Não há pontuação de requisitos nestas contagens.

Grupos aprovados pelo instrumento incluem sete rotas/reload/perfis, KPIs/dashboard, publicação/validação/duplo envio de fornecimento, Escape/descarte/foco do drawer, erro/retry da oferta, demanda única e recorrente, rascunho, negociação/contraproposta/seleção, pedido/avisos, filtros e troca segura de carga, tracking/ocorrência, loading/erro de leitura/vazio, rota desconhecida, 21 combinações responsivas mais sete em 320 CSS px, teclado do menu/drawer, fake timer até expiração com confirmação aberta e retry de contraproposta/ocorrência. Nenhum erro JavaScript ou request externo observado no instrumento.

## Correções do ciclo 2

1. Toast sobreposto à paginação interceptava pointer events por nove segundos: feedback informativo passou a não interceptar ponteiro.
2. Desligar erro de envio global reconstruía o conteúdo principal e eliminava o botão Tentar novamente, embora preservasse campos: alterar somente sendError agora não recarrega conteúdo ou feedback. Recuperação mantém o mesmo formulário e o retry explícito.
3. Inspeção visual da captura mostrou linha do stepper atrás dos títulos: títulos agora têm fundo e empilhamento explícitos.

Relógios foram ancorados em REFERENCE_DATE mais tempo monotônico decorrido; fake timers e controles explícitos alcançam expiração enquanto a tela e o diálogo permanecem abertos. O dia real do computador não é usado como data do cenário. O teste de fake timer passou neste ciclo.

Confirmação dirigida dos três grupos que falharam é registrada em cycle-2-confirmacao/. Não há terceiro ciclo amplo ou nova rodada de correções após esta confirmação. As demais verificações não serão reivindicadas como reexecutadas sobre o último delta.
