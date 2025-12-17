// 暂停菜单组件
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/gameStore';

export function PauseMenu() {
  const navigate = useNavigate();
  const { setGameState, resetGame } = useGameStore();

  const handleResume = () => {
    setGameState('playing');
  };

  const handleMenu = () => {
    resetGame();
    navigate('/');
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
      <div className="text-center space-y-6 p-8 bg-white/95 rounded-3xl shadow-2xl max-w-md">
        <div className="text-6xl">⏸️</div>
        
        <h2 className="text-3xl font-bold text-gray-800">
          游戏暂停
        </h2>
        
        <div className="text-lg text-gray-600 space-y-2">
          <p>🎮 按空格键跳跃</p>
          <p>⬇️ 按Shift键滑铲</p>
          <p>🪙 收集金币获得高分</p>
        </div>
        
        <div className="flex flex-col gap-3">
          <button
            onClick={handleResume}
            className="px-10 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xl font-bold rounded-full shadow-lg hover:scale-110 transition-transform duration-200"
          >
            继续游戏
          </button>
          
          <button
            onClick={handleMenu}
            className="px-10 py-3 bg-gradient-to-r from-gray-500 to-gray-600 text-white text-xl font-bold rounded-full shadow-lg hover:scale-110 transition-transform duration-200"
          >
            返回首页
          </button>
        </div>
      </div>
    </div>
  );
}
