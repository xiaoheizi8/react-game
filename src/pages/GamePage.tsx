// 游戏页面组件
import { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { gameConfig } from '../game/config';
import { useGameStore } from '../store/gameStore';
import { initializeTaskSystem } from '../store/taskStore';
import { GameHUD } from '../components/GameHUD';
import { GameOver } from '../components/GameOver';
import { PauseMenu } from '../components/PauseMenu';
import { Achievements } from '../components/Achievements';
import { MobileControls } from '../components/MobileControls';
import { TaskNotification } from '../components/TaskNotification';
import { DifficultySelector } from '../components/DifficultySelector';
import type { DifficultyLevel } from '../types/game';

export function GamePage() {
  const gameRef = useRef<Phaser.Game | null>(null);
  const gameState = useGameStore((state) => state.gameState);
  const { changeLane, stats, setGameState } = useGameStore();
  const [isMobile, setIsMobile] = useState(false);
  const [showDifficultySelector, setShowDifficultySelector] = useState(false);

  useEffect(() => {
    // 初始化任务系统
    initializeTaskSystem();
    
    // 检测是否为移动设备
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768 || 'ontouchstart' in window);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);

    // 初始化Phaser游戏
    if (!gameRef.current) {
      gameRef.current = new Phaser.Game(gameConfig);
    }

    return () => {
      window.removeEventListener('resize', checkMobile);
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, [setGameState]);

  // 移动端触摸控制处理
  const handleSwipeLeft = () => {
    if (gameState !== 'playing') return;
    const currentLane = stats.currentLane;
    if (currentLane === 'center') {
      changeLane('left');
    } else if (currentLane === 'right') {
      changeLane('center');
    }
  };

  const handleSwipeRight = () => {
    if (gameState !== 'playing') return;
    const currentLane = stats.currentLane;
    if (currentLane === 'center') {
      changeLane('right');
    } else if (currentLane === 'left') {
      changeLane('center');
    }
  };

  const handleSwipeUp = () => {
    if (gameState !== 'playing') return;
    const scene = gameRef.current?.scene.getScene('MainScene');
    if (scene) {
      (scene as any).handleJump?.();
    }
  };

  const handleSwipeDown = () => {
    if (gameState !== 'playing') return;
    const scene = gameRef.current?.scene.getScene('MainScene');
    if (scene) {
      (scene as any).handleSlide?.();
    }
  };

  const handleTap = () => {
    handleSwipeUp();
  };

  const handleDifficultySelect = (difficulty: DifficultyLevel) => {
    setShowDifficultySelector(false);
    setGameState('playing');
  };

  const handleBackToMenu = () => {
    setShowDifficultySelector(false);
  };

  // 监听游戏状态，从menu切换到playing时显示难度选择
  useEffect(() => {
    if (gameState === 'menu') {
      setShowDifficultySelector(true);
    }
  }, [gameState]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gradient-to-b from-sky-400 to-sky-200">
      {/* 游戏画布容器 */}
      <div className="flex items-center justify-center h-full">
        <div
          id="phaser-game"
          className="shadow-2xl rounded-lg overflow-hidden"
          style={{
            maxWidth: '100%',
            maxHeight: '100%',
          }}
        />
      </div>

      {/* 难度选择界面 */}
      {showDifficultySelector && (
        <DifficultySelector
          onSelect={handleDifficultySelect}
          onBack={handleBackToMenu}
        />
      )}

      {/* UI层 */}
      {gameState === 'playing' && (
        <>
          <GameHUD />
          <TaskNotification />
          {isMobile && (
            <MobileControls
              onSwipeLeft={handleSwipeLeft}
              onSwipeRight={handleSwipeRight}
              onSwipeUp={handleSwipeUp}
              onSwipeDown={handleSwipeDown}
              onTap={handleTap}
            />
          )}
        </>
      )}
      {gameState === 'paused' && <PauseMenu />}
      {gameState === 'gameover' && <GameOver />}
    </div>
  );
}
