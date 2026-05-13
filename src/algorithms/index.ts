import { AlgorithmType, Cell } from '../types';
import { generateRecursiveBacktracking } from './RecursiveBacktracking';
import { generatePrim } from './Prim';
import { generateKruskal } from './Kruskal';
import { generateEller } from './Eller';
import { solveMazeBFS, solveMazeDFS, verifyMaze } from './Pathfinding';

export interface MazeAlgorithm {
  name: string;
  description: string;
  generate: (width: number, height: number) => Cell[][];
}

export const algorithms: Record<AlgorithmType, MazeAlgorithm> = {
  recursive: {
    name: '递归回溯',
    description: '经典算法，生成自然风格的长通道迷宫',
    generate: generateRecursiveBacktracking,
  },
  prim: {
    name: 'Prim',
    description: '随机生成，分支较多，趣味性强',
    generate: generatePrim,
  },
  kruskal: {
    name: 'Kruskal',
    description: '基于最小生成树，路径分布均匀',
    generate: generateKruskal,
  },
  eller: {
    name: 'Eller',
    description: '内存高效，适合大型迷宫',
    generate: generateEller,
  },
};

export function generateMaze(width: number, height: number, algorithm: AlgorithmType): Cell[][] {
  let grid: Cell[][];
  let attempts = 0;
  const maxAttempts = 10;
  
  console.log('generateMaze called with:', { width, height, algorithm });
  
  if (typeof width !== 'number' || typeof height !== 'number' || width <= 0 || height <= 0) {
    console.error('Invalid dimensions:', { width, height }, 'Using defaults');
    width = 20;
    height = 20;
  }
  
  const algoKey = algorithm as AlgorithmType;
  if (!algoKey || !algorithms[algoKey]) {
    console.error('Invalid algorithm:', algorithm, 'Using default: recursive');
    grid = algorithms.recursive.generate(width, height);
  } else {
    do {
      grid = algorithms[algoKey].generate(width, height);
      console.log('Generated grid size:', grid.length, 'x', grid[0]?.length);
      attempts++;
      if (attempts >= maxAttempts) {
        console.warn('Max attempts reached, using current grid');
        break;
      }
    } while (!verifyMaze(grid, { x: 0, y: 0 }, { x: width - 1, y: height - 1 }));
  }
  
  return grid;
}

export { solveMazeBFS, solveMazeDFS, verifyMaze };
