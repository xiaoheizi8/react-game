// 任务完成浮现动画组件
import { useEffect, useState } from 'react';
import { useTaskStore } from '../store/taskStore';
import { motion, AnimatePresence } from 'framer-motion';

export function TaskNotification() {
  const [currentNotification, setCurrentNotification] = useState<{
    taskId: string;
    taskName: string;
    reward: { coins: number; passivePoints: number };
  } | null>(null);
  
  const getNextNotification = useTaskStore((state) => state.getNextNotification);
  const clearNotification = useTaskStore((state) => state.clearNotification);

  useEffect(() => {
    // 检查是否有待显示的通知
    const checkNotifications = () => {
      if (!currentNotification) {
        const next = getNextNotification();
        if (next) {
          setCurrentNotification(next);
          
          // 3秒后自动关闭
          setTimeout(() => {
            setCurrentNotification(null);
            clearNotification();
          }, 3000);
        }
      }
    };

    // 每500ms检查一次
    const interval = setInterval(checkNotifications, 500);
    
    return () => clearInterval(interval);
  }, [currentNotification, getNextNotification, clearNotification]);

  return (
    <AnimatePresence>
      {currentNotification && (
        <motion.div
          initial={{ opacity: 0, y: -100, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -50, scale: 0.8 }}
          transition={{ type: 'spring', damping: 15, stiffness: 300 }}
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50"
        >
          <div className="bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 rounded-2xl shadow-2xl p-6 min-w-[320px] border-4 border-yellow-300">
            {/* 闪光效果 */}
            <motion.div
              className="absolute inset-0 bg-white rounded-2xl"
              initial={{ opacity: 0.6 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            />
            
            {/* 内容 */}
            <div className="relative">
              {/* 标题 */}
              <div className="text-center mb-3">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                  className="text-4xl mb-2"
                >
                  🎉
                </motion.div>
                <h3 className="text-white font-bold text-xl drop-shadow-lg">
                  任务完成！
                </h3>
              </div>

              {/* 任务名称 */}
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-3 mb-3">
                <p className="text-white font-semibold text-center text-lg">
                  {currentNotification.taskName}
                </p>
              </div>

              {/* 奖励 */}
              <div className="flex items-center justify-center gap-4">
                {/* 金币奖励 */}
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="flex items-center gap-2 bg-white/30 backdrop-blur-sm rounded-lg px-4 py-2"
                >
                  <span className="text-2xl">💰</span>
                  <span className="text-white font-bold text-lg">
                    +{currentNotification.reward.coins}
                  </span>
                </motion.div>

                {/* 被动点奖励 */}
                <motion.div
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="flex items-center gap-2 bg-white/30 backdrop-blur-sm rounded-lg px-4 py-2"
                >
                  <span className="text-2xl">⭐</span>
                  <span className="text-white font-bold text-lg">
                    +{currentNotification.reward.passivePoints}
                  </span>
                </motion.div>
              </div>
            </div>

            {/* 装饰星星 */}
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute text-2xl"
                initial={{
                  x: 0,
                  y: 0,
                  opacity: 1,
                  scale: 0,
                }}
                animate={{
                  x: Math.cos((i * Math.PI * 2) / 6) * 100,
                  y: Math.sin((i * Math.PI * 2) / 6) * 100,
                  opacity: 0,
                  scale: 1,
                }}
                transition={{
                  delay: 0.5 + i * 0.1,
                  duration: 1,
                }}
                style={{
                  left: '50%',
                  top: '50%',
                }}
              >
                ✨
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
