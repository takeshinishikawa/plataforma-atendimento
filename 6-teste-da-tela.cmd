@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo O Node nao foi encontrado. Instale em https://nodejs.org e abra este arquivo de novo.
  pause
  exit /b 1
)
if not exist "node_modules\hono" (
  echo Falta instalar as bibliotecas. Nesta pasta, rode: npm.cmd ci
  pause
  exit /b 1
)
echo O seu teste na tela. Deixe esta janela aberta enquanto decide.
node app\teste.ts
echo.
pause
