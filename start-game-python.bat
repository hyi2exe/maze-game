@echo off
echo ========================================
echo   🎮 迷宫游戏 - Python 版本
echo ========================================
echo.

if not exist "build" (
    echo [错误] build 文件夹不存在！
    echo 请先运行: npm install && npm run build
    pause
    exit /b 1
)

echo [1/2] 检查 Python...
where python >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [错误] 未找到 Python
    echo 请从 https://python.org 下载安装
    pause
    exit /b 1
)

echo [2/2] 启动静态服务器...
echo.
echo ========================================
echo   ✅ 游戏即将启动！
echo   🌐 请在浏览器打开: http://localhost:8000
echo   🛑 按 Ctrl+C 停止服务器
echo ========================================
echo.

cd build
python -m http.server 8000
