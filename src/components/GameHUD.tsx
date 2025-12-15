// 游戏HUD组件
import { useGameStore } from '../store/gameStore';
import { soundManager } from '../utils/soundManager';

export function GameHUD() {
  const { stats, powerUps, soundEnabled, toggleSound, setGameState } = useGameStore();

  const handlePause = () => {
    setGameState('paused');
  };

  const handleToggleSound = () => {
    toggleSound();
    soundManager.setEnabled(!soundEnabled);
  };

  return (
    <div className="fixed top-0 left-0 right-0 p-4 flex justify-between items-start z-40 pointer-events-none">
      {/* 左侧信息 */}
      <div className="bg-white/90 rounded-2xl p-4 shadow-lg space-y-2 pointer-events-auto">
        <div className="flex items-center gap-2 text-2xl font-bold text-orange-600">
          <span>🏆</span>
          <span>{stats.score}</span>
        </div>
        
        <div className="flex items-center gap-2 text-lg">
          <span>🪙</span>
          <span className="font-semibold text-yellow-600">{stats.coins}</span>
        </div>
        
        <div className="flex items-center gap-2 text-lg">
          <span>❤️</span>
          <span className="font-semibold text-red-600">
            {'❤️'.repeat(stats.lives)}
          </span>
        </div>
        
        {stats.combo > 0 && (
          <div className="flex items-center gap-2 text-lg animate-pulse">
            <span>🔥</span>
            <span className="font-bold text-orange-500">
              连击 x{stats.combo}
            </span>
          </div>
        )}
        
        {stats.multiplier > 1 && (
          <div className="flex items-center gap-2 text-lg">
            <span>⚡</span>
            <span className="font-bold text-purple-600">
              {stats.multiplier}x 倍增
            </span>
          </div>
        )}
      </div>

      {/* 右侧控制 */}
      <div className="space-y-2">
        {/* 道具栏 */}
        <div className="bg-white/90 rounded-2xl p-3 shadow-lg space-y-2 pointer-events-auto">
          <div className="text-sm font-semibold text-gray-600 text-center">
            道具
          </div>
          <div className="flex gap-2">
            {powerUps.map((powerUp) => (
              <div
                key={powerUp.type}
                className={`text-3xl transition-all duration-300 ${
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
            onClick={handleToggleSound}
            className="bg-white/90 rounded-xl p-3 shadow-lg hover:scale-110 transition-transform pointer-events-auto"
          >
            <span className="text-2xl">{soundEnabled ? '🔊' : '🔇'}</span>
          </button>
          
          <button
            onClick={handlePause}
            className="bg-white/90 rounded-xl p-3 shadow-lg hover:scale-110 transition-transform pointer-events-auto"
          >
            <span className="text-2xl">⏸️</span>
          </button>
        </div>
      </div>
    </div>
  );
}
