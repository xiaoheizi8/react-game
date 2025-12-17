// 商店页面组件
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/gameStore';

export function ShopPage() {
  const navigate = useNavigate();
  const { currency, upgrades, upgradeSkill } = useGameStore();

  const handleUpgrade = (id: string) => {
    const success = upgradeSkill(id);
    if (!success) {
      alert('金币不足或已达最高等级！');
    }
  };

  const handleBack = () => {
    navigate('/');
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gradient-to-b from-orange-400 to-yellow-300 p-4 overflow-y-auto">
      <div className="bg-white/95 rounded-3xl shadow-2xl max-w-2xl w-full my-8">
        <div className="p-6 space-y-6">
          {/* 标题 */}
          <div className="text-center">
            <h2 className="text-4xl font-bold text-orange-600 mb-2">🏪 商店</h2>
            <div className="flex justify-center gap-4 text-lg">
              <div className="bg-gradient-to-r from-yellow-400 to-orange-400 rounded-xl px-4 py-2">
                <span className="text-white font-bold">🪙 {currency.coins}</span>
              </div>
              <div className="bg-gradient-to-r from-gray-400 to-gray-600 rounded-xl px-4 py-2">
                <span className="text-white font-bold">🔩 {currency.screws}</span>
              </div>
              <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-xl px-4 py-2">
                <span className="text-white font-bold">🍯 {currency.honey}</span>
              </div>
            </div>
          </div>

          {/* 升级列表 */}
          <div className="space-y-3">
            {upgrades.map((upgrade) => {
              const cost = upgrade.cost * (upgrade.level + 1);
              const isMaxLevel = upgrade.level >= upgrade.maxLevel;
              const canAfford = currency.coins >= cost;

              return (
                <div
                  key={upgrade.id}
                  className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-2xl p-4 shadow-lg border-2 border-orange-200"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-800">
                        {upgrade.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {upgrade.description}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-500">
                        等级 {upgrade.level}/{upgrade.maxLevel}
                      </div>
                    </div>
                  </div>

                  {/* 进度条 */}
                  <div className="relative w-full h-2 bg-gray-200 rounded-full overflow-hidden mb-3">
                    <div
                      className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-500 to-purple-500"
                      style={{
                        width: `${(upgrade.level / upgrade.maxLevel) * 100}%`,
                      }}
                    />
                  </div>

                  {/* 升级按钮 */}
                  {!isMaxLevel ? (
                    <button
                      onClick={() => handleUpgrade(upgrade.id)}
                      disabled={!canAfford}
                      className={`w-full py-2 rounded-xl font-bold text-white transition-all ${
                        canAfford
                          ? 'bg-gradient-to-r from-green-500 to-emerald-500 hover:scale-105'
                          : 'bg-gray-400 cursor-not-allowed'
                      }`}
                    >
                      {canAfford ? (
                        <>升级 (🪙 {cost})</>
                      ) : (
                        <>金币不足 (需要 {cost})</>
                      )}
                    </button>
                  ) : (
                    <div className="w-full py-2 rounded-xl font-bold text-center bg-gradient-to-r from-yellow-400 to-orange-400 text-white">
                      ✨ 已满级
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* 返回按钮 */}
          <button
            onClick={handleBack}
            className="w-full py-3 bg-gradient-to-r from-gray-500 to-gray-600 text-white text-xl font-bold rounded-full shadow-lg hover:scale-105 transition-transform"
          >
            返回首页
          </button>
        </div>
      </div>
    </div>
  );
}
