export interface Position {
  x: number;
  y: number;
}

export interface Portal {
  id: number;
  pairId: number;
  position: Position;
}

export interface Cell {
  x: number;
  y: number;
  walls: {
    top: boolean;
    right: boolean;
    bottom: boolean;
    left: boolean;
  };
  visited: boolean;
  isPath: boolean;
  isObstacle: boolean;
  portalId: number | null;
}

export interface MazeState {
  grid: Cell[][];
  width: number;
  height: number;
  start: Position;
  end: Position;
  player: Position;
  isCompleted: boolean;
  solutionPath: Position[];
  portals: Portal[];
}

export type AlgorithmType = 'recursive' | 'prim' | 'kruskal' | 'eller';

export type DifficultyPreset = 'easy' | 'medium' | 'hard' | 'expert' | 'hell' | 'nightmare' | 'custom';

export interface DifficultySettings {
  width: number;
  height: number;
  algorithm: AlgorithmType;
  timeLimited: boolean;
  timeLimit: number;
  stepLimited: boolean;
  stepLimit: number;
  fogMode: boolean;
  fogRange: number;
  hintEnabled: boolean;
  hintCount: number;
  obstacleEnabled: boolean;
  obstacleCount: number;
  portalEnabled: boolean;
  portalCount: number;
  branchFactor: number;
  deadEndFactor?: number;
  preset: DifficultyPreset;
  startPosition?: Position;
  endPosition?: Position;
}

export interface GameState {
  maze: MazeState | null;
  difficulty: DifficultySettings;
  isPlaying: boolean;
  isPaused: boolean;
  elapsedTime: number;
  steps: number;
  hintsUsed: number;
  bestRecords: Record<DifficultyPreset, { time: number; steps: number }>;
}
