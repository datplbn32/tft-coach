@echo off
cd /d "%~dp0"
python chup.py
if errorlevel 1 pause
