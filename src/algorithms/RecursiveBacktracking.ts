import { Cell } from '../types';
import { createEmptyGrid, getUnvisitedNeighbors, removeWall, shuffleArray } from '../utils/mazeUtils';

export function generateRecursiveBacktracking(width: number, height: number): Cell[][] {
  console.log('generateRecursiveBacktracking:', width, height);
  const grid = createEmptyGrid(width, height);
  console.log('Empty grid created, size:', grid.length, 'x', grid[0]?.length);
  const stack: Cell[] = [];

  const startCell = grid[0][0];
  startCell.visited = true;
  stack.push(startCell);

  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const neighbors = getUnvisitedNeighbors(grid, current);

    if (neighbors.length > 0) {
      const next = shuffleArray(neighbors)[0];
      removeWall(current, next);
      next.visited = true;
      stack.push(next);
    } else {
      stack.pop();
    }
  }

  return grid;
}
