@echo off
chcp 65001 >nul
cd /d "%~dp0"
set "APP_DIR=%~dp0"
if "%APP_DIR:~-1%"=="\" set "APP_DIR=%APP_DIR:~0,-1%"
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ws = New-Object -ComObject WScript.Shell; " ^
  "$exe = Join-Path '%APP_DIR%' 'TFT Coach.exe'; " ^
  "$ico = Join-Path '%APP_DIR%' 'coach.ico'; " ^
  "foreach ($dir in @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs'))) { " ^
  "  $s = $ws.CreateShortcut((Join-Path $dir 'TFT Coach.lnk')); " ^
  "  $s.TargetPath = $exe; " ^
  "  $s.WorkingDirectory = '%APP_DIR%'; " ^
  "  $s.IconLocation = $ico + ',0'; " ^
  "  $s.Description = 'TFT Coach - Quet shop, chon loi & xep bai TFT'; " ^
  "  $s.Save(); " ^
  "}"
echo.
echo [OK] Da tao bieu tuong "TFT Coach" tren Desktop va Start Menu!
echo Ban chi can bam dup "TFT Coach" o man hinh chinh de mo ca tool lan trang web.
echo.
pause
