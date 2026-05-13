import { Cell } from '../types';
import { createEmptyGrid, shuffleArray } from '../utils/mazeUtils';

export function generateEller(width: number, height: number): Cell[][] {
  const grid = createEmptyGrid(width, height);
  
  let setCount = 0;
  const cellSet = new Map<string, number>();
  const setCells = new Map<number, Cell[]>();

  function getSet(cell: Cell): number {
    const key = `${cell.x}-${cell.y}`;
    const value = cellSet.get(key);
    return value !== undefined ? value : -1;
  }

  function setSet(cell: Cell, setId: number): void {
    const key = `${cell.x}-${cell.y}`;
    cellSet.set(key, setId);
    
    if (!setCells.has(setId)) {
      setCells.set(setId, []);
    }
    const cells = setCells.get(setId);
    if (cells) {
      cells.push(cell);
    }
  }

  function mergeSets(setId1: number, setId2: number): void {
    const cells1 = setCells.get(setId1) || [];
    const cells2 = setCells.get(setId2) || [];
    
    for (const cell of cells2) {
      const key = `${cell.x}-${cell.y}`;
      cellSet.set(key, setId1);
    }
    
    setCells.set(setId1, [...cells1, ...cells2]);
    setCells.delete(setId2);
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      setSet(grid[y][x], setCount++);
    }

    const xIndices = Array.from({ length: width - 1 }, (_, i) => i);
    const shuffledX = shuffleArray(xIndices);

    for (const x of shuffledX) {
      const cell = grid[y][x];
      const rightCell = grid[y][x + 1];
      
      if (getSet(cell) !== getSet(rightCell)) {
        cell.walls.right = false;
        rightCell.walls.left = false;
        mergeSets(getSet(cell), getSet(rightCell));
      }
    }

    if (y < height - 1) {
      const sets = new Set<number>();
      for (let x = 0; x < width; x++) {
        sets.add(getSet(grid[y][x]));
      }

      const setsArray = Array.from(sets);
      for (let i = 0; i < setsArray.length; i++) {
        const setId = setsArray[i];
        const cellsInSet = setCells.get(setId) || [];
        const verticalCandidates = cellsInSet.filter(c => c.y === y);
        
        if (verticalCandidates.length > 0) {
          const shuffledCandidates = shuffleArray(verticalCandidates);
          const numConnections = Math.max(1, Math.floor(Math.random() * shuffledCandidates.length));
          
          for (let j = 0; j < numConnections && j < shuffledCandidates.length; j++) {
            const cell = shuffledCandidates[j];
            const bottomCell = grid[y + 1][cell.x];
            
            cell.walls.bottom = false;
            bottomCell.walls.top = false;
            setSet(bottomCell, setId);
          }
        }
      }
    }
  }

  return grid;
}
