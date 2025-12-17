// 游戏状态管理
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GameState, GameStats, Achievement, PowerUp, Currency, Upgrade, LaneType, HeightLayer, DifficultyLevel } from '../types/game';

interface GameStore {
  gameState: GameState;
  stats: GameStats;
  powerUps: PowerUp[];
  achievements: Achievement[];
  currency: Currency;
  upgrades: Upgrade[];
  soundEnabled: boolean;
  highScore: number;
  difficulty: DifficultyLevel;
  
  setGameState: (state: GameState) => void;
  setDifficulty: (difficulty: DifficultyLevel) => void;
  updateStats: (stats: Partial<GameStats>) => void;
  addScore: (points: number) => void;
  addCoins: (amount: number) => void;
  addCurrency: (type: 'coins' | 'screws' | 'honey' | 'passivePoints', amount: number) => void;
  incrementCombo: () => void;
  resetCombo: () => void;
  loseLife: () => void;
  takeDamage: (amount: number) => void; // 扣血
  heal: (amount: number) => void; // 回血
  activatePowerUp: (type: string) => void;
  deactivatePowerUp: (type: string) => void;
  updateAchievement: (id: string, progress: number) => void;
  toggleSound: () => void;
  resetGame: () => void;
  
  // 倒霉值系统
  addUnluckyGauge: (amount: number) => void;
  reduceUnluckyGauge: (amount: number) => void;
  getUnluckyLevel: () => 'normal' | 'small' | 'super';
  
  // 跑道系统
  changeLane: (lane: LaneType) => void;
  changeLayer: (layer: HeightLayer) => void;
  
  // 完美跳跃
  incrementPerfectJumps: () => void;
  resetPerfectJumps: () => void;
  
  // 升级系统
  upgradeSkill: (id: string) => boolean;
  getUpgradeLevel: (id: string) => number;
}

const initialStats: GameStats = {
  score: 0,
  coins: 0,
  distance: 0,
  combo: 0,
  lives: 3,
  health: 3, // 初始3滴血
  maxHealth: 3, // 每条命最多3滴血
  multiplier: 1,
  unluckyGauge: 0,
  perfectJumps: 0,
  currentLane: 'center',
  currentLayer: 'ground',
  currentTheme: 'city',
  segmentProgress: 0,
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

const initialUpgrades: Upgrade[] = [
  {
    id: 'magnet_duration',
    name: '磁铁时长',
    description: '增加磁铁持续时间',
    level: 0,
    maxLevel: 10,
    cost: 100,
    costType: 'coin',
  },
  {
    id: 'rocket_fuel',
    name: '火箭燃料',
    description: '增加火箭背包燃料',
    level: 0,
    maxLevel: 10,
    cost: 150,
    costType: 'coin',
  },
  {
    id: 'shield_layer',
    name: '初始保护罩',
    description: '游戏开始时获得保护罩',
    level: 0,
    maxLevel: 3,
    cost: 200,
    costType: 'coin',
  },
];

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      gameState: 'menu',
      stats: { ...initialStats },
      powerUps: [
        { type: 'shield', emoji: '🛡️', duration: 5000, active: false },
        { type: 'rocket', emoji: '🚀', duration: 3000, active: false },
        { type: 'sprint', emoji: '🏃', duration: 4000, active: false },
      ],
      achievements: [...initialAchievements],
      currency: { coins: 0, screws: 0, honey: 0, passivePoints: 0 },
      upgrades: [...initialUpgrades],
      soundEnabled: true,
      highScore: 0,
      difficulty: 'normal', // 默认普通难度

      setGameState: (state) => set({ gameState: state }),

      setDifficulty: (difficulty) => set({ difficulty }),

      updateStats: (newStats) =>
        set((state) => ({
          stats: { ...state.stats, ...newStats },
        })),

      addScore: (points) =>
        set((state) => {
          const unluckyLevel = get().getUnluckyLevel();
          let multiplier = state.stats.multiplier;
          
          // 超大倒霉状态：得分倍率 ×1.5
          if (unluckyLevel === 'super') {
            multiplier *= 1.5;
          }
          
          const finalPoints = Math.floor(points * multiplier);
          const newScore = state.stats.score + finalPoints;
          
          const newHighScore = Math.max(state.highScore, newScore);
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

      addCurrency: (type, amount) =>
        set((state) => ({
          currency: { ...state.currency, [type]: state.currency[type] + amount },
        })),

      incrementCombo: () =>
        set((state) => {
          const newCombo = state.stats.combo + 1;
          let newMultiplier = state.stats.multiplier;
          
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

      takeDamage: (amount: number) =>
        set((state) => {
          let newHealth = state.stats.health - amount;
          let newLives = state.stats.lives;
          
          // 如果血量归零，扣一条命并恢复满血
          if (newHealth <= 0) {
            newLives = state.stats.lives - 1;
            newHealth = state.stats.maxHealth; // 恢复满血
            
            // 如果没有命了，游戏结束
            if (newLives <= 0) {
              newLives = 0;
              newHealth = 0;
              get().setGameState('gameover');
            }
          }
          
          return {
            stats: { ...state.stats, health: newHealth, lives: newLives },
          };
        }),

      heal: (amount: number) =>
        set((state) => {
          const newHealth = Math.min(
            state.stats.health + amount,
            state.stats.maxHealth
          );
          return {
            stats: { ...state.stats, health: newHealth },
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

      // 倒霉值系统
      addUnluckyGauge: (amount) =>
        set((state) => ({
          stats: {
            ...state.stats,
            unluckyGauge: Math.min(100, state.stats.unluckyGauge + amount),
          },
        })),

      reduceUnluckyGauge: (amount) =>
        set((state) => ({
          stats: {
            ...state.stats,
            unluckyGauge: Math.max(0, state.stats.unluckyGauge - amount),
          },
        })),

      getUnluckyLevel: () => {
        const gauge = get().stats.unluckyGauge;
        if (gauge >= 90) return 'super';
        if (gauge >= 60) return 'small';
        return 'normal';
      },

      // 跑道系统
      changeLane: (lane) =>
        set((state) => ({
          stats: { ...state.stats, currentLane: lane },
        })),

      changeLayer: (layer) =>
        set((state) => ({
          stats: { ...state.stats, currentLayer: layer },
        })),

      // 完美跳跃
      incrementPerfectJumps: () =>
        set((state) => {
          const newPerfectJumps = state.stats.perfectJumps + 1;
          
          // 连续3次完美跳跃，给30分表现分
          if (newPerfectJumps === 3) {
            get().addScore(30);
          }
          
          return {
            stats: { ...state.stats, perfectJumps: newPerfectJumps },
          };
        }),

      resetPerfectJumps: () =>
        set((state) => ({
          stats: { ...state.stats, perfectJumps: 0 },
        })),

      // 升级系统
      upgradeSkill: (id) => {
        const state = get();
        const upgrade = state.upgrades.find((u) => u.id === id);
        
        if (!upgrade || upgrade.level >= upgrade.maxLevel) {
          return false;
        }
        
        const cost = upgrade.cost * (upgrade.level + 1);
        const currencyType = upgrade.costType;
        
        if (currencyType === 'coin' && state.currency.coins < cost) {
          return false;
        }
        if (currencyType === 'screw' && state.currency.screws < cost) {
          return false;
        }
        if (currencyType === 'honey' && state.currency.honey < cost) {
          return false;
        }
        
        set((s) => ({
          currency: {
            ...s.currency,
            [currencyType === 'coin' ? 'coins' : currencyType === 'screw' ? 'screws' : 'honey']:
              s.currency[currencyType === 'coin' ? 'coins' : currencyType === 'screw' ? 'screws' : 'honey'] - cost,
          },
          upgrades: s.upgrades.map((u) =>
            u.id === id ? { ...u, level: u.level + 1 } : u
          ),
        }));
        
        return true;
      },

      getUpgradeLevel: (id) => {
        const upgrade = get().upgrades.find((u) => u.id === id);
        return upgrade?.level || 0;
      },
    }),
    {
      name: 'unlucky-bear-storage',
      partialize: (state) => ({
        currency: state.currency,
        upgrades: state.upgrades,
        highScore: state.highScore,
        achievements: state.achievements,
      }),
    }
  )
);
