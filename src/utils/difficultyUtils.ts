import { DifficultySettings, DifficultyPreset, AlgorithmType } from '../types';

export const difficultyPresets: Record<DifficultyPreset, Partial<DifficultySettings>> = {
  easy: {
    width: 18,
    height: 18,
    algorithm: 'prim',
    timeLimited: false,
    timeLimit: 0,
    stepLimited: false,
    stepLimit: 0,
    fogMode: false,
    fogRange: 0,
    hintEnabled: true,
    hintCount: 5,
    obstacleEnabled: false,
    obstacleCount: 0,
    portalEnabled: false,
    portalCount: 0,
    branchFactor: 0.2,
  },
  medium: {
    width: 22,
    height: 22,
    algorithm: 'kruskal',
    timeLimited: false,
    timeLimit: 0,
    stepLimited: false,
    stepLimit: 0,
    fogMode: false,
    fogRange: 0,
    hintEnabled: true,
    hintCount: 3,
    obstacleEnabled: true,
    obstacleCount: 5,
    portalEnabled: false,
    portalCount: 0,
    branchFactor: 0.35,
  },
  hard: {
    width: 24,
    height: 24,
    algorithm: 'eller',
    timeLimited: false,
    timeLimit: 180,
    stepLimited: false,
    stepLimit: 0,
    fogMode: false,
    fogRange: 0,
    hintEnabled: true,
    hintCount: 2,
    obstacleEnabled: true,
    obstacleCount: 10,
    portalEnabled: false,
    portalCount: 0,
    branchFactor: 0.5,
  },
  expert: {
    width: 26,
    height: 26,
    algorithm: 'eller',
    timeLimited: false,
    timeLimit: 150,
    stepLimited: false,
    stepLimit: 400,
    fogMode: false,
    fogRange: 0,
    hintEnabled: false,
    hintCount: 0,
    obstacleEnabled: true,
    obstacleCount: 15,
    portalEnabled: true,
    portalCount: 3,
    branchFactor: 0.6,
  },
  hell: {
    width: 28,
    height: 28,
    algorithm: 'eller',
    timeLimited: false,
    timeLimit: 120,
    stepLimited: false,
    stepLimit: 500,
    fogMode: true,
    fogRange: 4,
    hintEnabled: false,
    hintCount: 0,
    obstacleEnabled: true,
    obstacleCount: 20,
    portalEnabled: true,
    portalCount: 5,
    branchFactor: 0.7,
  },
  nightmare: {
    width: 32,
    height: 32,
    algorithm: 'eller',
    timeLimited: false,
    timeLimit: 90,
    stepLimited: false,
    stepLimit: 600,
    fogMode: true,
    fogRange: 3,
    hintEnabled: false,
    hintCount: 0,
    obstacleEnabled: true,
    obstacleCount: 28,
    portalEnabled: true,
    portalCount: 8,
    branchFactor: 0.8,
  },
  custom: {},
};

export function calculateDifficultyScore(settings: DifficultySettings): number {
  let score = 0;

  const sizeFactor = (settings.width * settings.height) / 400;
  score += Math.min(sizeFactor * 40, 40);

  const algorithmFactor: Record<AlgorithmType, number> = {
    recursive: 0.2,
    prim: 0.5,
    kruskal: 0.75,
    eller: 1.0,
  };
  score += algorithmFactor[settings.algorithm] * 20;

  if (settings.timeLimited && settings.timeLimit > 0) {
    const timeFactor = Math.max(1 - settings.timeLimit / 180, 0);
    score += timeFactor * 20;
  }

  const constraints = [
    settings.stepLimited && settings.stepLimit > 0,
    settings.fogMode && settings.fogRange > 0,
    !settings.hintEnabled,
    settings.obstacleEnabled,
    settings.portalEnabled,
    settings.branchFactor > 0.1,
  ].filter(Boolean).length;
  score += constraints * 6.67;

  return Math.round(score);
}

export function getDifficultyLevel(score: number): { label: string; color: string } {
  if (score <= 20) {
    return { label: '简单', color: 'green' };
  } else if (score <= 40) {
    return { label: '中等', color: 'yellow' };
  } else if (score <= 60) {
    return { label: '困难', color: 'orange' };
  } else if (score <= 80) {
    return { label: '专家', color: 'red' };
  } else if (score <= 90) {
    return { label: '炼狱', color: 'purple' };
  } else {
    return { label: '噩梦', color: 'pink' };
  }
}

export function applyPreset(preset: DifficultyPreset): DifficultySettings {
  const defaults: DifficultySettings = {
    width: 20,
    height: 20,
    algorithm: 'recursive',
    timeLimited: false,
    timeLimit: 0,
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
    branchFactor: 0,
    preset: 'custom',
  };

  return {
    ...defaults,
    ...difficultyPresets[preset],
    preset,
  };
}
