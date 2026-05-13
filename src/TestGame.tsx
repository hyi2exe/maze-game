import React, { useState, useCallback, useEffect } from 'react';
import { generateMaze, solveMazeBFS } from './algorithms';
import { MazeState, Position } from './types';

const TestGame: React.FC = () => {
  const [maze, setMaze] = useState<MazeState | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [steps, setSteps] = useState(0);
  const [message, setMessage] = useState('');

  const startGame = useCallback(() => {
    console.log('🔴 startGame called');
    try {
      const width = 8;
      const height = 8;
      const grid = generateMaze(width, height, 'recursive');
      const start: Position = { x: 0, y: 0 };
      const end: Position = { x: width - 1, y: height - 1 };
      const solutionPath = solveMazeBFS(grid, start, end);
      
      console.log('🔴 Maze generated:', grid.length, 'x', grid[0].length);
      console.log('🔴 Solution path length:', solutionPath.length);
      
      setMaze({
        grid,
        width,
        height,
        start,
        end,
        player: start,
        isCompleted: false,
        solutionPath,
        portals: [],
      });
      setIsPlaying(true);
      setSteps(0);
      setMessage('游戏开始！使用方向键或WASD移动');
    } catch (error) {
      console.error('🔴 Error starting game:', error);
      setMessage('启动失败: ' + (error as Error).message);
    }
  }, []);

  const movePlayer = useCallback((direction: 'top' | 'right' | 'bottom' | 'left') => {
    if (!maze || !isPlaying) return;
    
    const { player, grid } = maze;
    const cell = grid[player.y][player.x];
    
    let newX = player.x;
    let newY = player.y;
    
    switch (direction) {
      case 'top':
        if (!cell.walls.top) newY--;
        break;
      case 'right':
        if (!cell.walls.right) newX++;
        break;
      case 'bottom':
        if (!cell.walls.bottom) newY++;
        break;
      case 'left':
        if (!cell.walls.left) newX--;
        break;
    }
    
    if (newX !== player.x || newY !== player.y) {
      const newPosition = { x: newX, y: newY };
      const newSteps = steps + 1;
      
      if (newX === maze.end.x && newY === maze.end.y) {
        setMaze(prev => prev ? { ...prev, player: newPosition, isCompleted: true } : null);
        setIsPlaying(false);
        setSteps(newSteps);
        setMessage(`🎉 恭喜通关！用时 ${newSteps} 步`);
      } else {
        setMaze(prev => prev ? { ...prev, player: newPosition } : null);
        setSteps(newSteps);
      }
    }
  }, [maze, isPlaying, steps]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      console.log('🔴 Key pressed:', e.key);
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          movePlayer('top');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          movePlayer('bottom');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          movePlayer('left');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          movePlayer('right');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [movePlayer]);

  const cellSize = 40;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-white text-center mb-8">🧪 测试迷宫</h1>
        
        {message && (
          <div className="bg-white/90 rounded-xl p-4 mb-6 text-center">
            <p className="text-lg font-medium">{message}</p>
          </div>
        )}

        <div className="bg-white/90 rounded-xl p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <span className="text-gray-600">步数: {steps}</span>
            <span className="text-gray-600">状态: {isPlaying ? '游戏中' : '就绪'}</span>
          </div>

          {!isPlaying ? (
            <button
              onClick={startGame}
              className="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-xl font-bold rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all"
            >
              🎯 开始游戏
            </button>
          ) : (
            <div className="grid grid-cols-3 gap-4">
              <button
                onClick={() => movePlayer('top')}
                className="py-3 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600"
              >
                ↑ 上
              </button>
              <button
                onClick={() => movePlayer('left')}
                className="py-3 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600"
              >
                ← 左
              </button>
              <button
                onClick={() => movePlayer('right')}
                className="py-3 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600"
              >
                右 →
              </button>
              <button
                onClick={() => movePlayer('bottom')}
                className="py-3 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600 col-span-3"
              >
                ↓ 下
              </button>
            </div>
          )}
        </div>

        <div className="bg-white/90 rounded-xl p-6">
          {maze ? (
            <svg
              width={maze.width * cellSize}
              height={maze.height * cellSize}
              className="mx-auto"
            >
              {maze.grid.map((row, y) =>
                row.map((cell, x) => (
                  <g key={`${x}-${y}`}>
                    {/* 单元格背景 */}
                    <rect
                      x={x * cellSize}
                      y={y * cellSize}
                      width={cellSize}
                      height={cellSize}
                      fill={
                        x === maze.player.x && y === maze.player.y
                          ? '#4CAF50'
                          : x === maze.start.x && y === maze.start.y
                          ? '#8BC34A'
                          : x === maze.end.x && y === maze.end.y
                          ? '#F44336'
                          : '#f5f5f5'
                      }
                    />
                    {/* 墙壁 */}
                    {cell.walls.top && (
                      <line
                        x1={x * cellSize}
                        y1={y * cellSize}
                        x2={(x + 1) * cellSize}
                        y2={y * cellSize}
                        stroke="#333"
                        strokeWidth="2"
                      />
                    )}
                    {cell.walls.right && (
                      <line
                        x1={(x + 1) * cellSize}
                        y1={y * cellSize}
                        x2={(x + 1) * cellSize}
                        y2={(y + 1) * cellSize}
                        stroke="#333"
                        strokeWidth="2"
                      />
                    )}
                    {cell.walls.bottom && (
                      <line
                        x1={x * cellSize}
                        y1={(y + 1) * cellSize}
                        x2={(x + 1) * cellSize}
                        y2={(y + 1) * cellSize}
                        stroke="#333"
                        strokeWidth="2"
                      />
                    )}
                    {cell.walls.left && (
                      <line
                        x1={x * cellSize}
                        y1={y * cellSize}
                        x2={x * cellSize}
                        y2={(y + 1) * cellSize}
                        stroke="#333"
                        strokeWidth="2"
                      />
                    )}
                  </g>
                ))
              )}
            </svg>
          ) : (
            <div className="text-center py-16 text-gray-400">
              <div className="text-6xl mb-4">🏠</div>
              <p>点击"开始游戏"生成迷宫</p>
            </div>
          )}
        </div>

        <div className="mt-6 text-center text-white/60 text-sm">
          使用方向键或 WASD 控制移动
        </div>
      </div>
    </div>
  );
};

export default TestGame;
