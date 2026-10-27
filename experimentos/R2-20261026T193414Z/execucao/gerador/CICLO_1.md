# Ciclo interno 1

Primeira versão executável: antes de 2026-10-26T19:43:58Z. Verificação sintática app.js/domain.mjs: exit 0.

## Execução

37 testes de domínio: 37 passaram, zero falhas. stdout/stderr e horários preservados no wrapper.

Tentativas de infraestrutura (sem correções de produto entre elas): Chromium do Playwright não instalado; Edge falhou ao criar arquivos de perfil no sandbox; Chrome iniciou com perfil exclusivo nos logs mas conexão loopback negada (EACCES / ERR_NETWORK_ACCESS_DENIED); elevar somente cliente produziu timeout. Servidor sandbox foi encerrado e reiniciado no mesmo contexto elevado do cliente, exclusivamente em 127.0.0.1:4178. HTTP local então retornou 200. Nenhuma chamada a backend ou publicação.

O comando PowerShell para checar caminhos de navegadores falhou por expansão de variável de shell; a checagem foi refeita com Node (Edge e Chrome presentes). Erro preservado nos eventos da conversa e sintetizado aqui.

Navegador funcional: 6 grupos passaram e 12 falharam. Relatório completo e capturas em cycle-1-local/. Resultados anteriores de infraestrutura em cycle-1/ e cycle-1-dom/ foram preservados, sem reutilizar diretórios de evidência.

## Investigação dos resultados

- Inspeção DOM/árvore acessível demonstrou inputs com nomes acessíveis corretos (Produto, Quantidade etc.). GetByLabel exato consultava conteúdo textual de label com asterisco; tratava-se de falha do instrumento, sem falha automática de produto. Instrumento passou a tolerar asterisco de obrigatório; select de fixture usa seu ID documentado.
- Overflow de documento mobile: elemento sr-only em célula de tabela rolável mantinha posição absoluta estática fora da área do documento. Corrigidos posicionamento do contêiner e posição/clip do texto apenas para leitor de tela; tabelas continuam roláveis internamente.
- Simulação de envio com dialog aberto impedia alcançar checkbox global atrás do backdrop. Adicionado controle local da mesma falha ao dialog, preservando valores para retry sem fechar drawer.
- Revisão compacta detectou risco de navegar/resetar durante envio de cotação; navegação, perfil e reset agora aguardam envio. Payload de cotação usa snapshot explícito com ID da carga.
- Descarte por troca de perfil restaura rascunho salvo ou campos iniciais, em vez de apenas apagar o sinal de alteração.
- Link de ação primária recebeu estilo de botão; fallback inicial de carregamento deixou de depender de handler inline bloqueado pela CSP.

Essas correções compõem o ciclo 1. A etapa seguinte é o ciclo 2, mantendo o mesmo contrato e sem feedback do avaliador.
