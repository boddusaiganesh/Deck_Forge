@echo off
echo Starting DeckForge Backend...
echo.

cd /d %~dp0
call venv\Scripts\activate.bat

set PYTHONPATH=%cd%
cd app
uvicorn main:app --reload --port 8000
