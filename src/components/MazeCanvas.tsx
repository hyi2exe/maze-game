import React from 'react';
import { MazeState } from '../types';

interface MazeCanvasProps {
  maze: MazeState;
  fogRange?: number;
  showPath?: boolean;
}

const MazeCanvas: React.FC<MazeCanvasProps> = ({ maze, fogRange = 0, showPath = false }) => {
  const { grid, start, end, player, solutionPath } = maze;
  const cellSize = Math.min(40, 800 / Math.max(maze.width, maze.height));
  const padding = 10;
  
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

  return (
    <div className="flex items-center justify-center bg-gray-100 rounded-xl p-4 overflow-auto">
      <svg
        width={maze.width * cellSize + padding * 2}
        height={maze.height * cellSize + padding * 2}
        className="drop-shadow-lg"
      >
        <defs>
          <linearGradient id="wallGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1f2937" />
            <stop offset="100%" stopColor="#111827" />
          </linearGradient>
          <linearGradient id="pathGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef3c7" />
            <stop offset="100%" stopColor="#fde68a" />
          </linearGradient>
          <linearGradient id="solutionGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#68d391" />
            <stop offset="100%" stopColor="#48bb78" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {grid.map((row, y) =>
          row.map((cell, x) => {
            const visible = isVisible(x, y);
            const onPath = isOnPath(x, y);
            const isStart = x === start.x && y === start.y;
            const isEnd = x === end.x && y === end.y;
            const isPlayer = x === player.x && y === player.y;
            const cx = padding + x * cellSize + cellSize / 2;
            const cy = padding + y * cellSize + cellSize / 2;
            const halfSize = cellSize / 2 - 1;

            return (
              <g key={`${x}-${y}`}>
                <rect
                  x={padding + x * cellSize}
                  y={padding + y * cellSize}
                  width={cellSize}
                  height={cellSize}
                  fill={visible ? (onPath ? 'url(#solutionGradient)' : 'url(#pathGradient)') : '#1a202c'}
                  stroke="rgba(0,0,0,0.1)"
                  strokeWidth="1"
                />

                {visible && cell.walls.top && (
                  <line
                    x1={padding + x * cellSize}
                    y1={padding + y * cellSize}
                    x2={padding + (x + 1) * cellSize}
                    y2={padding + y * cellSize}
                    stroke="url(#wallGradient)"
                    strokeWidth="3"
                    strokeLinecap="square"
                  />
                )}
                {visible && cell.walls.right && (
                  <line
                    x1={padding + (x + 1) * cellSize}
                    y1={padding + y * cellSize}
                    x2={padding + (x + 1) * cellSize}
                    y2={padding + (y + 1) * cellSize}
                    stroke="url(#wallGradient)"
                    strokeWidth="3"
                    strokeLinecap="square"
                  />
                )}
                {visible && cell.walls.bottom && (
                  <line
                    x1={padding + x * cellSize}
                    y1={padding + (y + 1) * cellSize}
                    x2={padding + (x + 1) * cellSize}
                    y2={padding + (y + 1) * cellSize}
                    stroke="url(#wallGradient)"
                    strokeWidth="3"
                    strokeLinecap="square"
                  />
                )}
                {visible && cell.walls.left && (
                  <line
                    x1={padding + x * cellSize}
                    y1={padding + y * cellSize}
                    x2={padding + x * cellSize}
                    y2={padding + (y + 1) * cellSize}
                    stroke="url(#wallGradient)"
                    strokeWidth="3"
                    strokeLinecap="square"
                  />
                )}

                {visible && isStart && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={cellSize / 3}
                    fill="#48bb78"
                    filter="url(#glow)"
                  >
                    <animate attributeName="opacity" values="1;0.7;1" dur="2s" repeatCount="indefinite" />
                  </circle>
                )}

                {visible && isEnd && !isPlayer && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={cellSize / 3}
                    fill="#f56565"
                    filter="url(#glow)"
                  >
                    <animate attributeName="opacity" values="1;0.7;1" dur="2s" repeatCount="indefinite" />
                  </circle>
                )}

                {visible && isPlayer && (
                  <>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={cellSize / 2.5}
                      fill="#4299e1"
                      filter="url(#glow)"
                    />
                    <circle
                      cx={cx}
                      cy={cy}
                      r={cellSize / 5}
                      fill="white"
                    />
                  </>
                )}
              </g>
            );
          })
        )}
      </svg>
    </div>
  );
};

export default MazeCanvas;
