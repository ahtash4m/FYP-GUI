@echo off
setlocal EnableExtensions

:: ============================================================================
:: CURA - Full-Stack Project Launcher
:: Starts Backend (Flask + TensorFlow + MS SQL) first, waits until ready,
:: then starts Frontend (React + Vite) and opens the app in the browser.
:: ============================================================================

title Cura Launcher

set "ROOT=%~dp0"
set "BACKEND_DIR=%ROOT%FYP-Backend"
set "FRONTEND_DIR=%ROOT%FYP-GUI"

echo.
echo  ============================================================
echo   CURA - Dermatological Triage ^& Skincare Management System
echo  ============================================================
echo.

:: --- 1. Validate project structure ---
if not exist "%BACKEND_DIR%\app.py" (
    echo [ERROR] Could not find "%BACKEND_DIR%\app.py".
    pause
    exit /b 1
)
if not exist "%BACKEND_DIR%\venv\Scripts\activate.bat" (
    echo [ERROR] Python virtual environment not found in "%BACKEND_DIR%\venv".
    pause
    exit /b 1
)
if not exist "%FRONTEND_DIR%\package.json" (
    echo [ERROR] Could not find "%FRONTEND_DIR%\package.json".
    pause
    exit /b 1
)
if not exist "%FRONTEND_DIR%\node_modules" (
    echo [INFO] Installing frontend dependencies ^(node_modules missing^)...
    pushd "%FRONTEND_DIR%"
    call npm install
    if errorlevel 1 (
        popd
        echo [ERROR] npm install failed.
        pause
        exit /b 1
    )
    popd
)

:: --- 2. Start Backend (Port 5000) ---
netstat -ano | findstr ":5000 " | findstr "LISTENING" >nul 2>&1
if not errorlevel 1 (
    echo [OK] Backend is already running on port 5000.
    goto start_frontend
)

echo [1/3] Starting Flask Backend ^& loading MobileNetV2 model...
start "Cura Backend (Flask :5000)" /D "%BACKEND_DIR%" cmd /k "call venv\Scripts\activate.bat && python app.py"

echo       Waiting for Backend ^(http://127.0.0.1:5000^) to become ready...
set /a WAIT_COUNT=0

:wait_backend
netstat -ano | findstr ":5000 " | findstr "LISTENING" >nul 2>&1
if not errorlevel 1 goto backend_ready
set /a WAIT_COUNT+=1
if %WAIT_COUNT% GEQ 60 (
    echo [WARN] Backend did not open port 5000 within 60s. Check the Backend window for errors.
    goto start_frontend
)
timeout /t 1 /nobreak >nul
goto wait_backend

:backend_ready
echo [OK] Backend is listening on http://127.0.0.1:5000

:: --- 3. Start Frontend (Port 5173) ---
:start_frontend
echo.
netstat -ano | findstr ":5173 " | findstr "LISTENING" >nul 2>&1
if not errorlevel 1 (
    echo [OK] Frontend is already running on port 5173.
    goto open_browser
)

echo [2/3] Starting React + Vite Frontend...
start "Cura Frontend (Vite :5173)" /D "%FRONTEND_DIR%" cmd /k "npm run dev"

echo       Waiting for Frontend ^(http://localhost:5173^) to become ready...
set /a FE_WAIT=0

:wait_frontend
netstat -ano | findstr ":5173 " | findstr "LISTENING" >nul 2>&1
if not errorlevel 1 goto frontend_ready
set /a FE_WAIT+=1
if %FE_WAIT% GEQ 30 (
    echo [WARN] Frontend took longer than expected. Check the Frontend window.
    goto done
)
timeout /t 1 /nobreak >nul
goto wait_frontend

:frontend_ready
echo [OK] Frontend is listening on http://localhost:5173

:: --- 4. Open Browser ---
:open_browser
echo.
echo [3/3] Opening Cura in your default browser...
start "" "http://localhost:5173"

:done
echo.
echo  ============================================================
echo   All services started:
echo     - Backend : http://127.0.0.1:5000
echo     - Frontend: http://localhost:5173
echo   Close the two opened server windows when you are done.
echo  ============================================================
echo.
timeout /t 4 >nul
endlocal
