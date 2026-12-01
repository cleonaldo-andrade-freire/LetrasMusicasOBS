@echo off
rem Rodape de Letras - instala e inicia como Servico do Windows (via NSSM)
setlocal EnableExtensions

net session >nul 2>&1
if errorlevel 1 (
  echo.
  echo  Solicitando permissao de Administrador para instalar o servico...
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)

cd /d "%~dp0"
set "APP_DIR=%~dp0"
if "%APP_DIR:~-1%"=="\" set "APP_DIR=%APP_DIR:~0,-1%"
set "SERVICE_NAME=RodapeLetras"

title Instalar Servico - Rodape de Letras

rem 1. Confere o config.json e le a porta
if not exist "%APP_DIR%\config.json" (
  echo.
  echo  [ERRO] config.json nao encontrado nesta pasta.
  echo  Copie o config.exemplo.json, renomeie para config.json e preencha o token.
  echo.
  pause
  exit /b 1
)
set "PORTA="
for /f "delims=" %%P in ('powershell -NoProfile -Command "$c = Get-Content -Raw -Encoding UTF8 'config.json' | ConvertFrom-Json; if ($c.porta) { $c.porta } else { 8787 }"') do set "PORTA=%%P"
if not defined PORTA (
  echo.
  echo  [ERRO] Nao foi possivel ler o config.json. Confira se o conteudo esta correto.
  echo.
  pause
  exit /b 1
)

rem 2. Localiza o PowerShell do Windows
set "PS_EXE=%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe"
if not exist "%PS_EXE%" (
  echo.
  echo  [ERRO] powershell.exe nao encontrado em "%PS_EXE%".
  echo.
  pause
  exit /b 1
)

rem 3. Localiza ou instala o NSSM
set "NSSM_SRC="
call :find_nssm

if not defined NSSM_SRC (
  echo.
  echo  NSSM nao encontrado. Instalando via winget...
  where winget >nul 2>nul
  if errorlevel 1 (
    echo.
    echo  [ERRO] winget nao encontrado. Baixe o NSSM em https://nssm.io/download
    echo  e copie o nssm.exe ^(win64^) para "%ProgramFiles%\NSSM\nssm.exe".
    echo.
    pause
    exit /b 1
  )
  winget install -e --id NSSM.NSSM --accept-source-agreements --accept-package-agreements
  call :find_nssm
)

if not defined NSSM_SRC (
  echo.
  echo  [ERRO] Nao foi possivel localizar o executavel nssm.exe apos a instalacao.
  echo.
  pause
  exit /b 1
)

goto :after_find_nssm

:find_nssm
if exist "%ProgramFiles%\NSSM\nssm.exe" (set "NSSM_SRC=%ProgramFiles%\NSSM\nssm.exe" & goto :eof)
for /f "delims=" %%I in ('where nssm 2^>nul') do (
  if not defined NSSM_SRC set "NSSM_SRC=%%I"
)
if defined NSSM_SRC goto :eof
if exist "%LOCALAPPDATA%\Microsoft\WinGet\Links\nssm.exe" (set "NSSM_SRC=%LOCALAPPDATA%\Microsoft\WinGet\Links\nssm.exe" & goto :eof)
for /d %%D in ("%LOCALAPPDATA%\Microsoft\WinGet\Packages\NSSM*") do (
  for /f "delims=" %%I in ('dir /b /s "%%~D\nssm.exe" 2^>nul ^| findstr /i "\\win64\\nssm.exe$"') do (
    if not defined NSSM_SRC set "NSSM_SRC=%%I"
  )
)
goto :eof

:after_find_nssm

rem Copia o nssm.exe para uma pasta fixa do sistema para nao depender do perfil do usuario
set "NSSM_EXE=%ProgramFiles%\NSSM\nssm.exe"
if /i not "%NSSM_SRC%"=="%NSSM_EXE%" (
  if not exist "%ProgramFiles%\NSSM" mkdir "%ProgramFiles%\NSSM"
  copy /y "%NSSM_SRC%" "%NSSM_EXE%" >nul
  if errorlevel 1 set "NSSM_EXE=%NSSM_SRC%"
)

rem 4. Prepara pasta de logs
if not exist "%APP_DIR%\logs" mkdir "%APP_DIR%\logs"

rem 5. Remove instalacao anterior do servico, se existir
sc query "%SERVICE_NAME%" >nul 2>&1
if not errorlevel 1 (
  echo.
  echo  Atualizando servico existente "%SERVICE_NAME%"...
  "%NSSM_EXE%" stop "%SERVICE_NAME%" >nul 2>&1
  timeout /t 2 /nobreak >nul
  "%NSSM_EXE%" remove "%SERVICE_NAME%" confirm >nul 2>&1
)

rem 6. Registra e configura o servico
echo.
echo  Registrando servico "%SERVICE_NAME%"...
"%NSSM_EXE%" install "%SERVICE_NAME%" "%PS_EXE%"
if errorlevel 1 (
  echo.
  echo  [ERRO] Falha ao registrar o servico.
  pause
  exit /b 1
)

"%NSSM_EXE%" set "%SERVICE_NAME%" AppParameters "-NoProfile -NonInteractive -ExecutionPolicy Bypass -File \"%APP_DIR%\servidor.ps1\""
"%NSSM_EXE%" set "%SERVICE_NAME%" AppDirectory "%APP_DIR%"
"%NSSM_EXE%" set "%SERVICE_NAME%" DisplayName "Rodape de Letras (OBS + Holyrics)"
"%NSSM_EXE%" set "%SERVICE_NAME%" Description "Servidor local do rodape de letras para o OBS Studio (http://localhost:%PORTA%)"
"%NSSM_EXE%" set "%SERVICE_NAME%" Start SERVICE_AUTO_START
"%NSSM_EXE%" set "%SERVICE_NAME%" AppStdout "%APP_DIR%\logs\service-stdout.log"
"%NSSM_EXE%" set "%SERVICE_NAME%" AppStderr "%APP_DIR%\logs\service-stderr.log"
"%NSSM_EXE%" set "%SERVICE_NAME%" AppRotateFiles 1
"%NSSM_EXE%" set "%SERVICE_NAME%" AppRotateOnline 1
"%NSSM_EXE%" set "%SERVICE_NAME%" AppRotateBytes 1048576
"%NSSM_EXE%" set "%SERVICE_NAME%" AppExit Default Restart
"%NSSM_EXE%" set "%SERVICE_NAME%" AppRestartDelay 5000
"%NSSM_EXE%" set "%SERVICE_NAME%" AppStopMethodConsole 3000
"%NSSM_EXE%" set "%SERVICE_NAME%" AppStopMethodWindow 0
"%NSSM_EXE%" set "%SERVICE_NAME%" AppStopMethodThreads 0

rem 7. Inicia o servico
echo.
echo  Iniciando servico "%SERVICE_NAME%"...
"%NSSM_EXE%" start "%SERVICE_NAME%"
if errorlevel 1 (
  echo.
  echo  [AVISO] O servico foi registrado, mas falhou ao iniciar agora.
  echo  Se o Iniciar-Rodape.bat estiver aberto na porta %PORTA%, feche-o e inicie o servico em services.msc.
  echo  Veja tambem os logs em: "%APP_DIR%\logs\"
  echo.
  pause
  exit /b 1
)

echo.
echo  =======================================================
echo   Servico "%SERVICE_NAME%" instalado e rodando!
echo   - Inicia automaticamente com o Windows
echo   - Estudio: http://localhost:%PORTA%/studio.html
echo   - OBS    : http://localhost:%PORTA%/rodape.html
echo   - Teste  : http://localhost:%PORTA%/rodape.html?debug=1
echo   - Logs   : %APP_DIR%\logs\
echo.
echo   Mudou o config.json? Rode este instalador de novo
echo   (ou reinicie o servico em services.msc).
echo  =======================================================
echo.
pause
