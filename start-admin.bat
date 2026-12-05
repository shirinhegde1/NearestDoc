@echo off
setlocal enabledelayedexpansion

echo ========================================
echo NearestDoc - Admin Panel Startup
echo ========================================
echo.

REM Kill any existing node processes on port 5174 to avoid conflicts
echo Checking for processes on port 5174...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5174') do (
    echo Killing process %%a on port 5174
    taskkill /f /pid %%a >nul 2>&1
)
echo Done.
echo.

REM Start admin panel development server
echo Starting admin panel development server...
start "Admin Panel Server" cmd /k "cd /d "%~dp0admin" && npm run dev"
echo Admin panel server started.
echo.

REM Wait for admin panel to initialize
echo Waiting for admin panel to initialize (10 seconds)...
timeout /t 10 /nobreak >nul

REM Check if Chrome is installed and open the admin panel
echo Opening admin panel in Google Chrome...
start chrome http://localhost:5174

echo.
echo ========================================
echo ADMIN PANEL STARTED
echo ========================================
echo.
echo Admin panel should be available at http://localhost:5174
echo.
echo If Chrome didn't open automatically:
echo 1. Open Google Chrome manually
echo 2. Navigate to http://localhost:5174
echo.
echo To stop the service, close the terminal window.
echo.
pause