import { Cell, Position, Portal } from '../types';

export function addBranches(grid: Cell[][], branchFactor: number = 0.15): Cell[][] {
  const newGrid = grid.map(row => row.map(cell => ({ ...cell })));
  const height = newGrid.length;
  const width = newGrid[0].length;
  
  const wallCandidates: { x: number; y: number; wall: 'top' | 'right' | 'bottom' | 'left' }[] = [];
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const cell = newGrid[y][x];
      if (cell.walls.top && y > 0) wallCandidates.push({ x, y, wall: 'top' });
      if (cell.walls.right && x < width - 1) wallCandidates.push({ x, y, wall: 'right' });
      if (cell.walls.bottom && y < height - 1) wallCandidates.push({ x, y, wall: 'bottom' });
      if (cell.walls.left && x > 0) wallCandidates.push({ x, y, wall: 'left' });
    }
  }
  
  for (let i = wallCandidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [wallCandidates[i], wallCandidates[j]] = [wallCandidates[j], wallCandidates[i]];
  }
  
  const clampedFactor = Math.min(0.6, Math.max(0.05, branchFactor));
  const wallsToRemove = Math.floor(wallCandidates.length * clampedFactor);
  
  for (let i = 0; i < wallsToRemove; i++) {
    const { x, y, wall } = wallCandidates[i];
    const cell = newGrid[y][x];
    
    switch (wall) {
      case 'top':
        cell.walls.top = false;
        newGrid[y - 1][x].walls.bottom = false;
        break;
      case 'right':
        cell.walls.right = false;
        newGrid[y][x + 1].walls.left = false;
        break;
      case 'bottom':
        cell.walls.bottom = false;
        newGrid[y + 1][x].walls.top = false;
        break;
      case 'left':
        cell.walls.left = false;
        newGrid[y][x - 1].walls.right = false;
        break;
    }
  }
  
  return newGrid;
}

export function addDeadEnds(
  grid: Cell[][], 
  deadEndFactor: number = 0.2, 
  start?: Position, 
  end?: Position
): Cell[][] {
  const newGrid = grid.map(row => row.map(cell => ({ ...cell })));
  const height = newGrid.length;
  const width = newGrid[0].length;
  
  const pathCells: { x: number; y: number }[] = [];
  
  const isNearStartOrEnd = (x: number, y: number): boolean => {
    if (start && Math.abs(x - start.x) <= 1 && Math.abs(y - start.y) <= 1) return true;
    if (end && Math.abs(x - end.x) <= 1 && Math.abs(y - end.y) <= 1) return true;
    return false;
  };
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (isNearStartOrEnd(x, y)) continue;
      
      const cell = newGrid[y][x];
      const openPaths = [
        !cell.walls.top,
        !cell.walls.right,
        !cell.walls.bottom,
        !cell.walls.left
      ].filter(Boolean).length;
      
      if (openPaths >= 2) {
        pathCells.push({ x, y });
      }
    }
  }
  
  for (let i = pathCells.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pathCells[i], pathCells[j]] = [pathCells[j], pathCells[i]];
  }
  
  const deadEndsToCreate = Math.floor(pathCells.length * deadEndFactor);
  
  for (let i = 0; i < deadEndsToCreate && i < pathCells.length; i++) {
    const { x, y } = pathCells[i];
    const cell = newGrid[y][x];
    
    const wallOptions: ('top' | 'right' | 'bottom' | 'left')[] = [];
    if (!cell.walls.top && y > 0 && !isNearStartOrEnd(x, y - 1)) wallOptions.push('top');
    if (!cell.walls.right && x < width - 1 && !isNearStartOrEnd(x + 1, y)) wallOptions.push('right');
    if (!cell.walls.bottom && y < height - 1 && !isNearStartOrEnd(x, y + 1)) wallOptions.push('bottom');
    if (!cell.walls.left && x > 0 && !isNearStartOrEnd(x - 1, y)) wallOptions.push('left');
    
    if (wallOptions.length >= 2) {
      const wallsToClose = Math.floor(Math.random() * Math.min(2, wallOptions.length - 1)) + 1;
      
      for (let j = 0; j < wallsToClose && j < wallOptions.length; j++) {
        const wall = wallOptions[j];
        
        switch (wall) {
          case 'top':
            cell.walls.top = true;
            newGrid[y - 1][x].walls.bottom = true;
            break;
          case 'right':
            cell.walls.right = true;
            newGrid[y][x + 1].walls.left = true;
            break;
          case 'bottom':
            cell.walls.bottom = true;
            newGrid[y + 1][x].walls.top = true;
            break;
          case 'left':
            cell.walls.left = true;
            newGrid[y][x - 1].walls.right = true;
            break;
        }
      }
    }
  }
  
  return newGrid;
}

export function addObstacles(grid: Cell[][], count: number, start: Position, end: Position): Cell[][] {
  const newGrid = grid.map(row => row.map(cell => ({ ...cell })));
  const height = newGrid.length;
  const width = newGrid[0].length;
  
  let added = 0;
  let attempts = 0;
  const maxAttempts = count * 10;
  
  while (added < count && attempts < maxAttempts) {
    const x = Math.floor(Math.random() * width);
    const y = Math.floor(Math.random() * height);
    
    if ((x === start.x && y === start.y) || (x === end.x && y === end.y)) {
      attempts++;
      continue;
    }
    
    if (!newGrid[y][x].isObstacle && !newGrid[y][x].walls.top && !newGrid[y][x].walls.right && 
        !newGrid[y][x].walls.bottom && !newGrid[y][x].walls.left) {
      newGrid[y][x].isObstacle = true;
      newGrid[y][x].visited = false;
      added++;
    }
    attempts++;
  }
  
  return newGrid;
}

export function addPortals(grid: Cell[][], count: number, start: Position, end: Position): { grid: Cell[][], portals: Portal[] } {
  const newGrid = grid.map(row => row.map(cell => ({ ...cell })));
  const height = newGrid.length;
  const width = newGrid[0].length;
  const portals: Portal[] = [];
  
  const pathCells: { x: number; y: number }[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!newGrid[y][x].isObstacle && 
          !(x === start.x && y === start.y) && 
          !(x === end.x && y === end.y) &&
          !newGrid[y][x].walls.top && !newGrid[y][x].walls.right && 
          !newGrid[y][x].walls.bottom && !newGrid[y][x].walls.left) {
        pathCells.push({ x, y });
      }
    }
  }
  
  for (let i = pathCells.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pathCells[i], pathCells[j]] = [pathCells[j], pathCells[i]];
  }
  
  for (let i = 0; i < count * 2 && i + 1 < pathCells.length; i += 2) {
    const portalId = Math.floor(i / 2) + 1;
    const pos1 = pathCells[i];
    const pos2 = pathCells[i + 1];
    
    newGrid[pos1.y][pos1.x].portalId = portalId;
    newGrid[pos2.y][pos2.x].portalId = portalId;
    
    portals.push({ id: portalId, pairId: portalId, position: { x: pos1.x, y: pos1.y } });
    portals.push({ id: portalId, pairId: portalId, position: { x: pos2.x, y: pos2.y } });
  }
  
  return { grid: newGrid, portals };
}

export function getPortalPartner(position: Position, portals: Portal[]): Position | null {
  const portal = portals.find(p => p.position.x === position.x && p.position.y === position.y);
  if (!portal) return null;
  
  const partner = portals.find(p => p.id === portal.id && (p.position.x !== position.x || p.position.y !== position.y));
  return partner?.position || null;
}
