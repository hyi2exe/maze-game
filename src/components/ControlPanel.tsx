import React from 'react';

interface ControlPanelProps {
  isPlaying: boolean;
  isPaused: boolean;
  hintsRemaining: number;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onHint: () => void;
  onRestart: () => void;
  onSettings: () => void;
}

const ControlPanel: React.FC<ControlPanelProps> = ({
  isPlaying,
  isPaused,
  hintsRemaining,
  onStart,
  onPause,
  onResume,
  onHint,
  onRestart,
  onSettings,
}) => {
  return (
    <div className="flex flex-wrap gap-3 justify-center">
      {!isPlaying ? (
        <button
          onClick={onStart}
          className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-medium hover:from-green-600 hover:to-emerald-700 transition-all transform hover:scale-105 shadow-lg flex items-center gap-2"
        >
          <span className="text-xl">🎯</span>
          开始游戏
        </button>
      ) : isPaused ? (
        <button
          onClick={onResume}
          className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-medium hover:from-green-600 hover:to-emerald-700 transition-all transform hover:scale-105 shadow-lg flex items-center gap-2"
        >
          <span className="text-xl">▶️</span>
          继续游戏
        </button>
      ) : (
        <button
          onClick={onPause}
          className="px-6 py-3 bg-gradient-to-r from-yellow-500 to-orange-600 text-white rounded-xl font-medium hover:from-yellow-600 hover:to-orange-700 transition-all transform hover:scale-105 shadow-lg flex items-center gap-2"
        >
          <span className="text-xl">⏸️</span>
          暂停游戏
        </button>
      )}

      <button
        onClick={onSettings}
        className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-indigo-700 transition-all transform hover:scale-105 shadow-lg flex items-center gap-2"
      >
        <span className="text-xl">⚙️</span>
        难度设置
      </button>

      {isPlaying && hintsRemaining > 0 && (
        <button
          onClick={onHint}
          className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl font-medium hover:from-purple-600 hover:to-pink-700 transition-all transform hover:scale-105 shadow-lg flex items-center gap-2"
        >
          <span className="text-xl">💡</span>
          获取提示 ({hintsRemaining})
        </button>
      )}

      {isPlaying && (
        <button
          onClick={onRestart}
          className="px-6 py-3 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-xl font-medium hover:from-red-600 hover:to-rose-700 transition-all transform hover:scale-105 shadow-lg flex items-center gap-2"
        >
          <span className="text-xl">🔄</span>
          重新开始
        </button>
      )}
    </div>
  );
};

export default ControlPanel;
