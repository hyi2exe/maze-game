@echo off
chcp 65001 >nul
title 迷宫游戏 - 一键安装

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                  迷宫游戏一键安装程序                         ║
echo ║              Maze Game One-Click Installer                   ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

set "NODE_VERSION=18.17.0"
set "NODE_URL=https://nodejs.org/dist/v%NODE_VERSION%/node-v%NODE_VERSION%-x64.msi"

REM 检查管理员权限
>nul 2>&1 "%SYSTEMROOT%\system32\cacls.exe" "%SYSTEMROOT%\system32\config\system"
if '%errorlevel%' NEQ '0' (
    echo ⚠️  检测到非管理员权限，部分操作可能受限
    echo.
)

REM 检查 Node.js 是否已安装
echo 📦 正在检测 Node.js 环境...
node --version >nul 2>&1
if %errorlevel% equ 0 (
    for /f "tokens=2" %%i in ('node --version') do set NODE_VER=%%i
    echo ✅ Node.js 已安装: v%NODE_VER%
    goto :install_deps
)

echo ❌ Node.js 未安装，正在下载...
powershell -Command "Write-Progress -Activity '下载 Node.js' -Status '正在下载...'"
powershell -Command "(New-Object Net.WebClient).DownloadFile('%NODE_URL%', 'node_installer.msi')"

if not exist "node_installer.msi" (
    echo ❌ 下载失败，请手动安装 Node.js
    echo     下载地址: %NODE_URL%
    pause
    exit /b 1
)

echo 📥 正在安装 Node.js...
msiexec /i node_installer.msi /quiet /norestart

if %errorlevel% equ 0 (
    echo ✅ Node.js 安装成功
    del node_installer.msi
) else (
    echo ❌ Node.js 安装失败
    pause
    exit /b 1
)

:install_deps
echo.
echo 📦 正在安装项目依赖...
npm install

if %errorlevel% equ 0 (
    echo ✅ 依赖安装成功
) else (
    echo ❌ 依赖安装失败
    echo     请检查网络连接或尝试使用镜像源
    pause
    exit /b 1
)

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                      安装完成！                              ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.
echo 🎮 启动命令:
echo    npm start    - 启动开发服务器
echo    npm build    - 构建生产版本
echo.
echo 📖 访问地址: http://localhost:3000
echo.

pause