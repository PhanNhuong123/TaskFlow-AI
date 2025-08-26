@echo off
echo 🚀 Starting AlPHA Development Environment...
echo.

echo 📡 Starting Backend Server...
cd server
start "Backend Server" cmd /k "npm run dev"

echo.
echo ⏳ Waiting for backend to start...
timeout /t 5 /nobreak >nul

echo 🌐 Starting Frontend Client...
cd ..\client
start "Frontend Client" cmd /k "npm start"

echo.
echo ✅ Development environment started!
echo 📱 Frontend: http://localhost:3000
echo 🔧 Backend: http://localhost:3001
echo.
echo Press any key to open both in browser...
pause >nul

start http://localhost:3000
start http://localhost:3001

echo.
echo 🎉 Both applications are now running!
echo Close the command windows to stop the servers.
pause
