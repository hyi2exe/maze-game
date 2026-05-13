import { Cell, Position } from '../types';

export function solveMazeBFS(grid: Cell[][], start: Position, end: Position): Position[] {
  const height = grid.length;
  const width = grid[0].length;
  
  const visited: boolean[][] = Array(height).fill(null).map(() => Array(width).fill(false));
  const parent: Map<string, Position> = new Map();
  const queue: Position[] = [start];
  
  visited[start.y][start.x] = true;
  
  const directions = [
    { dx: 0, dy: -1 },
    { dx: 1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: -1, dy: 0 },
  ];
  
  while (queue.length > 0) {
    const current = queue.shift()!;
    
    if (current.x === end.x && current.y === end.y) {
      return reconstructPath(parent, start, end);
    }
    
    for (const { dx, dy } of directions) {
      const nextX = current.x + dx;
      const nextY = current.y + dy;
      
      if (nextX >= 0 && nextX < width && nextY >= 0 && nextY < height) {
        if (!visited[nextY][nextX]) {
          const currentCell = grid[current.y][current.x];
          const canMove = (dx === 1 && !currentCell.walls.right) ||
                          (dx === -1 && !currentCell.walls.left) ||
                          (dy === 1 && !currentCell.walls.bottom) ||
                          (dy === -1 && !currentCell.walls.top);
          
          if (canMove) {
            visited[nextY][nextX] = true;
            parent.set(`${nextX}-${nextY}`, current);
            queue.push({ x: nextX, y: nextY });
          }
        }
      }
    }
  }
  
  return [];
}

export function solveMazeDFS(grid: Cell[][], start: Position, end: Position): Position[] {
  const height = grid.length;
  const width = grid[0].length;
  
  const visited: boolean[][] = Array(height).fill(null).map(() => Array(width).fill(false));
  const parent: Map<string, Position> = new Map();
  const stack: Position[] = [start];
  
  visited[start.y][start.x] = true;
  
  const directions = [
    { dx: 0, dy: -1 },
    { dx: 1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: -1, dy: 0 },
  ];
  
  while (stack.length > 0) {
    const current = stack.pop()!;
    
    if (current.x === end.x && current.y === end.y) {
      return reconstructPath(parent, start, end);
    }
    
    for (const { dx, dy } of directions) {
      const nextX = current.x + dx;
      const nextY = current.y + dy;
      
      if (nextX >= 0 && nextX < width && nextY >= 0 && nextY < height) {
        if (!visited[nextY][nextX]) {
          const currentCell = grid[current.y][current.x];
          const canMove = (dx === 1 && !currentCell.walls.right) ||
                          (dx === -1 && !currentCell.walls.left) ||
                          (dy === 1 && !currentCell.walls.bottom) ||
                          (dy === -1 && !currentCell.walls.top);
          
          if (canMove) {
            visited[nextY][nextX] = true;
            parent.set(`${nextX}-${nextY}`, current);
            stack.push({ x: nextX, y: nextY });
          }
        }
      }
    }
  }
  
  return [];
}

function reconstructPath(parent: Map<string, Position>, start: Position, end: Position): Position[] {
  const path: Position[] = [];
  let current: Position = end;
  
  while (current.x !== start.x || current.y !== start.y) {
    path.unshift(current);
    const key = `${current.x}-${current.y}`;
    const prev = parent.get(key);
    if (!prev) break;
    current = prev;
  }
  
  path.unshift(start);
  
  return path;
}

export function verifyMaze(grid: Cell[][], start: Position, end: Position): boolean {
  const path = solveMazeBFS(grid, start, end);
  return path.length > 0;
}
