@echo off
cd /d "%~dp0"
python tft\overlay.py
if errorlevel 1 pause
