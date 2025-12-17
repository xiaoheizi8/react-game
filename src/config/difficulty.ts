// 难度配置
import type { DifficultyConfig, DifficultyLevel } from '../types/game';

export const DIFFICULTY_CONFIGS: Record<DifficultyLevel, DifficultyConfig> = {
  easy: {
    level: 'easy',
    name: '简单',
    description: '轻松愉快，适合新手',
    emoji: '😊',
    gameSpeed: 0.8,
    obstacleSpawnMin: 3000,
    obstacleSpawnMax: 5000,
    trapSpawnMin: 4000,
    trapSpawnMax: 6000,
    scorePerSecond: 3,
    coinSpawnChance: 0.8,
  },
  normal: {
    level: 'normal',
    name: '普通',
    description: '平衡挑战，考验技巧',
    emoji: '🙂',
    gameSpeed: 1.0,
    obstacleSpawnMin: 2000,
    obstacleSpawnMax: 4000,
    trapSpawnMin: 3000,
    trapSpawnMax: 5000,
    scorePerSecond: 5,
    coinSpawnChance: 0.6,
  },
  hard: {
    level: 'hard',
    name: '困难',
    description: '极限挑战，高手专属',
    emoji: '😤',
    gameSpeed: 1.2,
    obstacleSpawnMin: 1000,
    obstacleSpawnMax: 3000,
    trapSpawnMin: 1500,
    trapSpawnMax: 3500,
    scorePerSecond: 8,
    coinSpawnChance: 0.5,
  },
};

export function getDifficultyConfig(level: DifficultyLevel): DifficultyConfig {
  return DIFFICULTY_CONFIGS[level];
}
