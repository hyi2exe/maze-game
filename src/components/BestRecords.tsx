import React from 'react';
import { DifficultyPreset } from '../types';

interface BestRecordsProps {
  records: Record<DifficultyPreset, { time: number; steps: number }>;
}

const BestRecords: React.FC<BestRecordsProps> = ({ records }) => {
  const formatTime = (seconds: number): string => {
    if (seconds <= 0) return '--:--';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const presetLabels: Record<DifficultyPreset, { label: string; color: string }> = {
    easy: { label: '简单', color: 'from-green-400 to-green-600' },
    medium: { label: '中等', color: 'from-yellow-400 to-yellow-600' },
    hard: { label: '困难', color: 'from-orange-400 to-orange-600' },
    expert: { label: '专家', color: 'from-red-400 to-red-600' },
    hell: { label: '炼狱', color: 'from-purple-400 to-purple-600' },
    nightmare: { label: '噩梦', color: 'from-pink-400 to-pink-600' },
    custom: { label: '自定义', color: 'from-gray-400 to-gray-600' },
  };

  return (
    <div>
      <h2 className="text-xl font-semibold text-gray-800 mb-4">📊 最佳记录</h2>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {(Object.keys(presetLabels) as DifficultyPreset[]).map((preset) => {
          const record = records[preset];
          const labelInfo = presetLabels[preset];
          
          return (
            <div
              key={preset}
              className={`bg-gradient-to-br ${labelInfo.color} rounded-xl p-3 text-center text-white shadow-lg`}
            >
              <div className="text-sm opacity-80">{labelInfo.label}</div>
              <div className="text-lg font-bold font-mono">
                {formatTime(record.time)}
              </div>
              <div className="text-xs opacity-80">{record.steps} 步</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BestRecords;
