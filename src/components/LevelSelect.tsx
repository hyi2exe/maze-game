import React from 'react';
import { Level } from '../types/levels';

interface LevelSelectProps {
  levels: Level[];
  currentLevel: number | null;
  onSelectLevel: (level: Level) => void;
  onClose: () => void;
}

const LevelSelect: React.FC<LevelSelectProps> = ({ levels, currentLevel, onSelectLevel, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">🏰 选择关卡</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl transition-colors"
            >
              ✕
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {levels.map((level) => (
              <div
                key={level.id}
                onClick={() => level.unlocked && onSelectLevel(level)}
                className={`relative p-4 rounded-xl border-2 transition-all ${
                  level.unlocked
                    ? currentLevel === level.id
                      ? 'border-indigo-500 bg-indigo-50 cursor-pointer hover:shadow-lg'
                      : 'border-gray-200 bg-gray-50 cursor-pointer hover:border-indigo-300 hover:bg-indigo-50'
                    : 'border-gray-200 bg-gray-100 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-gray-800">第 {level.id} 关</span>
                  {!level.unlocked && (
                    <span className="text-2xl">🔒</span>
                  )}
                </div>
                <h3 className="text-lg font-semibold text-gray-700 mb-1">{level.name}</h3>
                <p className="text-sm text-gray-500 mb-3">{level.description}</p>
                
                <div className="flex items-center justify-between">
                  <div className="flex gap-1">
                    {[1, 2, 3].map((star) => (
                      <span
                        key={star}
                        className={`text-xl ${
                          level.stars >= star ? 'text-yellow-400' : 'text-gray-300'
                        }`}
                      >
                        ⭐
                      </span>
                    ))}
                  </div>
                  <div className="text-xs text-gray-400">
                    {level.difficulty.width}×{level.difficulty.height}
                  </div>
                </div>

                {level.unlocked && (
                  <div className="absolute inset-0 flex items-center justify-center bg-indigo-500/0 hover:bg-indigo-500/10 rounded-xl transition-colors">
                    <span className="opacity-0 hover:opacity-100 text-white font-bold transition-opacity">
                      开始挑战
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>

          <button
            onClick={onClose}
            className="w-full mt-6 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            返回
          </button>
        </div>
      </div>
    </div>
  );
};

export default LevelSelect;
