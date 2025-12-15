// 倒霉熊跑酷游戏主组件
import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { gameConfig } from './game/config';
import { useGameStore } from './store/gameStore';
import { GameMenu } from './components/GameMenu';
import { GameHUD } from './components/GameHUD';
import { GameOver } from './components/GameOver';
import { PauseMenu } from './components/PauseMenu';
import { Achievements } from './components/Achievements';

export default function App() {
  const gameRef = useRef<Phaser.Game | null>(null);
  const gameState = useGameStore((state) => state.gameState);

  useEffect(() => {
    // 初始化Phaser游戏
    if (!gameRef.current) {
      gameRef.current = new Phaser.Game(gameConfig);
    }

    return () => {
      // 清理游戏实例
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gradient-to-b from-sky-400 to-sky-200">
      {/* 游戏画布容器 */}
      <div className="flex items-center justify-center h-full">
        <div
          id="phaser-game"
          className="shadow-2xl rounded-lg overflow-hidden"
        />
      </div>

      {/* UI层 */}
      {gameState === 'menu' && <GameMenu />}
      {gameState === 'playing' && (
        <>
          <GameHUD />
          <Achievements />
        </>
      )}
      {gameState === 'paused' && <PauseMenu />}
      {gameState === 'gameover' && <GameOver />}
    </div>
  );
}
