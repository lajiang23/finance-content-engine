@echo off
chcp 65001 >nul
title 财经内容引擎

echo.
echo   ╔══════════════════════════════════╗
echo   ║     🔥 财经内容引擎  v0.1.0      ║
echo   ║   Finance Content Engine        ║
echo   ╚══════════════════════════════════╝
echo.
echo   正在启动...

:: 检查 config.yaml
if not exist "config.yaml" (
    echo   [错误] 未找到 config.yaml，请先复制并编辑配置文件
    pause
    exit /b 1
)

:: 启动后端
echo   [1/2] 启动后端服务 (localhost:8000)...
start "财经引擎-后端" cmd /c "cd /d %~dp0backend && python run.py"

:: 等待后端启动
echo   等待后端启动中...
timeout /t 3 /nobreak >nul

:: 启动前端
echo   [2/2] 启动前端界面 (localhost:3000)...
start "财经引擎-前端" cmd /c "cd /d %~dp0frontend && npm run dev"

:: 等待前端启动后打开浏览器
echo   等待前端启动中...
timeout /t 5 /nobreak >nul
start http://localhost:3000

echo.
echo   ✅ 启动完成！
echo   📱 前端：http://localhost:3000
echo   🔧 后端：http://localhost:8000
echo   📖 API 文档：http://localhost:8000/docs
echo.
echo   关闭此窗口不会停止服务。要停止请在任务栏关闭对应窗口。
echo.
pause
