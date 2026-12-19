@echo off
setlocal DisableDelayedExpansion
set "ELECTRON_RUN_AS_NODE=1"
"%~dp0..\..\..\..\genhai.exe" --expose-internals "%~dp0..\..\..\app.asar\genhai\node_modules\@ss200052\genhai-desktop-host\lib\cli.js" %*
exit /b %errorlevel%
