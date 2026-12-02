@echo off
title TaskFlow Launcher
color 0B
echo ================================================
echo            TaskFlow - Starting Up
echo ================================================
echo.

REM --- Move to the folder this script lives in ---
cd /d "%~dp0"

REM --- Check Node.js is installed ---
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Please install Node.js from https://nodejs.org and try again.
    pause
    exit /b 1
)

REM --- Try to start a local MongoDB Windows service if one exists ---
echo Checking for a local MongoDB service...
net start MongoDB >nul 2>nul
if %errorlevel% equ 0 (
    echo   MongoDB service started.
) else (
    echo   No local MongoDB service found or already running.
    echo   Make sure backend\.env points MONGO_URI at either:
    echo     - a running local MongoDB, or
    echo     - your MongoDB Atlas connection string
    echo   (see README.md if you haven't set this up yet)
)
echo.

REM --- Set up backend .env from example if missing ---
if not exist "backend\.env" (
    echo Creating backend\.env from .env.example ...
    copy "backend\.env.example" "backend\.env" >nul
)

REM --- Install backend dependencies if needed ---
if not exist "backend\node_modules" (
    echo Installing backend dependencies (first run only)...
    cd backend
    call npm install
    cd ..
)

REM --- Install frontend dependencies if needed ---
if not exist "frontend\node_modules" (
    echo Installing frontend dependencies (first run only)...
    cd frontend
    call npm install
    cd ..
)

echo.
echo Starting backend API on http://localhost:5000 ...
start "TaskFlow Backend" cmd /k "cd backend && npm run dev"

timeout /t 3 /nobreak >nul

echo Starting frontend on http://localhost:5173 ...
start "TaskFlow Frontend" cmd /k "cd frontend && npm run dev"

timeout /t 4 /nobreak >nul

echo.
echo ================================================
echo  TaskFlow is starting in two new windows.
echo  Opening your browser at http://localhost:5173
echo ================================================
start http://localhost:5173

echo.
echo You can close THIS window. Keep the two new
echo "TaskFlow Backend" / "TaskFlow Frontend" windows
echo open while you use the app.
echo.
pause
