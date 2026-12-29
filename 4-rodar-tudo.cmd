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
echo Parte 1 de 3: o ensaio da segunda leitura, nos casos ja conhecidos
node evals\ensaio.ts
if errorlevel 1 goto fim
echo.
echo Parte 2 de 3: a prova 3, com 240 casos novos
node evals\prova.ts
if errorlevel 1 goto fim
echo.
echo Parte 3 de 3: o seu teste na tela. Deixe esta janela aberta enquanto decide.
node app\teste.ts
:fim
echo.
pause
