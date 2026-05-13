import React, { useState, useEffect, useCallback } from 'react';
import { GameState, DifficultySettings, MazeState, Position, Portal, Cell } from './types';
import { Level, defaultLevels, calculateStars } from './types/levels';
import { applyPreset as applyDifficultyPreset } from './utils/difficultyUtils';
import { generateMaze, solveMazeBFS } from './algorithms';
import { canMove, getNextPosition } from './utils/mazeUtils';
import { addObstacles, addPortals, addBranches, addDeadEnds, getPortalPartner } from './utils/mazeModifiers';
import { useSound } from './hooks/useSound';
import { useAnimation } from './hooks/useAnimation';
import MazeCanvas from './components/MazeCanvas';
import SimpleMazeCanvas from './components/SimpleMazeCanvas';
import ControlPanel from './components/ControlPanel';
import GameStatus from './components/GameStatus';
import DifficultyModal from './components/DifficultyModal';
import BestRecords from './components/BestRecords';
import LevelSelect from './components/LevelSelect';

function App() {
  const [gameState, setGameState] = useState<GameState>({
    maze: null,
    difficulty: applyDifficultyPreset('medium'),
    isPlaying: false,
    isPaused: false,
    elapsedTime: 0,
    steps: 0,
    hintsUsed: 0,
    bestRecords: {
      easy: { time: 0, steps: 0 },
      medium: { time: 0, steps: 0 },
      hard: { time: 0, steps: 0 },
      expert: { time: 0, steps: 0 },
      hell: { time: 0, steps: 0 },
      nightmare: { time: 0, steps: 0 },
      custom: { time: 0, steps: 0 },
    },
  });

  const [levels, setLevels] = useState<Level[]>(defaultLevels);
  const [currentLevel, setCurrentLevel] = useState<number | null>(null);
  const [showDifficultyModal, setShowDifficultyModal] = useState(false);
  const [showLevelSelect, setShowLevelSelect] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [gameMessage, setGameMessage] = useState('');
  const [gameMode, setGameMode] = useState<'freeplay' | 'levels'>('freeplay');
  const [useSimpleMaze, setUseSimpleMaze] = useState(true);

  const { playSound, toggleSound, isEnabled: isSoundEnabled } = useSound();
  const { animate, getAnimationClass } = useAnimation();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!gameState.isPlaying || gameState.isPaused || !gameState.maze) return;

      let direction: 'top' | 'right' | 'bottom' | 'left' | null = null;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          direction = 'top';
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          direction = 'right';
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          direction = 'bottom';
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          direction = 'left';
          break;
      }

      if (direction) {
        e.preventDefault();
        movePlayer(direction);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState.isPlaying, gameState.isPaused, gameState.maze]);

  useEffect(() => {
    let timer: number | undefined;
    if (gameState.isPlaying && !gameState.isPaused && !gameState.maze?.isCompleted) {
      timer = window.setInterval(() => {
        setGameState(prev => {
          if (prev.difficulty.timeLimited && prev.difficulty.timeLimit > 0) {
            if (prev.elapsedTime >= prev.difficulty.timeLimit) {
              setGameMessage('⏰ 时间到！挑战失败！');
              playSound('lose');
              animate('shake');
              return { ...prev, isPlaying: false, maze: { ...prev.maze!, isCompleted: true } };
            }
          }
          return { ...prev, elapsedTime: prev.elapsedTime + 1 };
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [gameState.isPlaying, gameState.isPaused, playSound, animate]);

  const movePlayer = useCallback((direction: 'top' | 'right' | 'bottom' | 'left') => {
    setGameState(prev => {
      if (!prev.maze) return prev;

      if (!canMove(prev.maze.grid, prev.maze.player, direction)) {
        return prev;
      }

      let newPosition = getNextPosition(prev.maze.player, direction);
      
      if (prev.maze.grid[newPosition.y][newPosition.x].isObstacle) {
        return prev;
      }
      
      if (prev.maze.portals && prev.maze.portals.length > 0) {
        const portalPartner = getPortalPartner(newPosition, prev.maze.portals);
        if (portalPartner) {
          newPosition = portalPartner;
          playSound('teleport');
        }
      }
      
      const isCompleted = newPosition.x === prev.maze.end.x && newPosition.y === prev.maze.end.y;
      const newSteps = prev.steps + 1;

      playSound('move');

      if (prev.difficulty.stepLimited && prev.difficulty.stepLimit > 0) {
        if (newSteps >= prev.difficulty.stepLimit) {
          setGameMessage('👣 步数用尽！挑战失败！');
          playSound('lose');
          animate('shake');
          return {
            ...prev,
            steps: newSteps,
            isPlaying: false,
            maze: { ...prev.maze, player: newPosition, isCompleted: true },
          };
        }
      }

      if (isCompleted) {
        const preset = prev.difficulty.preset || 'easy';
        const currentRecord = prev.bestRecords[preset] || { time: 0, steps: 0 };
        const isNewRecord = !currentRecord.time || prev.elapsedTime + 1 < currentRecord.time;

        if (isNewRecord) {
          setGameMessage('🎉 恭喜通关！新纪录！');
        } else {
          setGameMessage('🎉 恭喜通关！');
        }

        playSound('win');
        animate('win');

        if (gameMode === 'levels' && currentLevel !== null) {
          setLevels(prevLevels => {
            const newLevels = [...prevLevels];
            const levelIndex = newLevels.findIndex(l => l.id === currentLevel);
            
            if (levelIndex !== -1) {
              const stars = calculateStars(prev.elapsedTime + 1, newSteps, prev.difficulty);
              const currentStars = newLevels[levelIndex].stars;
              
              if (stars > currentStars) {
                newLevels[levelIndex].stars = stars;
              }
              
              if (levelIndex + 1 < newLevels.length && !newLevels[levelIndex + 1].unlocked) {
                newLevels[levelIndex + 1].unlocked = true;
              }
            }
            
            return newLevels;
          });
        }

        return {
          ...prev,
          steps: newSteps,
          isPlaying: false,
          maze: { ...prev.maze, player: newPosition, isCompleted: true },
          bestRecords: {
            ...prev.bestRecords,
            [preset]: isNewRecord
              ? { time: prev.elapsedTime + 1, steps: newSteps }
              : currentRecord,
          },
        };
      }

      return {
        ...prev,
        steps: newSteps,
        maze: { ...prev.maze, player: newPosition },
      };
    });
  }, [playSound, animate, gameMode, currentLevel]);

  const startGame = useCallback((difficulty?: DifficultySettings) => {
    console.log('=== startGame called ===');
    console.log('Input difficulty:', difficulty);
    console.log('Input difficulty type:', typeof difficulty);
    console.log('gameState.difficulty:', gameState.difficulty);
    console.log('gameState.difficulty type:', typeof gameState.difficulty);
    console.log('gameState.difficulty.algorithm:', gameState.difficulty?.algorithm);
    try {
      const settings = difficulty || gameState.difficulty;
      console.log('Final settings:', settings);
      console.log('settings.algorithm:', settings?.algorithm);
      console.log('settings.width:', settings?.width);
      console.log('settings.height:', settings?.height);
      
      const width = settings.width ?? 20;
      const height = settings.height ?? 20;
      const algorithm = settings.algorithm ?? 'recursive';
      console.log('Final values:', { width, height, algorithm });
      
      const start: Position = settings.startPosition || { x: 0, y: 0 };
      const end: Position = settings.endPosition || { x: width - 1, y: height - 1 };
      
      let grid: Cell[][];
      let solutionPath: Position[] = [];
      let portals: Portal[] = [];
      let attempts = 0;
      const maxAttempts = 20;
      
      do {
        grid = generateMaze(width, height, algorithm);
        console.log('Maze generated (attempt:', attempts + 1, '):', grid.length, 'rows');
        
        if (settings.branchFactor > 0) {
          grid = addBranches(grid, settings.branchFactor);
          console.log('Added branches:', settings.branchFactor);
        }
        
        if (settings.deadEndFactor && settings.deadEndFactor > 0) {
          grid = addDeadEnds(grid, settings.deadEndFactor, start, end);
          console.log('Added dead ends:', settings.deadEndFactor);
        }
        
        if (settings.obstacleEnabled && settings.obstacleCount > 0) {
          grid = addObstacles(grid, settings.obstacleCount, start, end);
          console.log('Added obstacles');
        }
        
        portals = [];
        if (settings.portalEnabled && settings.portalCount > 0) {
          const result = addPortals(grid, settings.portalCount, start, end);
          grid = result.grid;
          portals = result.portals;
          console.log('Added portals:', portals.length);
        }
        
        solutionPath = solveMazeBFS(grid, start, end);
        console.log('Solution path length:', solutionPath.length);
        
        attempts++;
        if (solutionPath.length === 0) {
          console.warn('No valid path found, regenerating maze...');
        }
      } while (solutionPath.length === 0 && attempts < maxAttempts);
      
      if (solutionPath.length === 0) {
        console.error('Failed to generate a solvable maze after', maxAttempts, 'attempts');
        setGameMessage('生成迷宫失败，请重试');
        return;
      }
      
      const maze: MazeState = {
        grid,
        width,
        height,
        start,
        end,
        player: start,
        isCompleted: false,
        solutionPath,
        portals,
      };

      setGameState(prev => ({
        ...prev,
        maze,
        difficulty: settings,
        isPlaying: true,
        isPaused: false,
        elapsedTime: 0,
        steps: 0,
        hintsUsed: 0,
      }));
      setGameMessage('');
      setShowHint(false);
      console.log('Game started successfully');
    } catch (error) {
      console.error('Error starting game:', error);
      setGameMessage('启动游戏失败，请检查控制台');
    }
  }, [gameState.difficulty]);

  const togglePause = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      isPaused: !prev.isPaused,
    }));
  }, []);

  const useHint = useCallback(() => {
    if (!gameState.difficulty.hintEnabled || gameState.hintsUsed >= gameState.difficulty.hintCount) {
      return;
    }

    setGameState(prev => ({
      ...prev,
      hintsUsed: prev.hintsUsed + 1,
    }));
    setShowHint(true);
    setGameMessage('💡 提示：显示最佳路径');
    playSound('hint');

    setTimeout(() => {
      setShowHint(false);
    }, 5000);
  }, [gameState.difficulty.hintEnabled, gameState.difficulty.hintCount, gameState.hintsUsed, playSound]);

  const restartGame = useCallback(() => {
    if (gameMode === 'levels' && currentLevel !== null) {
      const level = levels.find(l => l.id === currentLevel);
      if (level) {
        startGame(level.difficulty);
        return;
      }
    }
    startGame();
  }, [startGame, gameMode, currentLevel, levels]);

  const handleDifficultyChange = useCallback((newSettings: DifficultySettings) => {
    setGameState(prev => ({
      ...prev,
      difficulty: newSettings,
    }));
  }, []);

  const handleLevelSelect = useCallback((level: Level) => {
    setCurrentLevel(level.id);
    setShowLevelSelect(false);
    startGame(level.difficulty);
  }, [startGame]);

  const handleSoundToggle = useCallback(() => {
    const enabled = toggleSound();
    setGameMessage(enabled ? '🔊 音效已开启' : '🔇 音效已关闭');
    setTimeout(() => setGameMessage(''), 2000);
  }, [toggleSound]);

  const handleNextLevel = useCallback(() => {
    if (gameMode === 'levels' && currentLevel !== null) {
      const nextLevel = levels.find(l => l.id === currentLevel + 1);
      if (nextLevel && nextLevel.unlocked) {
        setCurrentLevel(nextLevel.id);
        startGame(nextLevel.difficulty);
      }
    }
  }, [gameMode, currentLevel, levels, startGame]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2 drop-shadow-lg">
            🌀 迷宫游戏
          </h1>
          <p className="text-white/80">
            探索无尽迷宫，挑战你的智慧！
          </p>
          
          <div className="flex justify-center gap-4 mt-4">
            <button
              onClick={() => { 
                setGameMode('freeplay'); 
                setCurrentLevel(null);
                setGameState(prev => ({
                  ...prev,
                  maze: null,
                  isPlaying: false,
                  isPaused: false,
                  elapsedTime: 0,
                  steps: 0,
                  hintsUsed: 0,
                }));
                setGameMessage('');
              }}
              className={`px-4 py-2 rounded-full font-medium transition-all ${
                gameMode === 'freeplay'
                  ? 'bg-white text-indigo-600 shadow-lg'
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              🎮 自由模式
            </button>
            <button
              onClick={() => setShowLevelSelect(true)}
              className={`px-4 py-2 rounded-full font-medium transition-all ${
                gameMode === 'levels'
                  ? 'bg-white text-indigo-600 shadow-lg'
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              🏰 关卡模式
            </button>
            <button
              onClick={handleSoundToggle}
              className={`px-4 py-2 rounded-full font-medium transition-all ${
                isSoundEnabled()
                  ? 'bg-white text-indigo-600 shadow-lg'
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              {isSoundEnabled() ? '🔊' : '🔇'}
            </button>
            <button
              onClick={() => setUseSimpleMaze(!useSimpleMaze)}
              className={`px-4 py-2 rounded-full font-medium transition-all ${
                useSimpleMaze
                  ? 'bg-white text-indigo-600 shadow-lg'
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              {useSimpleMaze ? '🎮' : '🖼️'}
            </button>
          </div>
        </header>

        {gameMessage && (
          <div className={`bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-4 mb-6 text-center ${getAnimationClass()}`}>
            <p className="text-xl font-bold text-gray-800">{gameMessage}</p>
          </div>
        )}

        {gameMode === 'levels' && currentLevel !== null && (
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-4 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm text-gray-500">当前关卡</span>
                <h3 className="text-xl font-bold text-gray-800">
                  第 {currentLevel} 关 - {levels.find(l => l.id === currentLevel)?.name}
                </h3>
              </div>
              <div className="flex gap-1">
                {[1, 2, 3].map((star) => (
                  <span
                    key={star}
                    className={`text-2xl ${
                      (levels.find(l => l.id === currentLevel)?.stars ?? 0) >= star ? 'text-yellow-400' : 'text-gray-300'
                    }`}
                  >
                    ⭐
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-6 mb-6">
          {gameState.maze ? (
            useSimpleMaze ? (
              <SimpleMazeCanvas
                maze={gameState.maze}
                fogRange={gameState.difficulty.fogMode ? gameState.difficulty.fogRange : 0}
                showPath={showHint}
              />
            ) : (
              <MazeCanvas
                maze={gameState.maze}
                fogRange={gameState.difficulty.fogMode ? gameState.difficulty.fogRange : 0}
                showPath={showHint}
              />
            )
          ) : (
            <div className="flex items-center justify-center h-96 bg-gray-100 rounded-xl">
              <div className="text-gray-400 text-center">
                <div className="text-6xl mb-4">🏠</div>
                <p>点击"开始游戏"生成迷宫</p>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-4 mb-6">
          <ControlPanel
            isPlaying={gameState.isPlaying}
            isPaused={gameState.isPaused}
            hintsRemaining={Math.max(0, gameState.difficulty.hintCount - gameState.hintsUsed)}
            onStart={startGame}
            onPause={togglePause}
            onResume={togglePause}
            onHint={useHint}
            onRestart={restartGame}
            onSettings={() => setShowDifficultyModal(true)}
          />
          
          {gameState.maze?.isCompleted && gameMode === 'levels' && currentLevel !== null && (
            <div className="mt-3 flex justify-center">
              <button
                onClick={handleNextLevel}
                className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-medium hover:from-green-600 hover:to-emerald-700 transition-all transform hover:scale-105 shadow-lg"
              >
                ➡️ 下一关
              </button>
            </div>
          )}
        </div>

        <footer className="text-center mt-8 text-white/60 text-sm">
          使用 ↑ ↓ ← → 或 WASD 键控制移动
        </footer>
      </div>

      <DifficultyModal
        isOpen={showDifficultyModal}
        currentSettings={gameState.difficulty}
        onClose={() => setShowDifficultyModal(false)}
        onSave={handleDifficultyChange}
      />

      {showLevelSelect && (
        <LevelSelect
          levels={levels}
          currentLevel={currentLevel}
          onSelectLevel={handleLevelSelect}
          onClose={() => setShowLevelSelect(false)}
        />
      )}
    </div>
  );
}

export default App;
