// 难度选择组件
import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore';
import { DIFFICULTY_CONFIGS } from '../config/difficulty';
import type { DifficultyLevel } from '../types/game';

interface DifficultySelectorProps {
  onSelect: (difficulty: DifficultyLevel) => void;
  onBack: () => void;
}

export function DifficultySelector({ onSelect, onBack }: DifficultySelectorProps) {
  const currentDifficulty = useGameStore((state) => state.difficulty);
  const setDifficulty = useGameStore((state) => state.setDifficulty);

  const handleSelect = (difficulty: DifficultyLevel) => {
    setDifficulty(difficulty);
    onSelect(difficulty);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gradient-to-br from-orange-400 via-yellow-300 to-green-400 z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-4xl px-4"
      >
        {/* 标题 */}
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-8"
        >
          <h1 className="text-5xl md:text-6xl font-black text-white mb-4 drop-shadow-lg">
            选择难度
          </h1>
          <p className="text-xl text-white/90 drop-shadow">
            根据你的技术水平选择合适的挑战
          </p>
        </motion.div>

        {/* 难度卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {(Object.keys(DIFFICULTY_CONFIGS) as DifficultyLevel[]).map((level, index) => {
            const config = DIFFICULTY_CONFIGS[level];
            const isSelected = currentDifficulty === level;
            
            return (
              <motion.button
                key={level}
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 + index * 0.1 }}
                whileHover={{ scale: 1.05, y: -10 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleSelect(level)}
                className={`
                  relative p-6 rounded-3xl shadow-2xl transition-all
                  ${isSelected 
                    ? 'bg-gradient-to-br from-purple-500 to-pink-500 ring-4 ring-white' 
                    : 'bg-white hover:shadow-3xl'
                  }
                `}
              >
                {/* 选中标记 */}
                {isSelected && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-3 -right-3 w-10 h-10 bg-green-500 rounded-full flex items-center justify-center shadow-lg"
                  >
                    <span className="text-2xl">✓</span>
                  </motion.div>
                )}

                {/* 表情图标 */}
                <div className="text-7xl mb-4">{config.emoji}</div>

                {/* 难度名称 */}
                <h2 className={`text-3xl font-black mb-2 ${isSelected ? 'text-white' : 'text-gray-800'}`}>
                  {config.name}
                </h2>

                {/* 描述 */}
                <p className={`text-sm mb-4 ${isSelected ? 'text-white/90' : 'text-gray-600'}`}>
                  {config.description}
                </p>

                {/* 参数显示 */}
                <div className={`space-y-2 text-left ${isSelected ? 'text-white' : 'text-gray-700'}`}>
                  <div className="flex justify-between text-sm">
                    <span>游戏速度:</span>
                    <span className="font-bold">{config.gameSpeed}x</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>每秒得分:</span>
                    <span className="font-bold">+{config.scorePerSecond}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>障碍频率:</span>
                    <span className="font-bold">
                      {level === 'easy' ? '低' : level === 'normal' ? '中' : '高'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>金币概率:</span>
                    <span className="font-bold">{Math.round(config.coinSpawnChance * 100)}%</span>
                  </div>
                </div>

                {/* 开始按钮 */}
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className={`
                    mt-6 py-3 px-6 rounded-full font-bold text-lg
                    ${isSelected 
                      ? 'bg-white text-purple-600' 
                      : 'bg-gradient-to-r from-orange-500 to-yellow-500 text-white'
                    }
                  `}
                >
                  {isSelected ? '开始游戏' : '选择'}
                </motion.div>
              </motion.button>
            );
          })}
        </div>

        {/* 返回按钮 */}
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onBack}
            className="px-8 py-3 bg-white/20 hover:bg-white/30 text-white font-bold rounded-full backdrop-blur-sm transition-colors"
          >
            ← 返回主菜单
          </motion.button>
        </motion.div>
      </motion.div>
    </div>
  );
}
