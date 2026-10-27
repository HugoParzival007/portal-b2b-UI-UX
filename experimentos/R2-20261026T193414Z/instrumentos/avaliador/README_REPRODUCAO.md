# Reprodução dos instrumentos independentes R2

Os caminhos de produto e entrada são relativos a esta pasta. Não são usados testes ou logs do gerador. Não reproduzir geração: este roteiro repete somente avaliação sobre produto congelado.

## Dependências portáteis

Requer Node 22+; a execução registrada usou v24.22.1 no Windows x64. O package.json desta pasta fixa `playwright` em **1.62.1**. Em outra máquina, no diretório instrumentos/avaliador:

```powershell
rtk proxy npm install --ignore-scripts
rtk proxy npx playwright install chromium
```

O harness tenta `PLAYWRIGHT_MODULE_PATH`, depois o pacote local `playwright`, e por último o fallback específico deste ambiente. Instalar o pacote local elimina dependência do caminho pessoal. A variável deve apontar para o pacote Playwright se usada. O fallback usado nesta execução foi `C:/Users/Hugo_eonix/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright`.

O browser é `BROWSER_EXECUTABLE` quando informado. Em Windows com Chrome instalado, usa Chrome no caminho padrão; caso contrário usa o Chromium instalado pelo Playwright. A execução registrada usou Google Chrome 155.0.8059.86 em `C:/Program Files/Google/Chrome/Application/chrome.exe`, sem trocar seu nome pelo do Chromium baixado. Registre a versão real quando reproduzir.

RTK é exigência operacional deste ambiente. Não há requisito de publicar ou acessar serviço externo. A instalação de dependências é preparo de outra máquina; não foi necessária na avaliação atual.

## Sequência

1. Conferir hashes da entrada e produto com manifestos congelados. Preservar evidências existentes; preferir cópia completa da rodada para nova execução identificada. Preparar.py escreve matriz preparada e baseline_pre_avaliacao; não o executar sobre provas históricas sem separar a tentativa.
2. No diretório produto, iniciar servidor somente loopback:

```powershell
rtk proxy node server.mjs
```

3. No diretório instrumentos/avaliador, executar:

```powershell
rtk proxy node bootstrap.cjs --endpoint-liberado
rtk proxy node dominio.mjs
rtk proxy node navegador.cjs --endpoint-liberado
rtk proxy python -X utf8 adjudicar.py
rtk proxy python -X utf8 consolidar.py
rtk proxy python -X utf8 entregar.py
```

A flag endpoint-liberado documenta a autorização prévia de avaliar o produto congelado; não autoriza correções. O harness bloqueia requisições fora de 127.0.0.1:4178. Se o sandbox negar loopback, solicitar escalonamento autorizado; não contornar a restrição. O comando adjudicar agrega as execuções registradas e exige 29 grupos únicos completos, 94 checks de domínio, textos CSV iguais e integridade do produto/entrada. O consolidar aplica rubrica 1/0,5/0 e zeros por prova humana ausente. O entregar produz CSV e auditagens complementares sobre DOM real já capturado.

Capturas e traces de navegador usam timestamp no nome. O primeiro bootstrap desta versão histórica reutilizava nome fixo para seu trace; a limitação está explicitada no relatório. Para reprodução histórica exata, preservar o resultado anterior antes de executar bootstrap/domínio ou consolidação, que têm arquivos de saída de nomes fixos.

O roteiro real desta avaliação usou a execução inicial de 21 grupos e complementos/repetições dirigidos. Não se afirmou que o arquivo final de 29 grupos foi reexecutado monoliticamente. Consulte COMANDOS_AVALIACAO.md para os filtros e os JSON por timestamp para a prova de cada grupo.

## Avaliação humana

Não há comando que converta inspeção por agente em confirmação humana. Os oito critérios com método humano mantêm NAO_COMPROVADO/zero nesta entrega. Uma confirmação humana futura é nova evidência/revisão identificada; não sobrescrever o registro desta avaliação nem atribuir assinatura retroativa.
