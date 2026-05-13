import { DifficultySettings } from './index';

export interface Level {
  id: number;
  name: string;
  description: string;
  difficulty: DifficultySettings;
  unlocked: boolean;
  stars: number;
}

export const defaultLevels: Level[] = [
  {
    id: 1,
    name: '绿野仙踪',
    description: '🍀 新手入门关卡，简单的迷宫带你进入奇幻世界',
    difficulty: {
      width: 18,
      height: 18,
      algorithm: 'recursive',
      timeLimited: false,
      timeLimit: 0,
      stepLimited: false,
      stepLimit: 0,
      fogMode: false,
      fogRange: 0,
      hintEnabled: true,
      hintCount: 5,
      obstacleEnabled: true,
      obstacleCount: 5,
      portalEnabled: false,
      portalCount: 0,
      branchFactor: 0.30,
      deadEndFactor: 0.25,
      preset: 'easy',
    },
    unlocked: true,
    stars: 0,
  },
  {
    id: 2,
    name: '月光森林',
    description: '🌙 中等难度迷宫，月光照亮你的前路',
    difficulty: {
      width: 18,
      height: 18,
      algorithm: 'prim',
      timeLimited: false,
      timeLimit: 180,
      stepLimited: false,
      stepLimit: 0,
      fogMode: false,
      fogRange: 0,
      hintEnabled: true,
      hintCount: 3,
      obstacleEnabled: false,
      obstacleCount: 0,
      portalEnabled: false,
      portalCount: 0,
      branchFactor: 0.25,
      preset: 'medium',
    },
    unlocked: true,
    stars: 0,
  },
  {
    id: 3,
    name: '迷雾古堡',
    description: '🏰 迷雾笼罩的古堡，视野受限，步步惊心',
    difficulty: {
      width: 20,
      height: 20,
      algorithm: 'kruskal',
      timeLimited: false,
      timeLimit: 0,
      stepLimited: false,
      stepLimit: 0,
      fogMode: true,
      fogRange: 3,
      hintEnabled: true,
      hintCount: 2,
      obstacleEnabled: false,
      obstacleCount: 0,
      portalEnabled: false,
      portalCount: 0,
      branchFactor: 0.35,
      preset: 'hard',
    },
    unlocked: true,
    stars: 0,
  },
  {
    id: 4,
    name: '荆棘丛林',
    description: '🌿 布满荆棘障碍的丛林，错综复杂的路径等待探索',
    difficulty: {
      width: 24,
      height: 24,
      algorithm: 'eller',
      timeLimited: false,
      timeLimit: 180,
      stepLimited: false,
      stepLimit: 400,
      fogMode: false,
      fogRange: 0,
      hintEnabled: true,
      hintCount: 3,
      obstacleEnabled: true,
      obstacleCount: 15,
      portalEnabled: false,
      portalCount: 0,
      branchFactor: 0.45,
      deadEndFactor: 0.35,
      preset: 'expert',
    },
    unlocked: true,
    stars: 0,
  },
  {
    id: 5,
    name: '时空漩涡',
    description: '🌀 起点在中心，传送门交错的时空迷宫',
    difficulty: {
      width: 16,
      height: 16,
      algorithm: 'eller',
      timeLimited: false,
      timeLimit: 150,
      stepLimited: false,
      stepLimit: 500,
      fogMode: false,
      fogRange: 0,
      hintEnabled: true,
      hintCount: 3,
      obstacleEnabled: true,
      obstacleCount: 8,
      portalEnabled: true,
      portalCount: 4,
      branchFactor: 0.55,
      deadEndFactor: 0.45,
      preset: 'hell',
      startPosition: { x: 7, y: 7 },
      endPosition: { x: 15, y: 0 },
    },
    unlocked: true,
    stars: 0,
  },
  {
    id: 6,
    name: '混沌深渊',
    description: '🌑 从深渊底部出发，穿越无尽黑暗迷宫',
    difficulty: {
      width: 22,
      height: 22,
      algorithm: 'eller',
      timeLimited: false,
      timeLimit: 120,
      stepLimited: false,
      stepLimit: 700,
      fogMode: false,
      fogRange: 0,
      hintEnabled: true,
      hintCount: 3,
      obstacleEnabled: true,
      obstacleCount: 15,
      portalEnabled: true,
      portalCount: 6,
      branchFactor: 0.70,
      deadEndFactor: 0.60,
      preset: 'nightmare',
      startPosition: { x: 10, y: 21 },
      endPosition: { x: 0, y: 0 },
    },
    unlocked: true,
    stars: 0,
  },
];

export function calculateStars(time: number, steps: number, difficulty: DifficultySettings): number {
  const baseTime = Math.max(difficulty.width, difficulty.height) * 20;
  const baseSteps = Math.max(difficulty.width, difficulty.height) * 30;
  
  const timeRatio = time / baseTime;
  const stepsRatio = steps / baseSteps;
  
  const avgRatio = (timeRatio + stepsRatio) / 2;
  
  if (avgRatio <= 0.5) return 3;
  if (avgRatio <= 0.75) return 2;
  if (avgRatio <= 1.2) return 1;
  return 0;
}
