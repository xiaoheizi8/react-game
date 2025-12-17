// 游戏HUD组件
import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { soundManager } from '../utils/soundManager';
import { UnluckyGauge } from './UnluckyGauge';
import { TasksPanel } from './TasksPanel';

export function GameHUD() {
  const { stats, powerUps, soundEnabled, toggleSound, setGameState, currency } = useGameStore();
  const [showTasksPanel, setShowTasksPanel] = useState(false);

  const handlePause = () => {
    setGameState('paused');
  };

  const handleToggleSound = () => {
    toggleSound();
    soundManager.setEnabled(!soundEnabled);
  };

  const handleOpenTasks = () => {
    setShowTasksPanel(true);
    setGameState('paused'); // 打开任务面板时暂停游戏
  };

  const handleCloseTasks = () => {
    setShowTasksPanel(false);
    setGameState('playing'); // 关闭任务面板时恢复游戏
  };

  const getLaneIndicator = () => {
    const lanes = ['left', 'center', 'right'];
    return lanes.map((lane) => (
      <div
        key={lane}
        className={`w-2 h-8 rounded-full transition-all ${
          stats.currentLane === lane ? 'bg-blue-500' : 'bg-gray-300'
        }`}
      />
    ));
  };

  return (
    <div className="fixed top-0 left-0 right-0 p-2 md:p-4 flex justify-between items-start z-40 pointer-events-none">
      {/* 左侧信息 */}
      <div className="space-y-2 pointer-events-auto">
        <div className="bg-white/90 rounded-2xl p-3 md:p-4 shadow-lg space-y-2">
          <div className="flex items-center gap-2 text-xl md:text-2xl font-bold text-orange-600">
            <span>🏆</span>
            <span>{stats.score}</span>
          </div>
          
          <div className="flex items-center gap-2 text-sm md:text-lg">
            <span>🪙</span>
            <span className="font-semibold text-yellow-600">{stats.coins}</span>
          </div>
          
          <div className="flex items-center gap-2 text-sm md:text-lg">
            <span>💖</span>
            <div className="flex gap-1">
              {/* 显示当前血量 */}
              {Array.from({ length: stats.maxHealth }).map((_, i) => (
                <span key={i} className={i < stats.health ? 'text-red-500' : 'text-gray-300'}>
                  {i < stats.health ? '❤️' : '🤍'}
                </span>
              ))}
            </div>
            <span className="text-xs text-gray-500">x{stats.lives}</span>
          </div>
          
          {stats.combo > 0 && (
            <div className="flex items-center gap-2 text-sm md:text-lg animate-pulse">
              <span>🔥</span>
              <span className="font-bold text-orange-500">
                连击 x{stats.combo}
              </span>
            </div>
          )}
          
          {stats.multiplier > 1 && (
            <div className="flex items-center gap-2 text-sm md:text-lg">
              <span>⚡</span>
              <span className="font-bold text-purple-600">
                {stats.multiplier}x 倍增
              </span>
            </div>
          )}
        </div>

        {/* 倒霉值显示 */}
        <UnluckyGauge />

        {/* 跑道指示器 */}
        <div className="bg-white/90 rounded-2xl p-3 shadow-lg">
          <div className="text-xs text-gray-600 mb-2 text-center">跑道</div>
          <div className="flex gap-2 justify-center">
            {getLaneIndicator()}
          </div>
          <div className="text-xs text-center mt-2">
            {stats.currentLayer === 'air' ? '🪂 空中' : '🏃 地面'}
          </div>
        </div>

        {/* 段落进度 */}
        <div className="bg-white/90 rounded-2xl p-3 shadow-lg">
          <div className="text-xs text-gray-600 mb-1">段落进度</div>
          <div className="relative w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-500 to-purple-500"
              style={{ width: `${(stats.segmentProgress % 1200) / 12}%` }}
            />
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {Math.floor(stats.segmentProgress)}m / 1200m
          </div>
        </div>
      </div>

      {/* 右侧控制 */}
      <div className="space-y-2">
        {/* 货币显示 */}
        <div className="bg-white/90 rounded-2xl p-2 md:p-3 shadow-lg pointer-events-auto">
          <div className="flex gap-2 text-sm flex-wrap">
            <div className="flex items-center gap-1">
              <span>🔩</span>
              <span className="font-bold text-gray-600">{currency.screws}</span>
            </div>
            <div className="flex items-center gap-1">
              <span>🍯</span>
              <span className="font-bold text-orange-600">{currency.honey}</span>
            </div>
            <div className="flex items-center gap-1">
              <span>⚡</span>
              <span className="font-bold text-purple-600">{currency.passivePoints}</span>
            </div>
          </div>
        </div>

        {/* 道具栏 */}
        <div className="bg-white/90 rounded-2xl p-2 md:p-3 shadow-lg pointer-events-auto">
          <div className="text-xs font-semibold text-gray-600 text-center mb-1">
            道具
          </div>
          <div className="flex gap-2">
            {powerUps.map((powerUp) => (
              <div
                key={powerUp.type}
                className={`text-2xl md:text-3xl transition-all duration-300 ${
                  powerUp.active ? 'scale-125 animate-pulse' : 'opacity-50'
                }`}
              >
                {powerUp.emoji}
              </div>
            ))}
          </div>
        </div>

        {/* 按钮 */}
        <div className="flex gap-2">
          <button
            onClick={handleOpenTasks}
            className="bg-white/90 rounded-xl p-2 md:p-3 shadow-lg hover:scale-110 transition-transform pointer-events-auto"
          >
            <span className="text-xl md:text-2xl">📋</span>
          </button>
          
          <button
            onClick={handleToggleSound}
            className="bg-white/90 rounded-xl p-2 md:p-3 shadow-lg hover:scale-110 transition-transform pointer-events-auto"
          >
            <span className="text-xl md:text-2xl">{soundEnabled ? '🔊' : '🔇'}</span>
          </button>
          
          <button
            onClick={handlePause}
            className="bg-white/90 rounded-xl p-2 md:p-3 shadow-lg hover:scale-110 transition-transform pointer-events-auto"
          >
            <span className="text-xl md:text-2xl">⏸️</span>
          </button>
        </div>
      </div>
      
      {/* 任务面板 */}
      <TasksPanel isOpen={showTasksPanel} onClose={handleCloseTasks} />
    </div>
  );
}
