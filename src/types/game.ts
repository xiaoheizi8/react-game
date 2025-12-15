// 游戏类型定义

export type GameState = 'menu' | 'playing' | 'paused' | 'gameover';

export type CoinType = 'normal' | 'diamond' | 'star';

export type ObstacleType = 'rock' | 'hole' | 'log' | 'bee' | 'magnet' | 'wind';

export type PowerUpType = 'shield' | 'rocket' | 'sprint';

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
  multiplier: number;
}
