@echo off
echo ========================================================
echo Starting Contact Manager Full-Stack Application
echo ========================================================
echo.
echo 1. Launching Express Backend (Port 5000)...
start "Contact Manager - Server" cmd /k "cd /d %~dp0server && npm run dev"

echo 2. Launching React Vite Frontend (Port 5173)...
start "Contact Manager - Client" cmd /k "cd /d %~dp0client && npm run dev"

echo.
echo Application launched!
echo Server: http://localhost:5000
echo Client: http://localhost:5173
echo.
pause
