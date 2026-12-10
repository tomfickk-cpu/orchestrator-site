@echo off
REM ============================================================
REM  deploy-orchestrator-site.cmd — ciclo completo do site
REM  Uso: deploy-orchestrator-site.cmd ["mensagem de commit"]
REM  1) commita no git (se houver mudanca)  2) deploy Vercel prod
REM  3) verifica os numeros canonicos no ar
REM ============================================================
cd /d "%~dp0"
set MSG=%~1
if "%MSG%"=="" set MSG=site: update orchestrator-site

echo [1/3] git...
git status --porcelain > nul 2>&1
for /f %%i in ('git status --porcelain ^| find /c /v ""') do set CHANGED=%%i
if "%CHANGED%"=="0" (
  echo   nada a commitar
) else (
  git add -A
  git commit -m "%MSG%"
  git push
)

echo [2/3] vercel deploy --prod...
call vercel deploy --prod --yes

echo [3/3] verificando numeros canonicos no ar...
curl -s "https://orchestrator-site.vercel.app/?cb=%RANDOM%" -o "%TEMP%\orchsite-check.html"
findstr /c:"966" "%TEMP%\orchsite-check.html" >nul && echo   OK 966 agentes || echo   FALHOU 966
findstr /c:"1367" "%TEMP%\orchsite-check.html" >nul && echo   OK 1367 testes || echo   FALHOU 1367
findstr /c:"v4.70.0" "%TEMP%\orchsite-check.html" >nul && echo   OK v4.70.0 || echo   FALHOU versao
findstr /c:"918" "%TEMP%\orchsite-check.html" >nul && echo   ALERTA: ainda tem 918 || echo   OK sem 918
echo.
echo Deploy concluido: https://orchestrator-site.vercel.app
