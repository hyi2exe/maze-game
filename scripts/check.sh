#!/bin/bash

echo ""
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║                    迷宫游戏环境检测程序                       ║"
echo "║              Maze Game Environment Checker                   ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""

DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
node "$DIR/check.js"