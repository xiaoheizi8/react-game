// 游戏结束组件
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/gameStore';

export function GameOver() {
  const navigate = useNavigate();
  const { stats, highScore, resetGame } = useGameStore();

  const handleRestart = () => {
    resetGame();
    window.location.reload();
  };

  const handleMenu = () => {
    resetGame();
    navigate('/');
  };

  const isNewHighScore = stats.score === highScore && stats.score > 0;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
      <div className="text-center space-y-6 p-8 bg-gradient-to-b from-orange-400 to-yellow-300 rounded-3xl shadow-2xl max-w-md">
        <div className="text-7xl">😢</div>
        
        <h2 className="text-4xl font-bold text-white">
          游戏结束
        </h2>
        
        {isNewHighScore && (
          <div className="text-2xl font-bold text-yellow-200 animate-bounce">
            🎉 新纪录！🎉
          </div>
        )}
        
        <div className="bg-white/90 rounded-2xl p-6 space-y-4">
          <div className="text-3xl font-bold text-orange-600">
            得分: {stats.score}
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-lg">
            <div className="space-y-1">
              <div className="text-gray-600">金币</div>
              <div className="font-semibold text-yellow-600">
                🪙 {stats.coins}
              </div>
            </div>
            
            <div className="space-y-1">
              <div className="text-gray-600">距离</div>
              <div className="font-semibold text-blue-600">
                📏 {stats.distance}m
              </div>
            </div>
            
            <div className="space-y-1">
              <div className="text-gray-600">最高连击</div>
              <div className="font-semibold text-purple-600">
                🔥 {stats.combo}
              </div>
            </div>
            
            <div className="space-y-1">
              <div className="text-gray-600">最高分</div>
              <div className="font-semibold text-green-600">
                🏆 {highScore}
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex gap-4 justify-center">
          <button
            onClick={handleRestart}
            className="px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xl font-bold rounded-full shadow-lg hover:scale-110 transition-transform duration-200"
          >
            再来一次
          </button>
          
          <button
            onClick={handleMenu}
            className="px-8 py-3 bg-gradient-to-r from-gray-500 to-gray-600 text-white text-xl font-bold rounded-full shadow-lg hover:scale-110 transition-transform duration-200"
          >
            返回首页
          </button>
        </div>
      </div>
    </div>
  );
}
