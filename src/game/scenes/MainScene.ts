// 主游戏场景
import Phaser from 'phaser';
import { useGameStore } from '../../store/gameStore';
import { soundManager } from '../../utils/soundManager';

export class MainScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Text;
  private ground!: Phaser.GameObjects.Rectangle;
  private obstacles!: Phaser.Physics.Arcade.Group;
  private coins!: Phaser.Physics.Arcade.Group;
  private powerUpItems!: Phaser.Physics.Arcade.Group;
  
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private spaceKey!: Phaser.Input.Keyboard.Key;
  private shiftKey!: Phaser.Input.Keyboard.Key;
  
  private gameSpeed = 300;
  private isSliding = false;
  private isInvincible = false;
  private magnetActive = false;
  private rocketActive = false;
  
  private obstacleTimer = 0;
  private coinTimer = 0;
  private powerUpTimer = 0;
  private distanceTimer = 0;
  
  private consecutiveObstacles = 0;
  private backgroundTiles: Phaser.GameObjects.Rectangle[] = [];

  constructor() {
    super({ key: 'MainScene' });
  }

  create() {
    // 创建背景
    this.createBackground();
    
    // 创建地面
    this.ground = this.add.rectangle(400, 550, 800, 100, 0x8B7355);
    this.physics.add.existing(this.ground, true);
    
    // 创建玩家（倒霉熊）
    this.player = this.add.text(100, 450, '🐻', { fontSize: '48px' });
    this.physics.add.existing(this.player);
    const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    playerBody.setCollideWorldBounds(true);
    playerBody.setSize(40, 40);
    
    // 创建物理组
    this.obstacles = this.physics.add.group();
    this.coins = this.physics.add.group();
    this.powerUpItems = this.physics.add.group();
    
    // 设置碰撞
    this.physics.add.collider(this.player, this.ground);
    this.physics.add.overlap(this.player, this.obstacles, this.hitObstacle, undefined, this);
    this.physics.add.overlap(this.player, this.coins, this.collectCoin, undefined, this);
    this.physics.add.overlap(this.player, this.powerUpItems, this.collectPowerUp, undefined, this);
    
    // 设置键盘输入
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.spaceKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.shiftKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
    
    // 初始化音效
    soundManager.init();
  }

  update(time: number, delta: number) {
    const gameState = useGameStore.getState().gameState;
    
    if (gameState !== 'playing') {
      return;
    }
    
    // 更新背景滚动
    this.updateBackground(delta);
    
    // 玩家控制
    this.handlePlayerInput();
    
    // 生成障碍物
    this.obstacleTimer += delta;
    if (this.obstacleTimer > 1500) {
      this.spawnObstacle();
      this.obstacleTimer = 0;
    }
    
    // 生成金币
    this.coinTimer += delta;
    if (this.coinTimer > 800) {
      this.spawnCoins();
      this.coinTimer = 0;
    }
    
    // 生成道具
    this.powerUpTimer += delta;
    if (this.powerUpTimer > 8000) {
      this.spawnPowerUp();
      this.powerUpTimer = 0;
    }
    
    // 更新距离和得分
    this.distanceTimer += delta;
    if (this.distanceTimer > 1000) {
      useGameStore.getState().addScore(5);
      useGameStore.getState().updateStats({ 
        distance: useGameStore.getState().stats.distance + 1 
      });
      this.distanceTimer = 0;
    }
    
    // 清理屏幕外的对象
    this.cleanupOffscreenObjects();
    
    // 磁铁效果
    if (this.magnetActive) {
      this.applyMagnetEffect();
    }
    
    // 火箭效果
    if (this.rocketActive) {
      const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
      playerBody.setVelocityY(-200);
    }
  }

  private createBackground() {
    // 创建滚动的草地背景
    for (let i = 0; i < 10; i++) {
      const tile = this.add.rectangle(i * 100, 520, 100, 80, 0x90EE90);
      this.backgroundTiles.push(tile);
    }
  }

  private updateBackground(delta: number) {
    const speed = this.gameSpeed * delta / 1000;
    
    for (const tile of this.backgroundTiles) {
      tile.x -= speed;
      
      if (tile.x < -50) {
        tile.x = 850;
      }
    }
  }

  private handlePlayerInput() {
    const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    
    // 跳跃
    if (Phaser.Input.Keyboard.JustDown(this.spaceKey) && playerBody.touching.down) {
      playerBody.setVelocityY(-600);
      soundManager.playJump();
      this.isSliding = false;
      this.player.setText('🐻');
    }
    
    // 滑铲
    if (this.shiftKey.isDown && playerBody.touching.down && !this.isSliding) {
      this.isSliding = true;
      this.player.setText('🐻');
      playerBody.setSize(40, 20);
      this.time.delayedCall(500, () => {
        this.isSliding = false;
        playerBody.setSize(40, 40);
      });
    }
  }

  private spawnObstacle() {
    const obstacleTypes = [
      { emoji: '🪨', type: 'rock', y: 500 },
      { emoji: '🌳', type: 'log', y: 480 },
      { emoji: '🐝', type: 'bee', y: 400 },
    ];
    
    const obstacle = Phaser.Math.RND.pick(obstacleTypes);
    const obstacleObj = this.add.text(850, obstacle.y, obstacle.emoji, { fontSize: '40px' });
    this.physics.add.existing(obstacleObj);
    const body = obstacleObj.body as Phaser.Physics.Arcade.Body;
    body.setVelocityX(-this.gameSpeed);
    body.setAllowGravity(false);
    body.setSize(35, 35);
    
    this.obstacles.add(obstacleObj);
  }

  private spawnCoins() {
    const coinTypes = [
      { emoji: '🪙', type: 'normal', value: 10, chance: 0.7 },
      { emoji: '💎', type: 'diamond', value: 50, chance: 0.2 },
      { emoji: '⭐', type: 'star', value: 100, chance: 0.1 },
    ];
    
    const rand = Math.random();
    let coinType = coinTypes[0];
    
    if (rand < 0.1) {
      coinType = coinTypes[2]; // 星星
    } else if (rand < 0.3) {
      coinType = coinTypes[1]; // 钻石
    }
    
    // 随机生成地面或空中金币
    const isAirCoin = Math.random() > 0.5;
    const yPos = isAirCoin ? 350 : 480;
    
    // 生成金币链
    const chainLength = Phaser.Math.Between(3, 6);
    for (let i = 0; i < chainLength; i++) {
      const coin = this.add.text(850 + i * 50, yPos, coinType.emoji, { fontSize: '32px' });
      this.physics.add.existing(coin);
      const body = coin.body as Phaser.Physics.Arcade.Body;
      body.setVelocityX(-this.gameSpeed);
      body.setAllowGravity(false);
      body.setSize(28, 28);
      
      (coin as any).coinValue = coinType.value;
      (coin as any).coinType = coinType.type;
      
      this.coins.add(coin);
    }
  }

  private spawnPowerUp() {
    const powerUpTypes = [
      { emoji: '🛡️', type: 'shield' },
      { emoji: '🚀', type: 'rocket' },
      { emoji: '🏃', type: 'sprint' },
      { emoji: '🧲', type: 'magnet' },
    ];
    
    const powerUp = Phaser.Math.RND.pick(powerUpTypes);
    const powerUpObj = this.add.text(850, 400, powerUp.emoji, { fontSize: '36px' });
    this.physics.add.existing(powerUpObj);
    const body = powerUpObj.body as Phaser.Physics.Arcade.Body;
    body.setVelocityX(-this.gameSpeed);
    body.setAllowGravity(false);
    body.setSize(32, 32);
    
    (powerUpObj as any).powerUpType = powerUp.type;
    
    this.powerUpItems.add(powerUpObj);
  }

  private hitObstacle(
    player: Phaser.Types.Physics.Arcade.GameObjectWithBody,
    obstacle: Phaser.Types.Physics.Arcade.GameObjectWithBody
  ) {
    if (this.isInvincible) {
      obstacle.destroy();
      return;
    }
    
    // 摔倒效果
    soundManager.playCollision();
    useGameStore.getState().loseLife();
    useGameStore.getState().resetCombo();
    
    // 短暂无敌
    this.isInvincible = true;
    this.player.setAlpha(0.5);
    
    // 摔倒后快速恢复奖励
    this.time.delayedCall(1000, () => {
      this.isInvincible = false;
      this.player.setAlpha(1);
      useGameStore.getState().addScore(50);
    });
    
    obstacle.destroy();
    this.consecutiveObstacles = 0;
  }

  private collectCoin(
    player: Phaser.Types.Physics.Arcade.GameObjectWithBody,
    coin: Phaser.Types.Physics.Arcade.GameObjectWithBody
  ) {
    const coinValue = (coin as any).coinValue || 10;
    const coinType = (coin as any).coinType || 'normal';
    
    useGameStore.getState().addScore(coinValue);
    useGameStore.getState().addCoins(1);
    useGameStore.getState().incrementCombo();
    
    // 播放对应音效
    if (coinType === 'star') {
      soundManager.playStarCollect();
      // 幸运星激活磁铁效果
      this.activateMagnet();
    } else if (coinType === 'diamond') {
      soundManager.playDiamondCollect();
    } else {
      soundManager.playCoinCollect();
    }
    
    // 连击音效
    const combo = useGameStore.getState().stats.combo;
    if (combo > 0 && combo % 5 === 0) {
      soundManager.playCombo();
    }
    
    coin.destroy();
  }

  private collectPowerUp(
    player: Phaser.Types.Physics.Arcade.GameObjectWithBody,
    powerUp: Phaser.Types.Physics.Arcade.GameObjectWithBody
  ) {
    const powerUpType = (powerUp as any).powerUpType;
    
    soundManager.playPowerUp();
    useGameStore.getState().activatePowerUp(powerUpType);
    
    switch (powerUpType) {
      case 'shield':
        this.activateShield();
        break;
      case 'rocket':
        this.activateRocket();
        break;
      case 'sprint':
        this.activateSprint();
        break;
      case 'magnet':
        this.activateMagnet();
        break;
    }
    
    powerUp.destroy();
  }

  private activateShield() {
    this.isInvincible = true;
    this.player.setTint(0x00ffff);
    
    this.time.delayedCall(5000, () => {
      this.isInvincible = false;
      this.player.clearTint();
      useGameStore.getState().deactivatePowerUp('shield');
    });
  }

  private activateRocket() {
    this.rocketActive = true;
    
    this.time.delayedCall(3000, () => {
      this.rocketActive = false;
      useGameStore.getState().deactivatePowerUp('rocket');
    });
  }

  private activateSprint() {
    this.gameSpeed = 500;
    this.player.setTint(0xffff00);
    
    this.time.delayedCall(4000, () => {
      this.gameSpeed = 300;
      this.player.clearTint();
      useGameStore.getState().deactivatePowerUp('sprint');
    });
  }

  private activateMagnet() {
    this.magnetActive = true;
    
    this.time.delayedCall(5000, () => {
      this.magnetActive = false;
    });
  }

  private applyMagnetEffect() {
    const playerX = this.player.x;
    const playerY = this.player.y;
    
    this.coins.children.entries.forEach((coin) => {
      const coinObj = coin as Phaser.GameObjects.Text;
      const dx = playerX - coinObj.x;
      const dy = playerY - coinObj.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < 200) {
        const body = coinObj.body as Phaser.Physics.Arcade.Body;
        body.setVelocity(dx * 3, dy * 3);
      }
    });
  }

  private cleanupOffscreenObjects() {
    this.obstacles.children.entries.forEach((obj) => {
      if ((obj as Phaser.GameObjects.Text).x < -50) {
        obj.destroy();
        this.consecutiveObstacles++;
        useGameStore.getState().addScore(20);
        
        // 完美躲避5个障碍
        if (this.consecutiveObstacles >= 5) {
          this.activateSprint();
          this.consecutiveObstacles = 0;
        }
      }
    });
    
    this.coins.children.entries.forEach((obj) => {
      if ((obj as Phaser.GameObjects.Text).x < -50) {
        obj.destroy();
      }
    });
    
    this.powerUpItems.children.entries.forEach((obj) => {
      if ((obj as Phaser.GameObjects.Text).x < -50) {
        obj.destroy();
      }
    });
  }
}
