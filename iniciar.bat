@echo off
REM ============================================================
REM  Desert Strike - Inicia o servidor local e abre o jogo
REM  Uso: duplo clique neste arquivo.
REM  Para encerrar: feche esta janela (ou Ctrl+C).
REM ============================================================
title Desert Strike - Servidor
cd /d "%~dp0"

REM --- Localiza o Python (tenta "python" e depois o launcher "py") ---
set "PYCMD="
python --version >nul 2>nul && set "PYCMD=python"
if not defined PYCMD py --version >nul 2>nul && set "PYCMD=py"
if not defined PYCMD (
    echo [ERRO] Python nao encontrado. Instale em https://www.python.org/downloads/
    echo        e marque a opcao "Add Python to PATH" durante a instalacao.
    pause
    exit /b 1
)

echo Iniciando Desert Strike em http://127.0.0.1:8001
echo Feche esta janela para encerrar o servidor.
echo.

REM --- Abre o navegador 2 segundos depois (tempo do servidor subir) ---
start "" /b cmd /c "timeout /t 2 /nobreak >nul & start "" http://127.0.0.1:8001"

REM --- Sobe o servidor (server.py ja desativa cache, ideal p/ desenvolvimento) ---
%PYCMD% server.py

pause
