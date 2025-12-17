// 倒霉值显示组件
import { useGameStore } from '../store/gameStore';

export function UnluckyGauge() {
  const { stats, getUnluckyLevel } = useGameStore();
  const unluckyLevel = getUnluckyLevel();

  const getGaugeColor = () => {
    if (unluckyLevel === 'super') return 'from-red-600 to-red-800';
    if (unluckyLevel === 'small') return 'from-orange-500 to-red-500';
    return 'from-green-500 to-yellow-500';
  };

  const getStatusText = () => {
    if (unluckyLevel === 'super') return '超大倒霉！';
    if (unluckyLevel === 'small') return '小倒霉';
    return '正常';
  };

  const getStatusEmoji = () => {
    if (unluckyLevel === 'super') return '😱';
    if (unluckyLevel === 'small') return '😰';
    return '😊';
  };

  return (
    <div className="bg-white/90 rounded-2xl p-3 shadow-lg">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-2xl">{getStatusEmoji()}</span>
        <div className="flex-1">
          <div className="text-xs text-gray-600 mb-1">倒霉值</div>
          <div className="relative w-full h-3 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`absolute top-0 left-0 h-full bg-gradient-to-r ${getGaugeColor()} transition-all duration-300`}
              style={{ width: `${stats.unluckyGauge}%` }}
            />
          </div>
        </div>
        <div className="text-sm font-bold text-gray-700">
          {Math.floor(stats.unluckyGauge)}
        </div>
      </div>
      
      {unluckyLevel !== 'normal' && (
        <div className={`text-xs font-semibold text-center ${
          unluckyLevel === 'super' ? 'text-red-600 animate-pulse' : 'text-orange-600'
        }`}>
          {getStatusText()}
          {unluckyLevel === 'super' && ' (得分×1.5)'}
        </div>
      )}
      
      {stats.perfectJumps > 0 && (
        <div className="text-xs text-center text-purple-600 font-semibold mt-1">
          完美跳跃 ×{stats.perfectJumps}
          {stats.perfectJumps === 3 && ' 🎉'}
        </div>
      )}
    </div>
  );
}
