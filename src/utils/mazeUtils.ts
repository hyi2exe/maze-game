import { Cell, Position } from '../types';

export function createEmptyGrid(width: number, height: number): Cell[][] {
  const grid: Cell[][] = [];
  for (let y = 0; y < height; y++) {
    const row: Cell[] = [];
    for (let x = 0; x < width; x++) {
      row.push({
        x,
        y,
        walls: {
          top: true,
          right: true,
          bottom: true,
          left: true,
        },
        visited: false,
        isPath: false,
        isObstacle: false,
        portalId: null,
      });
    }
    grid.push(row);
  }
  return grid;
}

export function getUnvisitedNeighbors(grid: Cell[][], cell: Cell): Cell[] {
  const neighbors: Cell[] = [];
  const { x, y } = cell;
  const height = grid.length;
  const width = grid[0].length;

  if (y > 0 && !grid[y - 1][x].visited) {
    neighbors.push(grid[y - 1][x]);
  }
  if (x < width - 1 && !grid[y][x + 1].visited) {
    neighbors.push(grid[y][x + 1]);
  }
  if (y < height - 1 && !grid[y + 1][x].visited) {
    neighbors.push(grid[y + 1][x]);
  }
  if (x > 0 && !grid[y][x - 1].visited) {
    neighbors.push(grid[y][x - 1]);
  }

  return neighbors;
}

export function getNeighbors(grid: Cell[][], cell: Cell): Cell[] {
  const neighbors: Cell[] = [];
  const { x, y } = cell;
  const height = grid.length;
  const width = grid[0].length;

  if (y > 0) {
    neighbors.push(grid[y - 1][x]);
  }
  if (x < width - 1) {
    neighbors.push(grid[y][x + 1]);
  }
  if (y < height - 1) {
    neighbors.push(grid[y + 1][x]);
  }
  if (x > 0) {
    neighbors.push(grid[y][x - 1]);
  }

  return neighbors;
}

export function canMove(grid: Cell[][], from: Position, direction: 'top' | 'right' | 'bottom' | 'left'): boolean {
  const cell = grid[from.y]?.[from.x];
  if (!cell) return false;

  switch (direction) {
    case 'top':
      return !cell.walls.top;
    case 'right':
      return !cell.walls.right;
    case 'bottom':
      return !cell.walls.bottom;
    case 'left':
      return !cell.walls.left;
    default:
      return false;
  }
}

export function getNextPosition(pos: Position, direction: 'top' | 'right' | 'bottom' | 'left'): Position {
  switch (direction) {
    case 'top':
      return { x: pos.x, y: pos.y - 1 };
    case 'right':
      return { x: pos.x + 1, y: pos.y };
    case 'bottom':
      return { x: pos.x, y: pos.y + 1 };
    case 'left':
      return { x: pos.x - 1, y: pos.y };
    default:
      return pos;
  }
}

export function removeWall(current: Cell, next: Cell): void {
  const xDiff = next.x - current.x;
  const yDiff = next.y - current.y;

  if (xDiff === 1) {
    current.walls.right = false;
    next.walls.left = false;
  } else if (xDiff === -1) {
    current.walls.left = false;
    next.walls.right = false;
  } else if (yDiff === 1) {
    current.walls.bottom = false;
    next.walls.top = false;
  } else if (yDiff === -1) {
    current.walls.top = false;
    next.walls.bottom = false;
  }
}

export function shuffleArray<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function calculateDistance(a: Position, b: Position): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function isValidPosition(grid: Cell[][], pos: Position): boolean {
  return pos.y >= 0 && pos.y < grid.length && pos.x >= 0 && pos.x < grid[0].length;
}
