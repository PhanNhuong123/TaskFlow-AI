@echo off
echo 🚀 Starting AlPHA Development Environment...
echo.

echo 📡 Starting Backend Server...
start "Backend Server" cmd /k "cd server && npm run dev"

echo.
echo ⏳ Waiting for backend to start...
timeout /t 3 /nobreak >nul

echo 🌐 Starting Frontend Client...
start "Frontend Client" cmd /k "cd client && npm start"

echo.
echo ✅ Development environment started!
echo 📱 Frontend: http://localhost:3000
echo 🔧 Backend: http://localhost:3001
echo.
echo 🎉 Both applications are now running!
echo Close the command windows to stop the servers.
pause
