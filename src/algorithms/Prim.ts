import { Cell } from '../types';
import { createEmptyGrid, shuffleArray } from '../utils/mazeUtils';

interface Wall {
  from: Cell;
  to: Cell;
}

export function generatePrim(width: number, height: number): Cell[][] {
  const grid = createEmptyGrid(width, height);
  const walls: Wall[] = [];

  const startCell = grid[0][0];
  startCell.visited = true;

  if (height > 1) {
    walls.push({ from: startCell, to: grid[1][0] });
  }
  if (width > 1) {
    walls.push({ from: startCell, to: grid[0][1] });
  }

  while (walls.length > 0) {
    const shuffledWalls = shuffleArray(walls);
    const wall = shuffledWalls.find(w => {
      return w.from.visited !== w.to.visited;
    });

    if (!wall) break;

    const visitedCell = wall.from.visited ? wall.from : wall.to;
    const unvisitedCell = wall.from.visited ? wall.to : wall.from;

    if (visitedCell.x === unvisitedCell.x) {
      if (visitedCell.y < unvisitedCell.y) {
        visitedCell.walls.bottom = false;
        unvisitedCell.walls.top = false;
      } else {
        visitedCell.walls.top = false;
        unvisitedCell.walls.bottom = false;
      }
    } else {
      if (visitedCell.x < unvisitedCell.x) {
        visitedCell.walls.right = false;
        unvisitedCell.walls.left = false;
      } else {
        visitedCell.walls.left = false;
        unvisitedCell.walls.right = false;
      }
    }

    unvisitedCell.visited = true;

    const { x, y } = unvisitedCell;
    if (y > 0 && !grid[y - 1][x].visited) {
      walls.push({ from: unvisitedCell, to: grid[y - 1][x] });
    }
    if (x < width - 1 && !grid[y][x + 1].visited) {
      walls.push({ from: unvisitedCell, to: grid[y][x + 1] });
    }
    if (y < height - 1 && !grid[y + 1][x].visited) {
      walls.push({ from: unvisitedCell, to: grid[y + 1][x] });
    }
    if (x > 0 && !grid[y][x - 1].visited) {
      walls.push({ from: unvisitedCell, to: grid[y][x - 1] });
    }

    const wallIndex = walls.indexOf(wall);
    if (wallIndex !== -1) {
      walls.splice(wallIndex, 1);
    }
  }

  return grid;
}
