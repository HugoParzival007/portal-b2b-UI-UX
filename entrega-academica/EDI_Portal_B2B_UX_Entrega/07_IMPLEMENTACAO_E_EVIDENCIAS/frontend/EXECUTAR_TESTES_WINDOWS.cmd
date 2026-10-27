@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
echo Portal B2B - verificacao local de interface
where node >nul 2>nul
if errorlevel 1 goto SEM_NODE
where npm >nul 2>nul
if errorlevel 1 goto SEM_NODE
if not exist "evidencias-navegador" mkdir "evidencias-navegador"
echo Verificando regras de negocio...
call npm test
if errorlevel 1 goto FALHA
echo Preparando Playwright pela distribuicao oficial do npm...
call npm install --ignore-scripts --no-audit --no-fund
if errorlevel 1 goto FALHA
echo Instalando Chromium para os testes locais...
call npx playwright install chromium
if errorlevel 1 goto FALHA
echo Executando os casos de navegador. Aguarde o termino.
call npm run test:e2e
set "B2B_TEST_EXIT=%ERRORLEVEL%"
echo Reunindo as evidencias produzidas...
powershell -NoProfile -Command "$stamp=Get-Date -Format yyyyMMdd_HHmmss; Compress-Archive -Path 'evidencias-navegador' -DestinationPath ('RESULTADOS_QA_'+$stamp+'.zip')"
if errorlevel 1 echo Nao foi possivel criar o ZIP. A pasta evidencias-navegador continua disponivel.
echo.
echo Codigo final dos testes: %B2B_TEST_EXIT%
echo 0 = casos selecionados passaram; 1 = falha; 2 = execucao bloqueada.
echo O resultado nao substitui a avaliacao integral dos 66 criterios.
echo Envie o arquivo RESULTADOS_QA gerado para revisao.
pause
exit /b %B2B_TEST_EXIT%
:SEM_NODE
echo Node.js e npm nao foram encontrados. Instale Node.js LTS pelo site oficial e execute novamente.
pause
exit /b 2
:FALHA
echo A preparacao ou os testes de regras falharam. Guarde a mensagem exibida.
echo Nenhum teste de navegador foi considerado aprovado.
pause
exit /b 2
