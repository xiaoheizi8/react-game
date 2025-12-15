// 成就系统组件
import { useGameStore } from '../store/gameStore';

export function Achievements() {
  const { achievements } = useGameStore();

  return (
    <div className="fixed bottom-4 left-4 bg-white/90 rounded-2xl p-4 shadow-lg max-w-sm z-30">
      <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
        <span>🏅</span>
        <span>成就</span>
      </h3>
      
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {achievements.map((achievement) => (
          <div
            key={achievement.id}
            className={`p-3 rounded-xl transition-all duration-300 ${
              achievement.completed
                ? 'bg-gradient-to-r from-yellow-200 to-orange-200'
                : 'bg-gray-100'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <div className="font-semibold text-sm text-gray-800">
                {achievement.title}
              </div>
              {achievement.completed && (
                <span className="text-xl">✅</span>
              )}
            </div>
            
            <div className="text-xs text-gray-600 mb-2">
              {achievement.description}
            </div>
            
            <div className="relative w-full h-2 bg-gray-300 rounded-full overflow-hidden">
              <div
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-orange-500 to-yellow-500 transition-all duration-500"
                style={{
                  width: `${Math.min(
                    (achievement.current / achievement.target) * 100,
                    100
                  )}%`,
                }}
              />
            </div>
            
            <div className="text-xs text-gray-500 mt-1 text-right">
              {achievement.current} / {achievement.target}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
