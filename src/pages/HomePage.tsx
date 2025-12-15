// 首页组件
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/gameStore';

export function HomePage() {
  const navigate = useNavigate();
  const { highScore, currency, resetGame } = useGameStore();

  const handleStartGame = () => {
    resetGame();
    navigate('/game');
  };

  const handleShop = () => {
    navigate('/shop');
  };

  const handleAchievements = () => {
    navigate('/achievements');
  };

  const handleGuide = () => {
    navigate('/guide');
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gradient-to-b from-orange-400 to-yellow-300 p-4">
      <div className="text-center space-y-6 md:space-y-8 p-6 md:p-8 bg-white/90 rounded-3xl shadow-2xl max-w-md w-full">
        <div className="text-6xl md:text-8xl animate-bounce">🐻</div>
        
        <h1 className="text-4xl md:text-5xl font-bold text-orange-600">
          倒霉熊跑酷
        </h1>
        
        <div className="text-sm md:text-lg text-gray-700 space-y-2">
          <p>🎮 空格/上滑 - 跳跃</p>
          <p>⬇️ Shift/下滑 - 滑铲</p>
          <p>⬅️➡️ 左右滑动 - 切换跑道</p>
          <p>🪙 收集金币获得高分</p>
          <p>😱 注意倒霉值！</p>
        </div>
        
        {/* 货币显示 */}
        <div className="flex justify-center gap-3 text-base md:text-lg">
          <div className="bg-gradient-to-r from-yellow-400 to-orange-400 rounded-xl px-4 py-2 shadow-md">
            <span className="font-bold text-white">🪙 {currency.coins}</span>
          </div>
          <div className="bg-gradient-to-r from-gray-400 to-gray-600 rounded-xl px-4 py-2 shadow-md">
            <span className="font-bold text-white">🔩 {currency.screws}</span>
          </div>
          <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-xl px-4 py-2 shadow-md">
            <span className="font-bold text-white">🍯 {currency.honey}</span>
          </div>
        </div>
        
        {highScore > 0 && (
          <div className="text-xl md:text-2xl font-semibold text-purple-600">
            最高分: {highScore}
          </div>
        )}
        
        <div className="space-y-3">
          <button
            onClick={handleStartGame}
            className="w-full px-8 md:px-12 py-3 md:py-4 bg-gradient-to-r from-orange-500 to-yellow-500 text-white text-xl md:text-2xl font-bold rounded-full shadow-lg hover:scale-110 transition-transform duration-200"
          >
            开始游戏
          </button>
          
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={handleShop}
              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-sm md:text-base font-bold rounded-full shadow-lg hover:scale-105 transition-transform"
            >
              🏪 商店
            </button>
            
            <button
              onClick={handleAchievements}
              className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-sm md:text-base font-bold rounded-full shadow-lg hover:scale-105 transition-transform"
            >
              🏆 成就
            </button>
            
            <button
              onClick={handleGuide}
              className="px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-sm md:text-base font-bold rounded-full shadow-lg hover:scale-105 transition-transform"
            >
              📖 指南
            </button>
          </div>
        </div>
        
        <div className="text-xs md:text-sm text-gray-500">
          © 2025 倒霉熊跑酷
        </div>
      </div>
    </div>
  );
}
