@echo off
cd /d D:\AI个人成长系统
call npm run build >nul 2>&1
call npx pm2 start ecosystem.config.js
echo ================================
echo  AI Growth OS is running!
echo  Local: http://localhost:3000
echo  Network: http://YOUR_IP:3000
echo ================================
echo  To stop: npx pm2 stop growth-os
echo  To view logs: npx pm2 logs growth-os
pause
