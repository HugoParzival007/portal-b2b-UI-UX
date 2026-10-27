@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
echo Portal B2B - avaliacao automatica exploratoria dos 66 criterios
where node >nul 2>nul
if errorlevel 1 goto SEM_NODE
where npm >nul 2>nul
if errorlevel 1 goto SEM_NODE
if not exist "evidencias-66" mkdir "evidencias-66"
for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd_HHmmss"') do set "B2B_STAMP=%%i"
set "B2B_PREP=evidencias-66\preparacao-%B2B_STAMP%"
mkdir "%B2B_PREP%"
echo Verificando o instrumento de pontuacao...
call node --test tests/avaliacao66/scoring.test.mjs > "%B2B_PREP%\testes-instrumento.log" 2>&1
if errorlevel 1 goto FALHA
call npm test > "%B2B_PREP%\testes-modelo.log" 2>&1
if errorlevel 1 goto FALHA
echo Preparando dependencias oficiais...
call npm install --ignore-scripts --no-audit --no-fund > "%B2B_PREP%\instalacao-npm.log" 2>&1
if errorlevel 1 goto FALHA
call npx playwright install chromium > "%B2B_PREP%\instalacao-browser.log" 2>&1
if errorlevel 1 goto FALHA
echo Executando A e B de cada um dos 66 criterios. Pode levar alguns minutos.
call npm run avaliar:66 > "%B2B_PREP%\execucao.log" 2>&1
set "B2B_TEST_EXIT=%ERRORLEVEL%"
type "%B2B_PREP%\execucao.log"
goto REUNIR
:FALHA
echo A preparacao falhou. Os logs serao incluidos no ZIP.
set "B2B_TEST_EXIT=2"
:REUNIR
powershell -NoProfile -Command "Compress-Archive -Path 'evidencias-66' -DestinationPath ('RESULTADOS_66_'+$env:B2B_STAMP+'.zip')"
if errorlevel 1 echo Nao foi possivel criar o ZIP; preserve a pasta evidencias-66.
echo.
echo Codigo: %B2B_TEST_EXIT% - 0 concluido sem pendencias; 1 falhas ou provas pendentes; 2 bloqueio.
echo O relatorio PDF e gerado automaticamente quando o navegador inicia.
echo Falhas e partes manuais nao sao aprovadas automaticamente. Homologacao formal nao e presumida.
echo Envie o arquivo RESULTADOS_66 gerado para consolidar a revisao.
pause
exit /b %B2B_TEST_EXIT%
:SEM_NODE
echo Node.js e npm nao encontrados. Instale Node.js e execute novamente.
pause
exit /b 2
