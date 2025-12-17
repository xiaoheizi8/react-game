// 成就页面组件
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/gameStore';

export function AchievementsPage() {
  const navigate = useNavigate();
  const achievements = useGameStore((state) => state.achievements);

  const handleBack = () => {
    navigate('/');
  };

  const completedCount = achievements.filter((a) => a.completed).length;
  const totalCount = achievements.length;
  const completionRate = Math.floor((completedCount / totalCount) * 100);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gradient-to-b from-purple-400 to-pink-300 p-4 overflow-y-auto">
      <div className="bg-white/95 rounded-3xl shadow-2xl max-w-2xl w-full my-8">
        <div className="p-6 space-y-6">
          {/* 标题 */}
          <div className="text-center">
            <h2 className="text-4xl font-bold text-purple-600 mb-2">🏆 成就系统</h2>
            <div className="text-lg text-gray-700">
              完成度: {completedCount}/{totalCount} ({completionRate}%)
            </div>
            <div className="relative w-full h-3 bg-gray-200 rounded-full overflow-hidden mt-2">
              <div
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-purple-500 to-pink-500"
                style={{ width: `${completionRate}%` }}
              />
            </div>
          </div>

          {/* 成就列表 */}
          <div className="space-y-3">
            {achievements.map((achievement) => {
              const progress = Math.min(
                (achievement.current / achievement.target) * 100,
                100
              );

              return (
                <div
                  key={achievement.id}
                  className={`rounded-2xl p-4 shadow-lg border-2 ${
                    achievement.completed
                      ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-400'
                      : 'bg-gradient-to-r from-gray-50 to-gray-100 border-gray-300'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold text-gray-800">
                          {achievement.title}
                        </h3>
                        {achievement.completed && (
                          <span className="text-2xl">✅</span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">
                        {achievement.description}
                      </p>
                    </div>
                  </div>

                  {/* 进度条 */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>进度</span>
                      <span>
                        {achievement.current} / {achievement.target}
                      </span>
                    </div>
                    <div className="relative w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`absolute top-0 left-0 h-full ${
                          achievement.completed
                            ? 'bg-gradient-to-r from-yellow-400 to-orange-400'
                            : 'bg-gradient-to-r from-blue-400 to-purple-400'
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {achievement.completed && (
                    <div className="mt-2 text-center text-sm font-semibold text-orange-600">
                      🎉 已完成！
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
