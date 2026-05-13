#!/bin/bash

echo "========================================"
echo "  🎮 迷宫游戏 - 快速启动"
echo "========================================"
echo ""

if [ ! -d "build" ]; then
    echo "[错误] build 文件夹不存在！"
    echo "请先运行: npm install && npm run build"
    exit 1
fi

echo "[1/2] 检查 Node.js..."
if ! command -v node &> /dev/null; then
    echo "[错误] 未找到 Node.js"
    echo "请从 https://nodejs.org 下载安装"
    exit 1
fi

echo "[2/2] 启动静态服务器..."
echo ""
echo "========================================"
echo "  ✅ 游戏即将启动！"
echo "  🌐 请在浏览器打开: http://localhost:3000"
echo "  🛑 按 Ctrl+C 停止服务器"
echo "========================================"
echo ""

cd build
npx serve -l 3000
