@echo off
setlocal enabledelayedexpansion

echo ========================================
echo NearestDoc - Automated Startup Script
echo ========================================
echo.

REM Kill any existing node processes to avoid port conflicts
echo Killing existing Node.js processes...
taskkill /f /im node.exe >nul 2>&1
taskkill /f /im python.exe >nul 2>&1
echo Done.
echo.

REM Start backend services
echo Starting backend services (Node.js and Python ML)...
start "Backend Services" cmd /k "cd /d "%~dp0" && npm run dev"
echo Backend services started.
echo.

REM Wait for backend to initialize
echo Waiting for backend services to initialize (20 seconds)...
timeout /t 20 /nobreak >nul

REM Start frontend development server
echo Starting frontend development server...
start "Frontend Server" cmd /k "cd /d "%~dp0frontend" && npm run dev"
echo Frontend server started.
echo.

REM Start admin panel development server
echo Starting admin panel development server...
start "Admin Panel Server" cmd /k "cd /d "%~dp0admin" && npm run dev"
echo Admin panel server started.
echo.

REM Wait for frontend to initialize
echo Waiting for servers to initialize (15 seconds)...
timeout /t 15 /nobreak >nul

REM Check if Chrome is installed and open the website
echo Opening website in Google Chrome...
echo.

REM Try to open Chrome with the website
start chrome http://localhost:5173

REM If Chrome didn't open, provide manual instructions
timeout /t 5 /nobreak >nul

echo ========================================
echo SETUP COMPLETE
echo ========================================
echo.
echo Services are now running:
echo - Backend API: http://localhost:4000
echo - ML Server: http://localhost:5000
echo - Frontend: http://localhost:5173
echo - Admin Panel: http://localhost:5174
echo.
echo If Chrome didn't open automatically, please:
echo 1. Open Google Chrome manually
echo 2. Navigate to http://localhost:5173
echo 3. For admin panel, navigate to http://localhost:5174
echo.
echo To stop the services, close the terminal windows.
echo.
echo Press any key to exit...
pause >nul