// 游戏类型定义

export type GameState = 'menu' | 'playing' | 'paused' | 'gameover' | 'shop';

export type DifficultyLevel = 'easy' | 'normal' | 'hard';

export type CoinType = 'normal' | 'diamond' | 'star';

export type ObstacleType = 'rock' | 'hole' | 'log' | 'bee' | 'magnet' | 'wind';

export type PowerUpType = 'shield' | 'rocket' | 'sprint';

export type LaneType = 'left' | 'center' | 'right';

export type HeightLayer = 'ground' | 'air';

export type ThemeType = 'city' | 'forest' | 'snow';

export type UnluckyLevel = 'normal' | 'small' | 'super';

export type CurrencyType = 'coin' | 'screw' | 'honey';

export interface Coin {
  type: CoinType;
  value: number;
  emoji: string;
}

export interface Obstacle {
  type: ObstacleType;
  emoji: string;
  width: number;
  height: number;
}

export interface PowerUp {
  type: PowerUpType;
  emoji: string;
  duration: number;
  active: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  completed: boolean;
}

export interface GameStats {
  score: number;
  coins: number;
  distance: number;
  combo: number;
  lives: number;
  health: number; // 当前血量（每条命3滴血）
  maxHealth: number; // 最大血量
  multiplier: number;
  unluckyGauge: number; // 倒霉值 0-100
  perfectJumps: number; // 连续完美跳跃
  currentLane: LaneType; // 当前跑道
  currentLayer: HeightLayer; // 当前高度层
  currentTheme: ThemeType; // 当前主题
  segmentProgress: number; // 段落进度（米）
}

export interface Currency {
  coins: number; // 金币
  screws: number; // 金螺丝
  honey: number; // 蜂蜜罐
  passivePoints: number; // 被动点
}

export interface DifficultyConfig {
  level: DifficultyLevel;
  name: string;
  description: string;
  emoji: string;
  // 游戏参数
  gameSpeed: number; // 游戏速度倍率
  obstacleSpawnMin: number; // 障碍物生成最小间隔（毫秒）
  obstacleSpawnMax: number; // 障碍物生成最大间隔（毫秒）
  trapSpawnMin: number; // 陷阱生成最小间隔（毫秒）
  trapSpawnMax: number; // 陷阱生成最大间隔（毫秒）
  scorePerSecond: number; // 每秒得分
  coinSpawnChance: number; // 金币生成概率
}

export interface Upgrade {
  id: string;
  name: string;
  description: string;
  level: number;
  maxLevel: number;
  cost: number;
  costType: CurrencyType;
}

export interface Theme {
  type: ThemeType;
  name: string;
  backgroundColor: string;
  groundColor: string;
  obstacles: ObstacleType[];
  specialFeature: string;
}

export interface Boss {
  type: string;
  name: string;
  emoji: string;
  requirement: string;
  reward: number;
}
