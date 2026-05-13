@echo off
chcp 65001 >nul
echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                    迷宫游戏环境检测程序                       ║
echo ║              Maze Game Environment Checker                   ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

node "%~dp0\check.js"

pause