@echo off
echo Starting SIMA BPJS Application...
echo.

echo Starting Backend API...
start "Backend API" cmd /k "cd sima_Bpjs_api && dotnet run"

echo Waiting for backend to start...
timeout /t 5 /nobreak > nul

echo Starting Frontend...
start "Frontend React" cmd /k "npm run dev"

echo.
echo Both applications are starting...
echo Backend API: http://localhost:5189
echo Frontend: http://localhost:5173
echo.
echo Press any key to exit...
pause > nul
