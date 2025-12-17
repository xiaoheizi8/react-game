// 任务和成就系统类型定义

// 任务类型
export type TaskType = 'daily' | 'achievement';

// 任务状态
export type TaskStatus = 'locked' | 'active' | 'completed' | 'claimed';

// 任务 ID
export type DailyTaskId = 'D-01' | 'D-02' | 'D-03' | 'D-04' | 'D-05' | 'D-06';

// 任务配置
export interface TaskConfig {
  id: string;
  type: TaskType;
  name: string;
  description: string;
  target: number;
  reward: {
    coins: number;
    passivePoints: number;
  };
  icon: string;
}

// 任务进度
export interface TaskProgress {
  id: string;
  current: number;
  target: number;
  status: TaskStatus;
  completedAt?: number;
  claimedAt?: number;
}

// 日常任务配置
export const DAILY_TASKS: Record<DailyTaskId, TaskConfig> = {
  'D-01': {
    id: 'D-01',
    type: 'daily',
    name: '金币收割',
    description: '单局收集 200 金币',
    target: 200,
    reward: {
      coins: 80,
      passivePoints: 5,
    },
    icon: '💰',
  },
  'D-02': {
    id: 'D-02',
    type: 'daily',
    name: '存活专家',
    description: '单局跑 800 米',
    target: 800,
    reward: {
      coins: 60,
      passivePoints: 5,
    },
    icon: '🏃',
  },
  'D-03': {
    id: 'D-03',
    type: 'daily',
    name: '跳跃大师',
    description: '累计跳跃 30 次',
    target: 30,
    reward: {
      coins: 50,
      passivePoints: 5,
    },
    icon: '⬆️',
  },
  'D-04': {
    id: 'D-04',
    type: 'daily',
    name: '滑铲小子',
    description: '滑铲躲过 5 次障碍',
    target: 5,
    reward: {
      coins: 50,
      passivePoints: 5,
    },
    icon: '⬇️',
  },
  'D-05': {
    id: 'D-05',
    type: 'daily',
    name: '道具试用',
    description: '使用任意道具 2 次',
    target: 2,
    reward: {
      coins: 60,
      passivePoints: 5,
    },
    icon: '🎁',
  },
  'D-06': {
    id: 'D-06',
    type: 'daily',
    name: '分享一次',
    description: '分享成绩',
    target: 1,
    reward: {
      coins: 40,
      passivePoints: 5,
    },
    icon: '📤',
  },
};

// 任务追踪事件
export type TaskEvent =
  | { type: 'coin_collected'; amount: number }
  | { type: 'distance_traveled'; distance: number }
  | { type: 'jump_performed' }
  | { type: 'slide_dodge_success' }
  | { type: 'item_used'; itemType: string }
  | { type: 'score_shared' };
