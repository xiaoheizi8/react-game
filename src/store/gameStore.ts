// 游戏状态管理
import { create } from 'zustand';
import type { GameState, GameStats, Achievement, PowerUp } from '../types/game';

interface GameStore {
  gameState: GameState;
  stats: GameStats;
  powerUps: PowerUp[];
  achievements: Achievement[];
  soundEnabled: boolean;
  highScore: number;
  
  setGameState: (state: GameState) => void;
  updateStats: (stats: Partial<GameStats>) => void;
  addScore: (points: number) => void;
  addCoins: (amount: number) => void;
  incrementCombo: () => void;
  resetCombo: () => void;
  loseLife: () => void;
  activatePowerUp: (type: string) => void;
  deactivatePowerUp: (type: string) => void;
  updateAchievement: (id: string, progress: number) => void;
  toggleSound: () => void;
  resetGame: () => void;
}

const initialStats: GameStats = {
  score: 0,
  coins: 0,
  distance: 0,
  combo: 0,
  lives: 3,
  multiplier: 1,
};

const initialAchievements: Achievement[] = [
  {
    id: 'coins_500',
    title: '金币收藏家',
    description: '收集500个金币',
    target: 500,
    current: 0,
    completed: false,
  },
  {
    id: 'obstacles_20',
    title: '障碍大师',
    description: '连续躲避20个障碍',
    target: 20,
    current: 0,
    completed: false,
  },
  {
    id: 'score_10000',
    title: '高分传奇',
    description: '单局得分突破10000分',
    target: 10000,
    current: 0,
    completed: false,
  },
  {
    id: 'distance_100km',
    title: '马拉松选手',
    description: '累计奔跑100公里',
    target: 100000,
    current: 0,
    completed: false,
  },
];

export const useGameStore = create<GameStore>((set, get) => ({
  gameState: 'menu',
  stats: { ...initialStats },
  powerUps: [
    { type: 'shield', emoji: '🛡️', duration: 5000, active: false },
    { type: 'rocket', emoji: '🚀', duration: 3000, active: false },
    { type: 'sprint', emoji: '🏃', duration: 4000, active: false },
  ],
  achievements: [...initialAchievements],
  soundEnabled: true,
  highScore: 0,

  setGameState: (state) => set({ gameState: state }),

  updateStats: (newStats) =>
    set((state) => ({
      stats: { ...state.stats, ...newStats },
    })),

  addScore: (points) =>
    set((state) => {
      const multiplier = state.stats.multiplier;
      const finalPoints = Math.floor(points * multiplier);
      const newScore = state.stats.score + finalPoints;
      
      // 更新高分
      const newHighScore = Math.max(state.highScore, newScore);
      
      // 更新成就
      get().updateAchievement('score_10000', newScore);
      
      return {
        stats: { ...state.stats, score: newScore },
        highScore: newHighScore,
      };
    }),

  addCoins: (amount) =>
    set((state) => {
      const newCoins = state.stats.coins + amount;
      get().updateAchievement('coins_500', newCoins);
      return {
        stats: { ...state.stats, coins: newCoins },
      };
    }),

  incrementCombo: () =>
    set((state) => {
      const newCombo = state.stats.combo + 1;
      let newMultiplier = state.stats.multiplier;
      
      // 连续收集10个金币激活2倍积分
      if (newCombo >= 10 && newCombo % 10 === 0) {
        newMultiplier = 2;
      }
      
      return {
        stats: {
          ...state.stats,
          combo: newCombo,
          multiplier: newMultiplier,
        },
      };
    }),

  resetCombo: () =>
    set((state) => ({
      stats: { ...state.stats, combo: 0, multiplier: 1 },
    })),

  loseLife: () =>
    set((state) => {
      const newLives = state.stats.lives - 1;
      if (newLives <= 0) {
        get().setGameState('gameover');
      }
      return {
        stats: { ...state.stats, lives: newLives },
      };
    }),

  activatePowerUp: (type) =>
    set((state) => ({
      powerUps: state.powerUps.map((p) =>
        p.type === type ? { ...p, active: true } : p
      ),
    })),

  deactivatePowerUp: (type) =>
    set((state) => ({
      powerUps: state.powerUps.map((p) =>
        p.type === type ? { ...p, active: false } : p
      ),
    })),

  updateAchievement: (id, progress) =>
    set((state) => ({
      achievements: state.achievements.map((a) =>
        a.id === id
          ? {
              ...a,
              current: Math.max(a.current, progress),
              completed: progress >= a.target,
            }
          : a
      ),
    })),

  toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),

  resetGame: () =>
    set({
      gameState: 'menu',
      stats: { ...initialStats },
      powerUps: [
        { type: 'shield', emoji: '🛡️', duration: 5000, active: false },
        { type: 'rocket', emoji: '🚀', duration: 3000, active: false },
        { type: 'sprint', emoji: '🏃', duration: 4000, active: false },
      ],
    }),
}));
