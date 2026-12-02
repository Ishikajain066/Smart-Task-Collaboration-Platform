#!/bin/bash
# TaskFlow Launcher — macOS / Linux
cd "$(dirname "$0")"

echo "================================================"
echo "           TaskFlow - Starting Up"
echo "================================================"
echo

if ! command -v node &> /dev/null; then
    echo "[ERROR] Node.js is not installed or not in PATH."
    echo "Install it from https://nodejs.org and try again."
    exit 1
fi

# Try to start local MongoDB if installed as a service (best-effort, ignores failure)
if command -v brew &> /dev/null; then
    brew services start mongodb-community &> /dev/null && echo "Started local MongoDB via Homebrew."
elif command -v systemctl &> /dev/null; then
    sudo systemctl start mongod &> /dev/null && echo "Started local MongoDB via systemctl."
fi
echo "(If you're using MongoDB Atlas instead, that's fine — just make sure"
echo " backend/.env has the correct MONGO_URI. See README.md.)"
echo

if [ ! -f "backend/.env" ]; then
    echo "Creating backend/.env from .env.example ..."
    cp backend/.env.example backend/.env
fi

if [ ! -d "backend/node_modules" ]; then
    echo "Installing backend dependencies (first run only)..."
    (cd backend && npm install)
fi

if [ ! -d "frontend/node_modules" ]; then
    echo "Installing frontend dependencies (first run only)..."
    (cd frontend && npm install)
fi

echo
echo "Starting backend API on http://localhost:5000 ..."
(cd backend && npm run dev) &
BACKEND_PID=$!

sleep 3

echo "Starting frontend on http://localhost:5173 ..."
(cd frontend && npm run dev) &
FRONTEND_PID=$!

sleep 3

echo
echo "================================================"
echo " TaskFlow is running:"
echo "   Frontend: http://localhost:5173"
echo "   Backend:  http://localhost:5000"
echo "================================================"
echo "Press Ctrl+C to stop both servers."

# Try to open the browser automatically
if command -v open &> /dev/null; then
    open http://localhost:5173
elif command -v xdg-open &> /dev/null; then
    xdg-open http://localhost:5173
fi

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null" EXIT
wait
