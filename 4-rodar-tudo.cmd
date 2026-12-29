@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo O Node nao foi encontrado. Instale em https://nodejs.org e abra este arquivo de novo.
  pause
  exit /b 1
)
echo Parte 1 de 3: a prova final nova
node evals\prova.ts
if not exist "evals\resultados\ENVIAR-A-PROVA-2.json" goto fim
echo.
echo Parte 2 de 3: a IA com RAG contra o texto pronto
node evals\etapa-5.ts
if errorlevel 1 goto fim
echo.
echo Parte 3 de 3: a sua leitura. Deixe esta janela aberta enquanto avalia.
node evals\paginas.ts conferir-5
:fim
echo.
pause
