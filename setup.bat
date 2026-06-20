@echo off
chcp 65001 >nul
title 财经内容引擎 — 环境安装

echo.
echo   ╔══════════════════════════════════╗
echo   ║   财经内容引擎 — 环境安装向导    ║
echo   ╚══════════════════════════════════╝
echo.
echo   本脚本将自动检测并安装所需环境。
echo.

:: ── 检测 Node.js ──
echo   [检测] Node.js...
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo   [未安装] Node.js 未找到
    echo   → 请前往 https://nodejs.org 下载安装（推荐 LTS 版本）
    echo   → 安装完成后重新运行本脚本
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node -v') do echo   [✓] Node.js %%i

:: ── 检测 Python ──
echo   [检测] Python...
where python >nul 2>&1
if %errorlevel% neq 0 (
    echo   [未安装] Python 未找到
    echo   → 请前往 https://www.python.org/downloads 下载安装
    echo   → 安装时请勾选 "Add Python to PATH"
    echo   → 安装完成后重新运行本脚本
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('python --version') do echo   [✓] Python %%i

:: ── 检测 npm ──
echo   [检测] npm...
where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo   [错误] npm 未找到（通常随 Node.js 一起安装）
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('npm -v') do echo   [✓] npm %%i

:: ── 检测 pip ──
echo   [检测] pip...
where pip >nul 2>&1
if %errorlevel% neq 0 (
    echo   [错误] pip 未找到（通常随 Python 一起安装）
    pause
    exit /b 1
)
echo   [✓] pip 可用

echo.
echo   ──────────────────────────────────
echo   环境检测完成，开始安装依赖...
echo   ──────────────────────────────────
echo.

:: ── 安装后端依赖 ──
echo   [1/2] 安装 Python 后端依赖...
cd /d "%~dp0backend"
pip install -r requirements.txt -q
if %errorlevel% neq 0 (
    echo   [警告] 后端依赖安装可能有问题，请手动检查
) else (
    echo   [✓] 后端依赖安装完成
)

:: ── 安装前端依赖 ──
echo   [2/2] 安装 Node.js 前端依赖...
cd /d "%~dp0frontend"
call npm install
if %errorlevel% neq 0 (
    echo   [警告] 前端依赖安装可能有问题，请手动检查
) else (
    echo   [✓] 前端依赖安装完成
)

:: ── 检查配置文件 ──
echo.
cd /d "%~dp0"
if not exist "config.yaml" (
    echo   [!] 未找到 config.yaml
    echo   → 请编辑 config.yaml 填入你的 API Key 和品牌信息
    echo   → 至少需要填写 deepseek_api_key
) else (
    echo   [✓] config.yaml 已存在
    echo   → 请确认已填入你的 API Key
)

echo.
echo   ╔══════════════════════════════════╗
echo   ║   ✅ 安装完成！                  ║
echo   ║                                  ║
echo   ║   下一步：                        ║
echo   ║   1. 编辑 config.yaml（填API Key）║
echo   ║   2. 双击 start.bat 启动          ║
echo   ╚══════════════════════════════════╝
echo.
pause
