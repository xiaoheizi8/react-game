// 任务和成就后台查看面板
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTaskStore } from '../store/taskStore';
import { DAILY_TASKS, DailyTaskId } from '../types/tasks';
import { useGameStore } from '../store/gameStore';

interface TasksPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TasksPanel({ isOpen, onClose }: TasksPanelProps) {
  const [activeTab, setActiveTab] = useState<'daily' | 'achievements'>('daily');
  
  const dailyTasks = useTaskStore((state) => state.dailyTasks);
  const claimReward = useTaskStore((state) => state.claimReward);
  const addCurrency = useGameStore((state) => state.addCurrency);

  const handleClaimReward = (taskId: DailyTaskId) => {
    const reward = claimReward(taskId);
    if (reward) {
      // 发放奖励
      addCurrency('coins', reward.coins);
      addCurrency('passivePoints', reward.passivePoints);
      console.log(`获得奖励：${reward.coins} 金币 + ${reward.passivePoints} 被动点`);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 背景遮罩 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />

          {/* 面板 */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[90%] max-w-2xl max-h-[80vh] bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 rounded-3xl shadow-2xl border-4 border-purple-400/50 overflow-hidden"
          >
            {/* 标题栏 */}
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-6 border-b-4 border-purple-400/50">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold text-white drop-shadow-lg">
                  📋 任务中心
                </h2>
                <button
                  onClick={onClose}
                  className="text-white hover:text-red-300 transition-colors text-3xl"
                >
                  ✕
                </button>
              </div>

              {/* 标签切换 */}
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => setActiveTab('daily')}
                  className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all ${
                    activeTab === 'daily'
                      ? 'bg-white text-purple-900 shadow-lg'
                      : 'bg-white/20 text-white hover:bg-white/30'
                  }`}
                >
                  📅 日常任务
                </button>
                <button
                  onClick={() => setActiveTab('achievements')}
                  className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all ${
                    activeTab === 'achievements'
                      ? 'bg-white text-purple-900 shadow-lg'
                      : 'bg-white/20 text-white hover:bg-white/30'
                  }`}
                >
                  🏆 成就
                </button>
              </div>
            </div>

            {/* 内容区域 */}
            <div className="p-6 overflow-y-auto max-h-[calc(80vh-180px)]">
              {activeTab === 'daily' && (
                <div className="space-y-4">
                  {Object.keys(DAILY_TASKS).map((taskId) => {
                    const config = DAILY_TASKS[taskId as DailyTaskId];
                    const progress = dailyTasks[taskId as DailyTaskId];
                    const percentage = progress ? Math.min((progress.current / progress.target) * 100, 100) : 0;
                    const isCompleted = progress?.status === 'completed';
                    const isClaimed = progress?.status === 'claimed';

                    return (
                      <motion.div
                        key={taskId}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: parseInt(taskId.split('-')[1]) * 0.05 }}
                        className={`bg-white/10 backdrop-blur-sm rounded-xl p-4 border-2 ${
                          isClaimed
                            ? 'border-gray-500/50'
                            : isCompleted
                            ? 'border-yellow-400 shadow-lg shadow-yellow-400/50'
                            : 'border-purple-400/50'
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          {/* 图标 */}
                          <div className="text-4xl">{config.icon}</div>

                          {/* 内容 */}
                          <div className="flex-1">
                            {/* 任务名称和描述 */}
                            <div className="mb-2">
                              <h3 className="text-white font-bold text-lg">
                                {config.name}
                              </h3>
                              <p className="text-purple-200 text-sm">
                                {config.description}
                              </p>
                            </div>

                            {/* 进度条 */}
                            <div className="mb-2">
                              <div className="flex items-center justify-between text-sm text-white mb-1">
                                <span>
                                  {progress?.current || 0} / {config.target}
                                </span>
                                <span>{percentage.toFixed(0)}%</span>
                              </div>
                              <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${percentage}%` }}
                                  transition={{ duration: 0.5, delay: 0.2 }}
                                  className={`h-full ${
                                    isClaimed
                                      ? 'bg-gray-500'
                                      : isCompleted
                                      ? 'bg-gradient-to-r from-yellow-400 to-orange-400'
                                      : 'bg-gradient-to-r from-blue-400 to-purple-400'
                                  }`}
                                />
                              </div>
                            </div>

                            {/* 奖励和按钮 */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3 text-sm">
                                <span className="text-yellow-300 font-semibold">
                                  💰 {config.reward.coins}
                                </span>
                                <span className="text-blue-300 font-semibold">
                                  ⭐ {config.reward.passivePoints}
                                </span>
                              </div>

                              {isClaimed ? (
                                <span className="text-gray-400 text-sm font-semibold">
                                  ✓ 已领取
                                </span>
                              ) : isCompleted ? (
                                <button
                                  onClick={() => handleClaimReward(taskId as DailyTaskId)}
                                  className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white font-bold py-2 px-4 rounded-lg hover:scale-105 transition-transform shadow-lg"
                                >
                                  领取奖励
                                </button>
                              ) : (
                                <span className="text-purple-300 text-sm font-semibold">
                                  进行中...
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}

              {activeTab === 'achievements' && (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🏆</div>
                  <p className="text-white text-xl font-semibold mb-2">
                    成就系统
                  </p>
                  <p className="text-purple-300">
                    敬请期待...
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
