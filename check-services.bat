@echo off
echo ========================================
echo NearestDoc - Service Status Check
echo ========================================
echo.

echo Checking if required services are running...
echo.

REM Check if backend is running on port 4000
echo 1. Checking Backend API (Port 4000)...
netstat -an | findstr :4000 >nul
if %errorlevel% == 0 (
    echo    [OK] Backend API is running on port 4000
) else (
    echo    [ERROR] Backend API is NOT running on port 4000
)
echo.

REM Check if ML server is running on port 5000
echo 2. Checking ML Server (Port 5000)...
netstat -an | findstr :5000 >nul
if %errorlevel% == 0 (
    echo    [OK] ML Server is running on port 5000
) else (
    echo    [ERROR] ML Server is NOT running on port 5000
)
echo.

REM Check if frontend is running on port 5173
echo 3. Checking Frontend Server (Port 5173)...
netstat -an | findstr :5173 >nul
if %errorlevel% == 0 (
    echo    [OK] Frontend Server is running on port 5173
) else (
    echo    [ERROR] Frontend Server is NOT running on port 5173
)
echo.

REM Check if admin panel is running on port 5174
echo 4. Checking Admin Panel (Port 5174)...
netstat -an | findstr :5174 >nul
if %errorlevel% == 0 (
    echo    [OK] Admin Panel is running on port 5174
) else (
    echo    [ERROR] Admin Panel is NOT running on port 5174
)
echo.

echo ========================================
echo Check Complete
echo ========================================
echo.
echo If all services show [OK], you can access:
echo - Website: http://localhost:5173
echo - Admin Panel: http://localhost:5174
echo.
echo If any service shows [ERROR], please run start-project.bat
echo.
pause