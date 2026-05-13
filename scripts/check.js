#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  bold: '\x1b[1m',
};

function printStatus(status, message) {
  const statusIcon = status === 'pass' ? '✅' : status === 'warn' ? '⚠️' : '❌';
  const statusColor = status === 'pass' ? colors.green : status === 'warn' ? colors.yellow : colors.red;
  console.log(`${statusColor}${statusIcon} ${message}${colors.reset}`);
}

function printTitle(title) {
  console.log(`\n${colors.bold}${colors.blue}=== ${title} ===${colors.reset}`);
}

function checkOS() {
  printTitle('系统环境检测');
  
  const os = require('os');
  const platform = os.platform();
  const arch = os.arch();
  const release = os.release();
  
  let osName = '';
  if (platform === 'win32') {
    osName = 'Windows';
  } else if (platform === 'darwin') {
    osName = 'macOS';
  } else if (platform === 'linux') {
    osName = 'Linux';
  } else {
    osName = platform;
  }
  
  console.log(`  操作系统: ${osName} (${arch})`);
  console.log(`  内核版本: ${release}`);
  console.log(`  CPU核心: ${os.cpus().length}`);
  console.log(`  内存容量: ${(os.totalmem() / 1024 / 1024 / 1024).toFixed(2)} GB`);
  
  printStatus('pass', `操作系统检测完成: ${osName}`);
}

function checkNodeJS() {
  printTitle('Node.js 环境检测');
  
  try {
    const version = execSync('node --version').toString().trim();
    const versionNumber = parseFloat(version.replace('v', ''));
    
    console.log(`  当前版本: ${version}`);
    
    if (versionNumber >= 14.0) {
      printStatus('pass', `Node.js 版本符合要求 (>= 14.0.0)`);
      return true;
    } else {
      printStatus('warn', `Node.js 版本过低，建议升级到 14.0.0 以上`);
      return false;
    }
  } catch (error) {
    printStatus('fail', 'Node.js 未安装');
    console.log('  请访问 https://nodejs.org/ 下载安装');
    return false;
  }
}

function checkNPM() {
  printTitle('npm 环境检测');
  
  try {
    const version = execSync('npm --version').toString().trim();
    const versionNumber = parseFloat(version);
    
    console.log(`  当前版本: ${version}`);
    
    if (versionNumber >= 6.0) {
      printStatus('pass', `npm 版本符合要求 (>= 6.0.0)`);
      return true;
    } else {
      printStatus('warn', `npm 版本过低，建议升级`);
      return false;
    }
  } catch (error) {
    printStatus('fail', 'npm 未安装');
    return false;
  }
}

function checkGit() {
  printTitle('Git 环境检测');
  
  try {
    const version = execSync('git --version').toString().trim();
    console.log(`  当前版本: ${version}`);
    printStatus('pass', 'Git 已安装');
    return true;
  } catch (error) {
    printStatus('warn', 'Git 未安装');
    console.log('  建议安装 Git: https://git-scm.com/');
    return false;
  }
}

function checkPort(port) {
  printTitle(`端口 ${port} 占用检测`);
  
  const net = require('net');
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', () => {
      printStatus('fail', `端口 ${port} 已被占用`);
      console.log('  请关闭占用该端口的程序或修改端口配置');
      resolve(false);
    });
    server.once('listening', () => {
      server.close();
      printStatus('pass', `端口 ${port} 可用`);
      resolve(true);
    });
    server.listen(port);
  });
}

function checkDependencies() {
  printTitle('项目依赖检测');
  
  const packagePath = path.join(__dirname, '..', 'package.json');
  
  if (!fs.existsSync(packagePath)) {
    printStatus('fail', 'package.json 不存在');
    return false;
  }
  
  const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf-8'));
  const dependencies = packageJson.dependencies || {};
  const devDependencies = packageJson.devDependencies || {};
  
  console.log(`  生产依赖: ${Object.keys(dependencies).length} 个`);
  console.log(`  开发依赖: ${Object.keys(devDependencies).length} 个`);
  
  const nodeModulesPath = path.join(__dirname, '..', 'node_modules');
  if (fs.existsSync(nodeModulesPath)) {
    const installedPackages = fs.readdirSync(nodeModulesPath).filter(f => !f.startsWith('.'));
    console.log(`  已安装依赖: ${installedPackages.length} 个`);
    
    if (installedPackages.length >= Object.keys(dependencies).length) {
      printStatus('pass', '依赖已安装完成');
      return true;
    } else {
      printStatus('warn', '部分依赖可能未安装完整');
      return false;
    }
  } else {
    printStatus('fail', 'node_modules 目录不存在');
    return false;
  }
}

function installDependencies() {
  printTitle('安装项目依赖');
  
  try {
    console.log('  正在执行 npm install...');
    execSync('npm install', { stdio: 'inherit', cwd: path.join(__dirname, '..') });
    printStatus('pass', '依赖安装完成');
    return true;
  } catch (error) {
    printStatus('fail', '依赖安装失败');
    console.log(`  错误信息: ${error.message}`);
    return false;
  }
}

function installOptionalDependencies() {
  printTitle('安装可选扩展');
  
  const optionalPackages = [
    { name: 'serve', desc: '静态文件服务器', use: '用于生产环境部署' },
  ];
  
  optionalPackages.forEach(pkg => {
    try {
      execSync(`npm list ${pkg.name}`, { stdio: 'ignore' });
      printStatus('pass', `${pkg.name} 已安装 (${pkg.desc})`);
    } catch {
      console.log(`  ${pkg.name}: ${pkg.use}`);
      const readline = require('readline');
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
      });
      
      rl.question(`  是否安装 ${pkg.name}? (y/n): `, (answer) => {
        if (answer.toLowerCase() === 'y') {
          try {
            execSync(`npm install -g ${pkg.name}`, { stdio: 'inherit' });
            printStatus('pass', `${pkg.name} 安装完成`);
          } catch (error) {
            printStatus('fail', `${pkg.name} 安装失败`);
          }
        }
        rl.close();
      });
    }
  });
}

async function run() {
  console.log(`${colors.bold}${colors.blue}
╔══════════════════════════════════════════════════════════════╗
║                    迷宫游戏环境检测程序                       ║
║              Maze Game Environment Checker                   ║
╚══════════════════════════════════════════════════════════════╝
${colors.reset}`);

  checkOS();
  
  const nodeOk = checkNodeJS();
  const npmOk = checkNPM();
  checkGit();
  
  await checkPort(3000);
  
  const depsOk = checkDependencies();
  
  if (!depsOk) {
    const readline = require('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    
    rl.question('\n是否自动安装项目依赖? (y/n): ', (answer) => {
      if (answer.toLowerCase() === 'y') {
        installDependencies();
        installOptionalDependencies();
      }
      rl.close();
      printSummary(nodeOk, npmOk);
    });
  } else {
    installOptionalDependencies();
    printSummary(nodeOk, npmOk);
  }
}

function printSummary(nodeOk, npmOk) {
  console.log(`\n${colors.bold}${colors.blue}=== 检测总结 ===${colors.reset}`);
  
  const allOk = nodeOk && npmOk;
  
  if (allOk) {
    console.log(`${colors.green}✅ 环境检测通过！`);
    console.log(`${colors.green}📖 运行命令:`);
    console.log(`${colors.green}   npm start    - 启动开发服务器`);
    console.log(`${colors.green}   npm build    - 构建生产版本`);
    console.log(`${colors.green}   npm test     - 运行测试`);
  } else {
    console.log(`${colors.yellow}⚠️  部分检测项未通过，请根据提示进行修复`);
  }
}

run();
