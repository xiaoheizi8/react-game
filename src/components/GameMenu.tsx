// 游戏菜单组件
import { useGameStore } from '../store/gameStore';

export function GameMenu() {
  const { setGameState, highScore } = useGameStore();

  const handleStart = () => {
    setGameState('playing');
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gradient-to-b from-orange-400 to-yellow-300 z-50">
      <div className="text-center space-y-8 p-8 bg-white/90 rounded-3xl shadow-2xl max-w-md">
        <div className="text-8xl animate-bounce">🐻</div>
        
        <h1 className="text-5xl font-bold text-orange-600">
          倒霉熊跑酷
        </h1>
        
        <div className="text-lg text-gray-700 space-y-2">
          <p>🎮 按空格键跳跃</p>
          <p>⬇️ 按Shift键滑铲</p>
          <p>🪙 收集金币获得高分</p>
          <p>🛡️ 使用道具提升能力</p>
        </div>
        
        {highScore > 0 && (
          <div className="text-2xl font-semibold text-purple-600">
            最高分: {highScore}
          </div>
        )}
        
        <button
          onClick={handleStart}
          className="px-12 py-4 bg-gradient-to-r from-orange-500 to-yellow-500 text-white text-2xl font-bold rounded-full shadow-lg hover:scale-110 transition-transform duration-200"
        >
          开始游戏
        </button>
        
        <div className="text-sm text-gray-500">
          © 2025 倒霉熊跑酷
        </div>
      </div>
    </div>
  );
}
