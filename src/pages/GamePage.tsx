// 游戏页面组件
import { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { gameConfig } from '../game/config';
import { useGameStore } from '../store/gameStore';
import { GameHUD } from '../components/GameHUD';
import { GameOver } from '../components/GameOver';
import { PauseMenu } from '../components/PauseMenu';
import { Achievements } from '../components/Achievements';
import { MobileControls } from '../components/MobileControls';

export function GamePage() {
  const gameRef = useRef<Phaser.Game | null>(null);
  const gameState = useGameStore((state) => state.gameState);
  const { changeLane, stats, setGameState } = useGameStore();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // 检测是否为移动设备
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768 || 'ontouchstart' in window);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);

    // 初始化Phaser游戏
    if (!gameRef.current) {
      gameRef.current = new Phaser.Game(gameConfig);
      // 自动开始游戏
      setTimeout(() => {
        setGameState('playing');
      }, 100);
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

      {/* UI层 */}
      {gameState === 'playing' && (
        <>
          <GameHUD />
          <Achievements />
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
