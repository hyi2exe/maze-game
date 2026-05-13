import React, { useMemo } from 'react';
import { MazeState } from '../types';

interface SimpleMazeCanvasProps {
  maze: MazeState;
  fogRange?: number;
  showPath?: boolean;
}

const SimpleMazeCanvas: React.FC<SimpleMazeCanvasProps> = ({ maze, fogRange = 0, showPath = false }) => {
  const { grid, start, end, player, solutionPath } = maze;
  const cellSize = useMemo(() => Math.min(35, 800 / Math.max(maze.width, maze.height)), [maze.width, maze.height]);
  
  const isVisible = (x: number, y: number): boolean => {
    if (fogRange <= 0) return true;
    const dx = Math.abs(x - player.x);
    const dy = Math.abs(y - player.y);
    return dx <= fogRange && dy <= fogRange;
  };

  const isOnPath = (x: number, y: number): boolean => {
    if (!showPath) return false;
    return solutionPath.some(pos => pos.x === x && pos.y === y);
  };

  const renderCharacter = (cx: number, cy: number, isPlayer: boolean) => {
    const headSize = cellSize / 4;
    const bodyHeight = cellSize / 3;
    const limbLength = cellSize / 5;
    const limbWidth = cellSize / 10;
    
    const centerX = cx;
    const headY = cy - cellSize / 5;
    const bodyTop = headY + headSize;
    const bodyBottom = bodyTop + bodyHeight;
    
    if (isPlayer) {
      return (
        <g>
          <circle cx={centerX} cy={headY} r={headSize} fill="#3b82f6" />
          <rect x={centerX - limbWidth} y={bodyTop} width={limbWidth * 2} height={bodyHeight} fill="#3b82f6" rx={2} />
          <rect x={centerX - limbLength} y={bodyTop + bodyHeight / 3} width={limbLength} height={limbWidth} fill="#3b82f6" rx={1} />
          <rect x={centerX} y={bodyTop + bodyHeight / 3} width={limbLength} height={limbWidth} fill="#3b82f6" rx={1} />
          <rect x={centerX - limbWidth} y={bodyBottom} width={limbWidth} height={limbLength} fill="#3b82f6" rx={1} />
          <rect x={centerX} y={bodyBottom} width={limbWidth} height={limbLength} fill="#3b82f6" rx={1} />
          <circle cx={centerX - headSize / 3} cy={headY - headSize / 4} r={headSize / 5} fill="white" />
          <circle cx={centerX + headSize / 3} cy={headY - headSize / 4} r={headSize / 5} fill="white" />
          <circle cx={centerX - headSize / 3} cy={headY - headSize / 4} r={headSize / 8} fill="#1e40af" />
          <circle cx={centerX + headSize / 3} cy={headY - headSize / 4} r={headSize / 8} fill="#1e40af" />
        </g>
      );
    }
    
    return null;
  };

  const renderEntrance = (cx: number, cy: number) => {
    return (
      <g>
        <circle cx={cx} cy={cy} r={cellSize / 2.5} fill="#22c55e" opacity={0.3} />
        <text x={cx} y={cy + cellSize / 8} textAnchor="middle" fontSize="14" fill="#166534" fontWeight="bold">IN</text>
      </g>
    );
  };

  const renderExit = (cx: number, cy: number) => {
    return (
      <g>
        <circle cx={cx} cy={cy} r={cellSize / 2.5} fill="#ef4444" opacity={0.3} />
        <rect x={cx - 3} y={cy - cellSize / 2.5} width={6} height={cellSize / 1.2} fill="#ef4444" rx={2} />
        <polygon points={`${cx},${cy + cellSize / 1.8} ${cx - 10},${cy + cellSize / 3.5} ${cx + 10},${cy + cellSize / 3.5}`} fill="#ef4444" />
        <text x={cx} y={cy + cellSize / 8} textAnchor="middle" fontSize="12" fill="#991b1b" fontWeight="bold">OUT</text>
      </g>
    );
  };

  const renderObstacle = (cx: number, cy: number) => {
    return (
      <g>
        <circle cx={cx} cy={cy} r={cellSize / 3} fill="#1f2937" stroke="#dc2626" strokeWidth="2" />
        <text x={cx} y={cy + 1} textAnchor="middle" fontSize="10" fill="#dc2626" fontWeight="bold">X</text>
      </g>
    );
  };

  const renderPortal = (cx: number, cy: number, portalId: number) => {
    const colors = ['#8b5cf6', '#06b6d4', '#f59e0b', '#10b981', '#ec4899'];
    const color = colors[portalId % colors.length];
    return (
      <g>
        <circle cx={cx} cy={cy} r={cellSize / 3.5} fill={color} opacity={0.8} />
        <circle cx={cx} cy={cy} r={cellSize / 5} fill="white" opacity={0.6} />
        <text x={cx} y={cy + 2} textAnchor="middle" fontSize="8" fill="white" fontWeight="bold">{portalId}</text>
      </g>
    );
  };

  const renderEntrancePair = (cx: number, cy: number) => {
    return (
      <g>
        <rect x={cx - 2} y={cy - cellSize / 3} width={4} height={cellSize / 1.5} fill="#22c55e" rx={2} />
        <polygon points={`${cx},${cy - cellSize / 2.5} ${cx - 8},${cy - cellSize / 4} ${cx + 8},${cy - cellSize / 4}`} fill="#22c55e" />
        <text x={cx} y={cy - cellSize / 1.8} textAnchor="middle" fontSize="10" fill="#166534" fontWeight="bold">入口</text>
      </g>
    );
  };

  const renderExitPair = (cx: number, cy: number) => {
    return (
      <g>
        <rect x={cx - 2} y={cy - cellSize / 3} width={4} height={cellSize / 1.5} fill="#ef4444" rx={2} />
        <polygon points={`${cx},${cy + cellSize / 2.5} ${cx - 8},${cy + cellSize / 4} ${cx + 8},${cy + cellSize / 4}`} fill="#ef4444" />
        <text x={cx} y={cy + cellSize / 1.5} textAnchor="middle" fontSize="10" fill="#991b1b" fontWeight="bold">出口</text>
      </g>
    );
  };

  return (
    <div className="flex items-center justify-center bg-gray-800 rounded-xl p-4 overflow-auto">
      <svg
        width={maze.width * cellSize + 4}
        height={maze.height * cellSize + 4}
        className="drop-shadow-lg"
      >
        {grid.map((row, y) =>
          row.map((cell, x) => {
            const visible = isVisible(x, y);
            const onPath = isOnPath(x, y);
            const isStart = x === start.x && y === start.y;
            const isEnd = x === end.x && y === end.y;
            const isPlayer = x === player.x && y === player.y;
            
            const hasTop = cell.walls.top;
            const hasRight = cell.walls.right;
            const hasBottom = cell.walls.bottom;
            const hasLeft = cell.walls.left;
            
            const wallColor = '#4b5563';
            const pathColor = onPath ? '#059669' : (isStart ? '#bbf7d0' : isEnd ? '#fecaca' : '#d1fae5');
            const bgColor = visible ? pathColor : '#1f2937';
            
            return (
              <g key={`${x}-${y}`}>
                <rect
                  x={x * cellSize + 2}
                  y={y * cellSize + 2}
                  width={cellSize - 2}
                  height={cellSize - 2}
                  fill={bgColor}
                  rx={2}
                />
                
                {visible && (
                  <>
                    {hasTop && (
                      <rect
                        x={x * cellSize + 2}
                        y={y * cellSize + 2}
                        width={cellSize - 2}
                        height={4}
                        fill={wallColor}
                      />
                    )}
                    {hasRight && (
                      <rect
                        x={(x + 1) * cellSize - 2}
                        y={y * cellSize + 2}
                        width={4}
                        height={cellSize - 2}
                        fill={wallColor}
                      />
                    )}
                    {hasBottom && (
                      <rect
                        x={x * cellSize + 2}
                        y={(y + 1) * cellSize - 2}
                        width={cellSize - 2}
                        height={4}
                        fill={wallColor}
                      />
                    )}
                    {hasLeft && (
                      <rect
                        x={x * cellSize + 2}
                        y={y * cellSize + 2}
                        width={4}
                        height={cellSize - 2}
                        fill={wallColor}
                      />
                    )}
                  </>
                )}
                
                {visible && isStart && !isPlayer && renderEntrance(
                  x * cellSize + cellSize / 2 + 1,
                  y * cellSize + cellSize / 2 + 1
                )}
                
                {visible && isEnd && !isPlayer && renderExit(
                  x * cellSize + cellSize / 2 + 1,
                  y * cellSize + cellSize / 2 + 1
                )}
                
                {visible && cell.isObstacle && !isPlayer && renderObstacle(
                  x * cellSize + cellSize / 2 + 1,
                  y * cellSize + cellSize / 2 + 1
                )}
                
                {visible && cell.portalId !== null && !isPlayer && renderPortal(
                  x * cellSize + cellSize / 2 + 1,
                  y * cellSize + cellSize / 2 + 1,
                  cell.portalId
                )}
                
                {visible && isPlayer && renderCharacter(
                  x * cellSize + cellSize / 2 + 1,
                  y * cellSize + cellSize / 2 + 1,
                  true
                )}
              </g>
            );
          })
        )}
      </svg>
    </div>
  );
};

export default SimpleMazeCanvas;
