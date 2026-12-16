@echo off
REM HilbertLab - acceso directo para Windows (doble clic).
REM Ejecuta setup.ps1 sin cambiar la politica de ejecucion del sistema.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup.ps1" %*
echo.
pause
