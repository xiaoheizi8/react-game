// 任务系统状态管理
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DAILY_TASKS, DailyTaskId, TaskProgress, TaskEvent } from '../types/tasks';

interface TaskState {
  // 日常任务进度
  dailyTasks: Record<DailyTaskId, TaskProgress>;
  
  // 最后重置时间
  lastResetTime: number;
  
  // 待显示的任务完成通知
  pendingNotifications: Array<{
    taskId: string;
    taskName: string;
    reward: { coins: number; passivePoints: number };
  }>;
  
  // 初始化日常任务
  initializeDailyTasks: () => void;
  
  // 重置日常任务（每日刷新）
  resetDailyTasks: () => void;
  
  // 检查是否需要重置
  checkAndResetDaily: () => void;
  
  // 追踪任务事件
  trackEvent: (event: TaskEvent) => void;
  
  // 领取任务奖励
  claimReward: (taskId: DailyTaskId) => void;
  
  // 获取待显示的通知
  getNextNotification: () => { taskId: string; taskName: string; reward: { coins: number; passivePoints: number } } | null;
  
  // 清除通知
  clearNotification: () => void;
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      dailyTasks: {} as Record<DailyTaskId, TaskProgress>,
      lastResetTime: Date.now(),
      pendingNotifications: [],

      initializeDailyTasks: () => {
        const tasks: Record<DailyTaskId, TaskProgress> = {} as Record<DailyTaskId, TaskProgress>;
        
        Object.keys(DAILY_TASKS).forEach((taskId) => {
          const config = DAILY_TASKS[taskId as DailyTaskId];
          tasks[taskId as DailyTaskId] = {
            id: taskId,
            current: 0,
            target: config.target,
            status: 'active',
          };
        });
        
        set({ dailyTasks: tasks, lastResetTime: Date.now() });
      },

      resetDailyTasks: () => {
        const tasks: Record<DailyTaskId, TaskProgress> = {} as Record<DailyTaskId, TaskProgress>;
        
        Object.keys(DAILY_TASKS).forEach((taskId) => {
          const config = DAILY_TASKS[taskId as DailyTaskId];
          tasks[taskId as DailyTaskId] = {
            id: taskId,
            current: 0,
            target: config.target,
            status: 'active',
          };
        });
        
        set({ dailyTasks: tasks, lastResetTime: Date.now(), pendingNotifications: [] });
      },

      checkAndResetDaily: () => {
        const { lastResetTime } = get();
        const now = Date.now();
        const oneDayMs = 24 * 60 * 60 * 1000;
        
        // 检查是否过了一天
        if (now - lastResetTime > oneDayMs) {
          get().resetDailyTasks();
        }
      },

      trackEvent: (event: TaskEvent) => {
        const { dailyTasks } = get();
        const updatedTasks = { ...dailyTasks };
        let hasUpdate = false;
        const newNotifications: Array<{ taskId: string; taskName: string; reward: { coins: number; passivePoints: number } }> = [];

        // 根据事件类型更新任务进度
        switch (event.type) {
          case 'coin_collected':
            // D-01: 金币收割
            if (updatedTasks['D-01'].status === 'active') {
              updatedTasks['D-01'].current += event.amount;
              if (updatedTasks['D-01'].current >= updatedTasks['D-01'].target) {
                updatedTasks['D-01'].current = updatedTasks['D-01'].target;
                updatedTasks['D-01'].status = 'completed';
                updatedTasks['D-01'].completedAt = Date.now();
                newNotifications.push({
                  taskId: 'D-01',
                  taskName: DAILY_TASKS['D-01'].name,
                  reward: DAILY_TASKS['D-01'].reward,
                });
              }
              hasUpdate = true;
            }
            break;

          case 'distance_traveled':
            // D-02: 存活专家
            if (updatedTasks['D-02'].status === 'active') {
              updatedTasks['D-02'].current = event.distance;
              if (updatedTasks['D-02'].current >= updatedTasks['D-02'].target) {
                updatedTasks['D-02'].current = updatedTasks['D-02'].target;
                updatedTasks['D-02'].status = 'completed';
                updatedTasks['D-02'].completedAt = Date.now();
                newNotifications.push({
                  taskId: 'D-02',
                  taskName: DAILY_TASKS['D-02'].name,
                  reward: DAILY_TASKS['D-02'].reward,
                });
              }
              hasUpdate = true;
            }
            break;

          case 'jump_performed':
            // D-03: 跳跃大师
            if (updatedTasks['D-03'].status === 'active') {
              updatedTasks['D-03'].current += 1;
              if (updatedTasks['D-03'].current >= updatedTasks['D-03'].target) {
                updatedTasks['D-03'].current = updatedTasks['D-03'].target;
                updatedTasks['D-03'].status = 'completed';
                updatedTasks['D-03'].completedAt = Date.now();
                newNotifications.push({
                  taskId: 'D-03',
                  taskName: DAILY_TASKS['D-03'].name,
                  reward: DAILY_TASKS['D-03'].reward,
                });
              }
              hasUpdate = true;
            }
            break;

          case 'slide_dodge_success':
            // D-04: 滑铲小子
            if (updatedTasks['D-04'].status === 'active') {
              updatedTasks['D-04'].current += 1;
              if (updatedTasks['D-04'].current >= updatedTasks['D-04'].target) {
                updatedTasks['D-04'].current = updatedTasks['D-04'].target;
                updatedTasks['D-04'].status = 'completed';
                updatedTasks['D-04'].completedAt = Date.now();
                newNotifications.push({
                  taskId: 'D-04',
                  taskName: DAILY_TASKS['D-04'].name,
                  reward: DAILY_TASKS['D-04'].reward,
                });
              }
              hasUpdate = true;
            }
            break;

          case 'item_used':
            // D-05: 道具试用
            if (updatedTasks['D-05'].status === 'active') {
              updatedTasks['D-05'].current += 1;
              if (updatedTasks['D-05'].current >= updatedTasks['D-05'].target) {
                updatedTasks['D-05'].current = updatedTasks['D-05'].target;
                updatedTasks['D-05'].status = 'completed';
                updatedTasks['D-05'].completedAt = Date.now();
                newNotifications.push({
                  taskId: 'D-05',
                  taskName: DAILY_TASKS['D-05'].name,
                  reward: DAILY_TASKS['D-05'].reward,
                });
              }
              hasUpdate = true;
            }
            break;

          case 'score_shared':
            // D-06: 分享一次
            if (updatedTasks['D-06'].status === 'active') {
              updatedTasks['D-06'].current = 1;
              updatedTasks['D-06'].status = 'completed';
              updatedTasks['D-06'].completedAt = Date.now();
              newNotifications.push({
                taskId: 'D-06',
                taskName: DAILY_TASKS['D-06'].name,
                reward: DAILY_TASKS['D-06'].reward,
              });
              hasUpdate = true;
            }
            break;
        }

        if (hasUpdate) {
          set({
            dailyTasks: updatedTasks,
            pendingNotifications: [...get().pendingNotifications, ...newNotifications],
          });
        }
      },

      claimReward: (taskId: DailyTaskId) => {
        const { dailyTasks } = get();
        const task = dailyTasks[taskId];
        
        if (task.status === 'completed') {
          const updatedTasks = { ...dailyTasks };
          updatedTasks[taskId] = {
            ...task,
            status: 'claimed',
            claimedAt: Date.now(),
          };
          
          set({ dailyTasks: updatedTasks });
          
          // 返回奖励（由调用者处理奖励发放）
          return DAILY_TASKS[taskId].reward;
        }
        
        return null;
      },

      getNextNotification: () => {
        const { pendingNotifications } = get();
        return pendingNotifications[0] || null;
      },

      clearNotification: () => {
        const { pendingNotifications } = get();
        set({ pendingNotifications: pendingNotifications.slice(1) });
      },
    }),
    {
      name: 'task-storage',
      version: 1,
    }
  )
);

// 初始化任务系统
export const initializeTaskSystem = () => {
  const store = useTaskStore.getState();
  
  // 检查是否需要重置日常任务
  store.checkAndResetDaily();
  
  // 如果没有任务数据，初始化
  if (Object.keys(store.dailyTasks).length === 0) {
    store.initializeDailyTasks();
  }
};
