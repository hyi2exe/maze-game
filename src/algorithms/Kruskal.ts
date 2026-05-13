import { Cell } from '../types';
import { createEmptyGrid, shuffleArray } from '../utils/mazeUtils';

interface Edge {
  cell1: Cell;
  cell2: Cell;
  direction: 'horizontal' | 'vertical';
}

class DisjointSet {
  private parent: Map<string, string>;
  private rank: Map<string, number>;

  constructor() {
    this.parent = new Map();
    this.rank = new Map();
  }

  makeSet(cell: Cell): void {
    const key = `${cell.x}-${cell.y}`;
    this.parent.set(key, key);
    this.rank.set(key, 0);
  }

  find(cell: Cell): string {
    const key = `${cell.x}-${cell.y}`;
    let parent = this.parent.get(key);
    
    if (!parent) {
      return key;
    }
    
    while (parent !== this.parent.get(parent)) {
      const nextParent = this.parent.get(parent);
      if (nextParent) {
        this.parent.set(parent, nextParent);
        parent = nextParent;
      } else {
        break;
      }
    }
    
    return parent;
  }

  union(cell1: Cell, cell2: Cell): boolean {
    const root1 = this.find(cell1);
    const root2 = this.find(cell2);

    if (root1 === root2) {
      return false;
    }

    const rank1 = this.rank.get(root1) || 0;
    const rank2 = this.rank.get(root2) || 0;

    if (rank1 < rank2) {
      this.parent.set(root1, root2);
    } else {
      this.parent.set(root2, root1);
      if (rank1 === rank2) {
        this.rank.set(root1, rank1 + 1);
      }
    }

    return true;
  }
}

export function generateKruskal(width: number, height: number): Cell[][] {
  const grid = createEmptyGrid(width, height);
  const edges: Edge[] = [];
  const disjointSet = new DisjointSet();

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      disjointSet.makeSet(grid[y][x]);
      
      if (x < width - 1) {
        edges.push({
          cell1: grid[y][x],
          cell2: grid[y][x + 1],
          direction: 'horizontal',
        });
      }
      
      if (y < height - 1) {
        edges.push({
          cell1: grid[y][x],
          cell2: grid[y + 1][x],
          direction: 'vertical',
        });
      }
    }
  }

  const shuffledEdges = shuffleArray(edges);

  for (const edge of shuffledEdges) {
    if (disjointSet.union(edge.cell1, edge.cell2)) {
      if (edge.direction === 'horizontal') {
        edge.cell1.walls.right = false;
        edge.cell2.walls.left = false;
      } else {
        edge.cell1.walls.bottom = false;
        edge.cell2.walls.top = false;
      }
    }
  }

  return grid;
}
