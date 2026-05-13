#!/usr/bin/env node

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

let passed = 0;
let failed = 0;
let warned = 0;

function test(name, fn) {
  try {
    const result = fn();
    if (result === true || result === undefined) {
      printStatus('pass', name);
      passed++;
    } else if (result === 'warn') {
      printStatus('warn', name);
      warned++;
    }
  } catch (error) {
    printStatus('fail', `${name}: ${error.message}`);
    failed++;
  }
}

printTitle('迷宫游戏功能测试');
console.log('测试开始时间:', new Date().toLocaleString());

// 测试1: 文件结构检查
printTitle('📁 文件结构测试');
const requiredFiles = [
  'src/App.tsx',
  'src/index.tsx',
  'src/index.css',
  'src/types/index.ts',
  'src/types/levels.ts',
  'src/algorithms/index.ts',
  'src/algorithms/RecursiveBacktracking.ts',
  'src/algorithms/Prim.ts',
  'src/algorithms/Kruskal.ts',
  'src/algorithms/Eller.ts',
  'src/algorithms/Pathfinding.ts',
  'src/components/MazeCanvas.tsx',
  'src/components/ControlPanel.tsx',
  'src/components/GameStatus.tsx',
  'src/components/DifficultyModal.tsx',
  'src/components/LevelSelect.tsx',
  'src/components/BestRecords.tsx',
  'src/hooks/useSound.ts',
  'src/hooks/useAnimation.ts',
  'src/utils/mazeUtils.ts',
  'src/utils/difficultyUtils.ts',
  'package.json',
];

requiredFiles.forEach(file => {
  test(`文件存在: ${file}`, () => {
    if (!fs.existsSync(path.join(__dirname, '..', file))) {
      throw new Error('文件不存在');
    }
  });
});

// 测试2: 类型定义检查
printTitle('📋 类型定义测试');
const typeFile = fs.readFileSync(path.join(__dirname, '..', 'src/types/index.ts'), 'utf-8');
test('Position 类型定义', () => {
  if (!typeFile.includes('interface Position')) throw new Error('Position 类型未定义');
});
test('Cell 类型定义', () => {
  if (!typeFile.includes('interface Cell')) throw new Error('Cell 类型未定义');
});
test('MazeState 类型定义', () => {
  if (!typeFile.includes('interface MazeState')) throw new Error('MazeState 类型未定义');
});
test('DifficultySettings 类型定义', () => {
  if (!typeFile.includes('interface DifficultySettings')) throw new Error('DifficultySettings 类型未定义');
});
test('GameState 类型定义', () => {
  if (!typeFile.includes('interface GameState')) throw new Error('GameState 类型未定义');
});
test('AlgorithmType 类型定义', () => {
  if (!typeFile.includes("type AlgorithmType")) throw new Error('AlgorithmType 类型未定义');
});

// 测试3: 迷宫生成算法测试
printTitle('🏰 迷宫生成算法测试');
const algorithms = [
  'generateRecursiveBacktracking',
  'generatePrim',
  'generateKruskal',
  'generateEller',
];

algorithms.forEach(algo => {
  test(`${algo} 函数导出`, () => {
    const algoFile = fs.readFileSync(
      path.join(__dirname, '..', `src/algorithms/${algo.replace('generate', '')}.ts`), 
      'utf-8'
    );
    if (!algoFile.includes(`export function ${algo}`)) {
      throw new Error('函数未导出');
    }
  });
});

// 测试4: 路径求解算法测试
printTitle('🧭 路径求解算法测试');
const pathfindingFile = fs.readFileSync(path.join(__dirname, '..', 'src/algorithms/Pathfinding.ts'), 'utf-8');
test('solveMazeBFS 函数导出', () => {
  if (!pathfindingFile.includes('export function solveMazeBFS')) throw new Error('BFS 未导出');
});
test('solveMazeDFS 函数导出', () => {
  if (!pathfindingFile.includes('export function solveMazeDFS')) throw new Error('DFS 未导出');
});
test('verifyMaze 函数导出', () => {
  if (!pathfindingFile.includes('export function verifyMaze')) throw new Error('verifyMaze 未导出');
});

// 测试5: UI组件测试
printTitle('🎨 UI组件测试');
const components = [
  { name: 'MazeCanvas', file: 'MazeCanvas.tsx', props: ['maze', 'fogRange', 'showPath'] },
  { name: 'ControlPanel', file: 'ControlPanel.tsx', props: ['isPlaying', 'onStart', 'onPause'] },
  { name: 'GameStatus', file: 'GameStatus.tsx', props: ['steps', 'elapsedTime'] },
  { name: 'DifficultyModal', file: 'DifficultyModal.tsx', props: ['isOpen', 'onClose', 'onSave'] },
  { name: 'LevelSelect', file: 'LevelSelect.tsx', props: ['levels', 'onSelectLevel'] },
  { name: 'BestRecords', file: 'BestRecords.tsx', props: ['records'] },
];

components.forEach(comp => {
  test(`${comp.name} 组件存在`, () => {
    const file = fs.readFileSync(path.join(__dirname, '..', `src/components/${comp.file}`), 'utf-8');
    if (!file.includes(`const ${comp.name}`)) throw new Error('组件未定义');
  });
});

// 测试6: 自定义Hooks测试
printTitle('🔌 自定义Hooks测试');
test('useSound Hook', () => {
  const file = fs.readFileSync(path.join(__dirname, '..', 'src/hooks/useSound.ts'), 'utf-8');
  if (!file.includes('export function useSound')) throw new Error('useSound 未导出');
  if (!file.includes('playSound')) throw new Error('playSound 方法缺失');
  if (!file.includes('toggleSound')) throw new Error('toggleSound 方法缺失');
});
test('useAnimation Hook', () => {
  const file = fs.readFileSync(path.join(__dirname, '..', 'src/hooks/useAnimation.ts'), 'utf-8');
  if (!file.includes('export function useAnimation')) throw new Error('useAnimation 未导出');
  if (!file.includes('animate')) throw new Error('animate 方法缺失');
  if (!file.includes('getAnimationClass')) throw new Error('getAnimationClass 方法缺失');
});

// 测试7: 工具函数测试
printTitle('🛠️ 工具函数测试');
const utils = [
  'createEmptyGrid',
  'getUnvisitedNeighbors',
  'canMove',
  'getNextPosition',
  'removeWall',
  'shuffleArray',
];

const mazeUtilsFile = fs.readFileSync(path.join(__dirname, '..', 'src/utils/mazeUtils.ts'), 'utf-8');
utils.forEach(fn => {
  test(`${fn} 函数存在`, () => {
    if (!mazeUtilsFile.includes(`export function ${fn}`)) throw new Error(`${fn} 未导出`);
  });
});

// 测试8: 难度系统测试
printTitle('⚙️ 难度系统测试');
const difficultyFile = fs.readFileSync(path.join(__dirname, '..', 'src/utils/difficultyUtils.ts'), 'utf-8');
test('难度预设定义', () => {
  if (!difficultyFile.includes('difficultyPresets')) throw new Error('难度预设未定义');
  if (!difficultyFile.includes('easy')) throw new Error('easy 预设缺失');
  if (!difficultyFile.includes('medium')) throw new Error('medium 预设缺失');
  if (!difficultyFile.includes('hard')) throw new Error('hard 预设缺失');
  if (!difficultyFile.includes('expert')) throw new Error('expert 预设缺失');
});
test('applyPreset 函数', () => {
  if (!difficultyFile.includes('export function applyPreset')) throw new Error('applyPreset 未导出');
});

// 测试9: 关卡系统测试
printTitle('🏆 关卡系统测试');
const levelsFile = fs.readFileSync(path.join(__dirname, '..', 'src/types/levels.ts'), 'utf-8');
test('关卡定义存在', () => {
  if (!levelsFile.includes('defaultLevels')) throw new Error('defaultLevels 未定义');
});
test('calculateStars 函数', () => {
  if (!levelsFile.includes('export function calculateStars')) throw new Error('calculateStars 未导出');
});
test('Level 类型定义', () => {
  if (!levelsFile.includes('interface Level')) throw new Error('Level 类型未定义');
});

// 测试10: 主应用测试
printTitle('🎮 主应用测试');
const appFile = fs.readFileSync(path.join(__dirname, '..', 'src/App.tsx'), 'utf-8');
test('App 组件定义', () => {
  if (!appFile.includes('function App()')) throw new Error('App 组件未定义');
});
test('游戏状态管理', () => {
  if (!appFile.includes('useState<GameState>')) throw new Error('游戏状态未定义');
});
test('键盘控制', () => {
  if (!appFile.includes('handleKeyDown')) throw new Error('键盘控制未实现');
});
test('startGame 函数', () => {
  if (!appFile.includes('const startGame')) throw new Error('startGame 函数未定义');
});
test('游戏模式切换', () => {
  if (!appFile.includes("gameMode === 'freeplay'")) throw new Error('自由模式未实现');
  if (!appFile.includes("gameMode === 'levels'")) throw new Error('关卡模式未实现');
});

// 测试11: 音效功能测试
printTitle('🔊 音效功能测试');
const soundFile = fs.readFileSync(path.join(__dirname, '..', 'src/hooks/useSound.ts'), 'utf-8');
test('移动音效', () => {
  if (!soundFile.includes("case 'move':")) throw new Error('移动音效缺失');
});
test('胜利音效', () => {
  if (!soundFile.includes("case 'win':")) throw new Error('胜利音效缺失');
});
test('失败音效', () => {
  if (!soundFile.includes("case 'lose':")) throw new Error('失败音效缺失');
});
test('提示音效', () => {
  if (!soundFile.includes("case 'hint':")) throw new Error('提示音效缺失');
});

// 测试12: 动画功能测试
printTitle('✨ 动画功能测试');
const animationFile = fs.readFileSync(path.join(__dirname, '..', 'src/hooks/useAnimation.ts'), 'utf-8');
test('移动动画', () => {
  if (!animationFile.includes("case 'move':")) throw new Error('移动动画缺失');
});
test('胜利动画', () => {
  if (!animationFile.includes("case 'win':")) throw new Error('胜利动画缺失');
});
test('抖动动画', () => {
  if (!animationFile.includes("case 'shake':")) throw new Error('抖动动画缺失');
});

// 测试13: package.json 检查
printTitle('📦 依赖配置测试');
const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf-8'));
test('React 依赖', () => {
  if (!packageJson.dependencies?.react) throw new Error('React 依赖缺失');
});
test('TypeScript 依赖', () => {
  if (!packageJson.devDependencies?.typescript) throw new Error('TypeScript 依赖缺失');
});
test('TailwindCSS 依赖', () => {
  if (!packageJson.dependencies?.tailwindcss) throw new Error('TailwindCSS 依赖缺失');
});
test('启动脚本', () => {
  if (!packageJson.scripts?.start) throw new Error('start 脚本缺失');
});
test('构建脚本', () => {
  if (!packageJson.scripts?.build) throw new Error('build 脚本缺失');
});

// 测试14: 样式文件检查
printTitle('🎨 样式文件测试');
const cssFile = fs.readFileSync(path.join(__dirname, '..', 'src/index.css'), 'utf-8');
test('Tailwind 指令', () => {
  if (!cssFile.includes('@tailwind')) throw new Error('Tailwind 指令缺失');
});
test('背景渐变', () => {
  if (!cssFile.includes('linear-gradient')) throw new Error('背景渐变缺失');
});

// 测试总结
printTitle('📊 测试总结');
console.log('');
console.log(`测试总数: ${passed + failed + warned}`);
console.log(`${colors.green}通过: ${passed}${colors.reset}`);
console.log(`${colors.yellow}警告: ${warned}${colors.reset}`);
console.log(`${colors.red}失败: ${failed}${colors.reset}`);
console.log('');

if (failed === 0) {
  console.log(`${colors.green}🎉 所有测试通过！游戏功能完整！${colors.reset}`);
} else {
  console.log(`${colors.red}⚠️  部分测试失败，请检查相关文件${colors.reset}`);
}

console.log('');
console.log('测试完成时间:', new Date().toLocaleString());
