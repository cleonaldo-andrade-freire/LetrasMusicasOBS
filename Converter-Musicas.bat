@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Converter musicas do Holyrics para o padrao

where node >nul 2>nul
if errorlevel 1 (
  echo O Node.js nao esta instalado neste computador.
  echo Baixe em https://nodejs.org ^(versao LTS^), instale e tente de novo.
  pause
  exit /b 1
)

set "ARQ=%~1"
if "%ARQ%"=="" (
  for /f "delims=" %%F in ('dir /b /o-d "musicas-originais\*.mufl" 2^>nul') do if not defined ARQ set "ARQ=musicas-originais\%%F"
)
if "%ARQ%"=="" (
  echo Nenhum arquivo .mufl encontrado.
  echo Arraste o arquivo exportado do Holyrics sobre este .bat ou coloque-o na pasta musicas-originais.
  pause
  exit /b 1
)

echo Convertendo: %ARQ%
echo.
set "OPC="
choice /c SN /n /m "Passar as letras que estao em MAIUSCULAS para minusculas (bom para o YouTube)? [S/N] "
if not errorlevel 2 set "OPC=--minusculas"
echo.
node ferramentas\converter-mufl.js "%ARQ%" musicas-convertidas %OPC%
echo.
pause
