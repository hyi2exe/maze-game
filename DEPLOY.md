# 📦 迷宫游戏 - 部署指南

## 快速开始

### 方法一：运行检测程序（推荐）

**Windows 用户:**
```cmd
双击运行 scripts\check.bat
```

**macOS/Linux 用户:**
```bash
chmod +x scripts/check.sh
./scripts/check.sh
```

### 方法二：手动安装

```bash
# 1. 检查 Node.js 版本
node --version

# 2. 安装项目依赖
npm install

# 3. 启动开发服务器
npm start
```

---

## 📋 环境检测程序功能

### 检测项目

| 检测项 | 要求 | 说明 |
|--------|------|------|
| 操作系统 | Windows/macOS/Linux | 显示系统信息 |
| Node.js | >= 14.0.0 | 运行时环境 |
| npm | >= 6.0.0 | 包管理器 |
| Git | 可选 | 版本控制 |
| 3000端口 | 可用 | 开发服务器端口 |
| 项目依赖 | 完整 | npm packages |

### 自动修复功能

- ✅ 检测到缺失依赖时自动提示安装
- ✅ 检测到端口占用时提示解决方案
- ✅ 提供可选扩展的安装建议

---

## 🚀 一键部署脚本

### Windows 一键安装

创建 `install.bat` 文件并运行：

```batch
@echo off
chcp 65001 >nul
echo 正在安装迷宫游戏环境...

REM 检查 Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo 正在下载 Node.js...
    powershell -Command "Invoke-WebRequest https://nodejs.org/dist/v18.17.0/node-v18.17.0-x64.msi -OutFile node.msi"
    msiexec /i node.msi /quiet
    del node.msi
)

REM 安装项目依赖
npm install

echo.
echo 安装完成！
echo 运行 "npm start" 启动游戏
pause
```

### macOS/Linux 一键安装

创建 `install.sh` 文件并运行：

```bash
#!/bin/bash

echo "正在安装迷宫游戏环境..."

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "正在安装 Node.js..."
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt-get install -y nodejs
fi

# 安装项目依赖
npm install

echo ""
echo "安装完成！"
echo "运行 'npm start' 启动游戏"
```

---

## 📁 项目结构

```
迷宫游戏/
├── scripts/
│   ├── check.js       # 环境检测主程序
│   ├── check.bat      # Windows 启动脚本
│   └── check.sh       # Unix 启动脚本
├── src/               # 源代码目录
├── public/            # 静态资源
├── package.json       # 项目配置
├── README.md          # 项目说明
└── DEPLOY.md          # 部署指南（本文件）
```

---

## 💡 使用提示

### 开发模式

```bash
npm start    # 启动开发服务器 (http://localhost:3000)
npm test     # 运行测试
npm run lint # 代码检查
```

### 生产构建

```bash
npm run build    # 构建生产版本
serve -s build   # 使用 serve 启动生产服务器
```

### 常见问题

**Q: 端口被占用怎么办？**
- 关闭占用 3000 端口的程序
- 或使用 `PORT=8080 npm start` 指定其他端口

**Q: npm install 失败？**
- 检查网络连接
- 尝试使用镜像源: `npm install --registry=https://registry.npmmirror.com`

**Q: 游戏运行缓慢？**
- 尝试减小迷宫尺寸
- 关闭迷雾模式
- 检查浏览器性能设置

---

## 🛠️ 技术栈

| 技术 | 版本 | 说明 |
|------|------|------|
| React | 18.x | UI框架 |
| TypeScript | 4.x | 类型安全 |
| TailwindCSS | 3.x | 样式框架 |
| Node.js | 14.x+ | 运行时 |

---

## 📧 支持

如有问题，请查看项目文档或提交 Issue。

---

*文档版本: 1.0*
*更新日期: 2026年5月*
