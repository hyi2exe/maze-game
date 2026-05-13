import React from 'react';
import { DifficultySettings, DifficultyPreset, AlgorithmType } from '../types';
import { applyPreset, calculateDifficultyScore, getDifficultyLevel } from '../utils/difficultyUtils';
import { algorithms } from '../algorithms';

interface DifficultyModalProps {
  isOpen: boolean;
  currentSettings: DifficultySettings;
  onClose: () => void;
  onSave: (settings: DifficultySettings) => void;
}

const DifficultyModal: React.FC<DifficultyModalProps> = ({
  isOpen,
  currentSettings,
  onClose,
  onSave,
}) => {
  const [settings, setSettings] = React.useState<DifficultySettings>(currentSettings);
  const difficultyScore = calculateDifficultyScore(settings);
  const difficultyLevel = getDifficultyLevel(difficultyScore);

  const handlePresetChange = (preset: DifficultyPreset) => {
    setSettings(applyPreset(preset));
  };

  const handleSettingChange = (key: keyof DifficultySettings, value: number | boolean | AlgorithmType) => {
    setSettings(prev => ({
      ...prev,
      [key]: value,
      preset: 'custom',
    }));
  };

  const handleSave = () => {
    onSave(settings);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">⚙️ 难度设置</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl transition-colors"
            >
              ✕
            </button>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">预设难度</label>
            <div className="grid grid-cols-4 gap-2">
              {(['easy', 'medium', 'hard', 'expert'] as DifficultyPreset[]).map(preset => (
                <button
                  key={preset}
                  onClick={() => handlePresetChange(preset)}
                  className={`px-3 py-2 rounded-lg font-medium transition-all ${
                    settings.preset === preset
                      ? 'bg-indigo-500 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {preset === 'easy' && '简单'}
                  {preset === 'medium' && '中等'}
                  {preset === 'hard' && '困难'}
                  {preset === 'expert' && '专家'}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium text-gray-700">综合难度</label>
              <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                difficultyLevel.color === 'green' ? 'bg-green-100 text-green-700' :
                difficultyLevel.color === 'yellow' ? 'bg-yellow-100 text-yellow-700' :
                difficultyLevel.color === 'orange' ? 'bg-orange-100 text-orange-700' :
                'bg-red-100 text-red-700'
              }`}>
                {difficultyLevel.label} ({difficultyScore})
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all ${
                  difficultyLevel.color === 'green' ? 'bg-green-500' :
                  difficultyLevel.color === 'yellow' ? 'bg-yellow-500' :
                  difficultyLevel.color === 'orange' ? 'bg-orange-500' :
                  'bg-red-500'
                }`}
                style={{ width: `${difficultyScore}%` }}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                迷宫尺寸: {settings.width} × {settings.height}
              </label>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-xs text-gray-500">宽度</label>
                  <input
                    type="range"
                    min="5"
                    max="30"
                    value={settings.width}
                    onChange={(e) => handleSettingChange('width', parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-xs text-gray-500">高度</label>
                  <input
                    type="range"
                    min="5"
                    max="30"
                    value={settings.height}
                    onChange={(e) => handleSettingChange('height', parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">生成算法</label>
              <select
                value={settings.algorithm}
                onChange={(e) => handleSettingChange('algorithm', e.target.value as AlgorithmType)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                {Object.entries(algorithms).map(([key, value]) => (
                  <option key={key} value={key}>
                    {value.name} - {value.description}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <label className="block text-sm font-medium text-gray-700">限时挑战</label>
                <span className="text-xs text-gray-500">增加时间压力</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.timeLimited}
                  onChange={(e) => handleSettingChange('timeLimited', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
            {settings.timeLimited && (
              <div className="ml-4">
                <label className="text-xs text-gray-500">时间限制</label>
                <input
                  type="range"
                  min="30"
                  max="300"
                  step="30"
                  value={settings.timeLimit}
                  onChange={(e) => handleSettingChange('timeLimit', parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="text-center text-sm text-gray-600">{settings.timeLimit} 秒</div>
              </div>
            )}

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <label className="block text-sm font-medium text-gray-700">步数限制</label>
                <span className="text-xs text-gray-500">限制移动步数</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.stepLimited}
                  onChange={(e) => handleSettingChange('stepLimited', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
            {settings.stepLimited && (
              <div className="ml-4">
                <label className="text-xs text-gray-500">最大步数</label>
                <input
                  type="range"
                  min="50"
                  max="500"
                  step="50"
                  value={settings.stepLimit}
                  onChange={(e) => handleSettingChange('stepLimit', parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="text-center text-sm text-gray-600">{settings.stepLimit} 步</div>
              </div>
            )}

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <label className="block text-sm font-medium text-gray-700">迷雾模式</label>
                <span className="text-xs text-gray-500">限制可视范围</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.fogMode}
                  onChange={(e) => handleSettingChange('fogMode', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
            {settings.fogMode && (
              <div className="ml-4">
                <label className="text-xs text-gray-500">可视范围</label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={settings.fogRange}
                  onChange={(e) => handleSettingChange('fogRange', parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="text-center text-sm text-gray-600">{settings.fogRange} 格</div>
              </div>
            )}

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <label className="block text-sm font-medium text-gray-700">提示系统</label>
                <span className="text-xs text-gray-500">可使用提示次数</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.hintEnabled}
                  onChange={(e) => handleSettingChange('hintEnabled', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
            {settings.hintEnabled && (
              <div className="ml-4">
                <label className="text-xs text-gray-500">提示次数</label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={settings.hintCount}
                  onChange={(e) => handleSettingChange('hintCount', parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="text-center text-sm text-gray-600">{settings.hintCount} 次</div>
              </div>
            )}
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              取消
            </button>
            <button
              onClick={handleSave}
              className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              应用设置
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DifficultyModal;
