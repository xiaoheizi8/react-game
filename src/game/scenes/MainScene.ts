// 主游戏场景 - 横版跑酷
import Phaser from 'phaser';
import { useGameStore } from '../../store/gameStore';
import { soundManager } from '../../utils/soundManager';
import type { ThemeType } from '../../types/game';

export class MainScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Text;
  private ground!: Phaser.GameObjects.Rectangle;
  
  private obstacles!: Phaser.Physics.Arcade.Group;
  private coins!: Phaser.Physics.Arcade.Group;
  private powerUpItems!: Phaser.Physics.Arcade.Group;
  
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private spaceKey!: Phaser.Input.Keyboard.Key;
  private shiftKey!: Phaser.Input.Keyboard.Key;
  
  private gameSpeed = 400;
  private isSliding = false;
  private isInvincible = false;
  private magnetActive = false;
  private rocketActive = false;
  private canDoubleJump = true;
  private hasDoubleJumped = false;
  
  private obstacleTimer = 0;
  private coinTimer = 0;
  private powerUpTimer = 0;
  private distanceTimer = 0;
  private unluckyDecayTimer = 0;
  
  private consecutiveObstacles = 0;
  private backgroundTiles: Phaser.GameObjects.Rectangle[] = [];
  
  private currentTheme: ThemeType = 'city';
  private screenShakeIntensity = 0;
  
  // 玩家固定位置
  private playerX = 150;
  private playerGroundY = 480;
  
  // 因祸得福状态
  private blessingInDisguise = false;

  constructor() {
    super({ key: 'MainScene' });
  }

  create() {
    // 创建背景
    this.createBackground();
    
    // 创建地面
    this.ground = this.add.rectangle(400, 550, 800, 100, 0x8B7355);
    this.physics.add.existing(this.ground, true);
    
    // 创建玩家（倒霉熊）- 固定在屏幕左侧
    this.player = this.add.text(this.playerX, this.playerGroundY, '🐻', { fontSize: '48px' });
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
    
    // 设置键盘输入（只有跳跃和下滑）
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.spaceKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.shiftKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
    
    // 初始化音效
    soundManager.init();
    
    // 暴露方法给外部调用（移动端控制）
    (this as any).handleJump = this.handleJump.bind(this);
    (this as any).handleSlide = this.handleSlide.bind(this);
  }

  update(time: number, delta: number) {
    const gameState = useGameStore.getState().gameState;
    
    if (gameState !== 'playing') {
      return;
    }
    
    // 更新背景滚动
    this.updateBackground(delta);
    
    // 玩家控制（只有跳跃和下滑）
    this.handlePlayerInput();
    
    // 保持玩家X位置固定
    this.player.x = this.playerX;
    
    // 根据倒霉值调整游戏难度
    this.updateDifficultyByUnlucky();
    
    // 生成障碍物
    this.obstacleTimer += delta;
    const obstacleInterval = this.getObstacleInterval();
    if (this.obstacleTimer > obstacleInterval) {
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
      const newDistance = useGameStore.getState().stats.distance + 1;
      useGameStore.getState().updateStats({ 
        distance: newDistance,
        segmentProgress: newDistance,
      });
      
      // 检查段落切换（每1200米）
      if (newDistance % 1200 === 0) {
        this.switchTheme();
      }
      
      this.distanceTimer = 0;
    }
    
    // 倒霉值自然衰减
    this.unluckyDecayTimer += delta;
    if (this.unluckyDecayTimer > 2000) {
      useGameStore.getState().reduceUnluckyGauge(1);
      this.unluckyDecayTimer = 0;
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
    
    // 超大倒霉状态：屏幕轻微晃动
    const unluckyLevel = useGameStore.getState().getUnluckyLevel();
    if (unluckyLevel === 'super') {
      this.screenShakeIntensity = Math.sin(time / 100) * 2;
      this.cameras.main.setScroll(this.screenShakeIntensity, 0);
    } else {
      this.cameras.main.setScroll(0, 0);
    }
    
    // 更新玩家情绪动画
    this.updatePlayerEmotion();
  }

  private createBackground() {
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
    
    // 跳跃（空格键或上箭头）
    if (Phaser.Input.Keyboard.JustDown(this.spaceKey) || Phaser.Input.Keyboard.JustDown(this.cursors.up!)) {
      this.handleJump();
    }
    
    // 滑铲（Shift键或下箭头）
    if ((this.shiftKey.isDown || this.cursors.down!.isDown) && playerBody.touching.down && !this.isSliding) {
      this.handleSlide();
    }
  }

  private handleJump() {
    const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    
    // 一段跳
    if (playerBody.touching.down) {
      playerBody.setVelocityY(-600);
      soundManager.playJump();
      this.isSliding = false;
      this.player.setText('🐻');
      this.hasDoubleJumped = false;
      this.canDoubleJump = true;
      
      // 检查是否为完美跳跃（在障碍物附近）
      this.checkPerfectJump();
    }
    // 二段跳
    else if (this.canDoubleJump && !this.hasDoubleJumped) {
      playerBody.setVelocityY(-500);
      soundManager.playJump();
      this.hasDoubleJumped = true;
      this.canDoubleJump = false;
      useGameStore.getState().incrementPerfectJumps();
    }
  }

  private handleSlide() {
    const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    
    this.isSliding = true;
    this.player.setText('🐻');
    playerBody.setSize(40, 20);
    
    this.time.delayedCall(500, () => {
      this.isSliding = false;
      playerBody.setSize(40, 40);
    });
  }

  private checkPerfectJump() {
    // 检查附近是否有障碍物
    let hasPerfectJump = false;
    
    this.obstacles.children.entries.forEach((obstacle) => {
      const obstacleObj = obstacle as Phaser.GameObjects.Text;
      const distance = Math.abs(obstacleObj.x - this.player.x);
      
      if (distance < 100 && distance > 50) {
        hasPerfectJump = true;
      }
    });
    
    if (hasPerfectJump) {
      useGameStore.getState().incrementPerfectJumps();
      useGameStore.getState().reduceUnluckyGauge(10);
    }
  }

  private updateDifficultyByUnlucky() {
    const unluckyLevel = useGameStore.getState().getUnluckyLevel();
    
    // 小倒霉状态：碰撞箱缩小10%
    if (unluckyLevel === 'small') {
      const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
      if (!this.isSliding) {
        playerBody.setSize(36, 36);
      }
    } else {
      const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
      if (!this.isSliding) {
        playerBody.setSize(40, 40);
      }
    }
  }

  private getObstacleInterval(): number {
    const unluckyLevel = useGameStore.getState().getUnluckyLevel();
    
    // 超大倒霉状态：障碍物生成频率+25%
    if (unluckyLevel === 'super') {
      return 1200; // 1.5s * 0.8 = 1.2s
    }
    
    return 1500;
  }

  private spawnObstacle() {
    // 根据主题选择障碍物
    const currentTheme = this.currentTheme;
    let obstacleTypes: any[] = [];
    
    if (currentTheme === 'city') {
      obstacleTypes = [
        // 地面障碍物（需要跳跃）
        { emoji: '🪨', type: 'ground', y: 500, size: '40px', canSlide: false },
        { emoji: '🚧', type: 'ground', y: 490, size: '45px', canSlide: false },
        { emoji: '🕳️', type: 'ground', y: 510, size: '50px', canSlide: false },
        // 低矮障碍物（可以滑铲）
        { emoji: '📦', type: 'low', y: 470, size: '42px', canSlide: true },
        // 空中障碍物（导弹、飞鸟等，需要下滑）
        { emoji: '🚀', type: 'air', y: 380, size: '45px', canSlide: false },
        { emoji: '🐝', type: 'air', y: 400, size: '38px', canSlide: false },
      ];
    } else if (currentTheme === 'forest') {
      obstacleTypes = [
        // 地面障碍物
        { emoji: '🪵', type: 'ground', y: 495, size: '40px', canSlide: false },
        { emoji: '🍄', type: 'ground', y: 500, size: '35px', canSlide: false },
        // 低矮障碍物
        { emoji: '🌳', type: 'low', y: 470, size: '48px', canSlide: true },
        // 空中障碍物
        { emoji: '🐝', type: 'air', y: 380, size: '38px', canSlide: false },
        { emoji: '🦅', type: 'air', y: 350, size: '40px', canSlide: false },
      ];
    } else {
      obstacleTypes = [
        // 地面障碍物
        { emoji: '🧊', type: 'ground', y: 500, size: '40px', canSlide: false },
        { emoji: '⛄', type: 'ground', y: 485, size: '45px', canSlide: false },
        // 低矮障碍物
        { emoji: '🏔️', type: 'low', y: 470, size: '50px', canSlide: true },
        // 空中障碍物
        { emoji: '❄️', type: 'air', y: 400, size: '35px', canSlide: false },
      ];
    }
    
    // 随机选择障碍物
    const obstacle = Phaser.Math.RND.pick(obstacleTypes);
    
    // 障碍物从屏幕右侧生成，向左移动（横版跑酷）
    const obstacleObj = this.add.text(850, obstacle.y, obstacle.emoji, { fontSize: obstacle.size });
    this.physics.add.existing(obstacleObj);
    const body = obstacleObj.body as Phaser.Physics.Arcade.Body;
    
    // 障碍物向左移动（模拟玩家向前跑）
    body.setVelocityX(-this.gameSpeed);
    body.setAllowGravity(false);
    body.setSize(35, 35);
    
    (obstacleObj as any).obstacleType = obstacle.type;
    (obstacleObj as any).canSlide = obstacle.canSlide;
    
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
      coinType = coinTypes[2];
    } else if (rand < 0.3) {
      coinType = coinTypes[1];
    }
    
    // 金币可以在地面或空中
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
      { emoji: '🛡️', type: 'shield', y: 400, size: '36px', rarity: 0.25 },
      { emoji: '🚀', type: 'rocket', y: 380, size: '38px', rarity: 0.2 },
      { emoji: '🏃', type: 'sprint', y: 420, size: '36px', rarity: 0.25 },
      { emoji: '🧲', type: 'magnet', y: 410, size: '35px', rarity: 0.3 },
      { emoji: '❤️', type: 'life', y: 400, size: '34px', rarity: 0.1 },
      { emoji: '📈', type: 'multiplier', y: 390, size: '35px', rarity: 0.15 },
      { emoji: '⭐', type: 'invincible', y: 400, size: '40px', rarity: 0.08 },
    ];
    
    // 根据稀有度随机选择道具
    const rand = Math.random();
    let cumulativeProbability = 0;
    let selectedPowerUp = powerUpTypes[0];
    
    for (const powerUp of powerUpTypes) {
      cumulativeProbability += powerUp.rarity;
      if (rand <= cumulativeProbability) {
        selectedPowerUp = powerUp;
        break;
      }
    }
    
    const powerUpObj = this.add.text(850, selectedPowerUp.y, selectedPowerUp.emoji, { 
      fontSize: selectedPowerUp.size 
    });
    this.physics.add.existing(powerUpObj);
    const body = powerUpObj.body as Phaser.Physics.Arcade.Body;
    body.setVelocityX(-this.gameSpeed);
    body.setAllowGravity(false);
    body.setSize(32, 32);
    
    (powerUpObj as any).powerUpType = selectedPowerUp.type;
    
    // 道具闪烁效果
    this.tweens.add({
      targets: powerUpObj,
      alpha: 0.5,
      duration: 500,
      yoyo: true,
      repeat: -1,
    });
    
    this.powerUpItems.add(powerUpObj);
  }

  private hitObstacle(
    player: Phaser.Types.Physics.Arcade.GameObjectWithBody,
    obstacle: Phaser.Types.Physics.Arcade.GameObjectWithBody
  ) {
    // 因祸得福：爬起瞬间撞障碍，障碍变金币
    if (this.blessingInDisguise) {
      this.convertObstacleToCoin(obstacle as Phaser.GameObjects.Text);
      this.blessingInDisguise = false;
      return;
    }
    
    if (this.isInvincible) {
      obstacle.destroy();
      return;
    }
    
    // 摔倒效果
    soundManager.playCollision();
    useGameStore.getState().loseLife();
    useGameStore.getState().resetCombo();
    useGameStore.getState().resetPerfectJumps();
    
    // 增加倒霉值
    useGameStore.getState().addUnluckyGauge(15);
    
    // 短暂无敌
    this.isInvincible = true;
    this.player.setAlpha(0.5);
    
    // 0.8s后爬起，爬起瞬间0.5s无敌闪光
    this.time.delayedCall(800, () => {
      this.player.setAlpha(1);
      
      // 激活因祸得福状态
      this.blessingInDisguise = true;
      
      this.time.delayedCall(500, () => {
        this.isInvincible = false;
        this.blessingInDisguise = false;
        useGameStore.getState().addScore(50);
      });
    });
    
    obstacle.destroy();
    this.consecutiveObstacles = 0;
  }

  private convertObstacleToCoin(obstacle: Phaser.GameObjects.Text) {
    // 障碍变金币特效
    obstacle.setText('💰');
    soundManager.playStarCollect();
    useGameStore.getState().addScore(100);
    useGameStore.getState().addCoins(10);
    
    this.time.delayedCall(200, () => {
      obstacle.destroy();
    });
  }

  private collectCoin(
    player: Phaser.Types.Physics.Arcade.GameObjectWithBody,
    coin: Phaser.Types.Physics.Arcade.GameObjectWithBody
  ) {
    const coinValue = (coin as any).coinValue || 10;
    const coinType = (coin as any).coinType || 'normal';
    
    useGameStore.getState().addScore(coinValue);
    useGameStore.getState().addCoins(1);
    useGameStore.getState().addCurrency('coins', 1);
    useGameStore.getState().incrementCombo();
    
    if (coinType === 'star') {
      soundManager.playStarCollect();
      useGameStore.getState().reduceUnluckyGauge(30);
      this.activateMagnet();
    } else if (coinType === 'diamond') {
      soundManager.playDiamondCollect();
    } else {
      soundManager.playCoinCollect();
    }
    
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
      case 'life':
        this.activateExtraLife();
        break;
      case 'multiplier':
        this.activateMultiplier();
        break;
      case 'invincible':
        this.activateInvincible();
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
    this.isInvincible = true;
    this.player.setTint(0xffff00);
    
    this.time.delayedCall(4000, () => {
      this.gameSpeed = 300;
      this.isInvincible = false;
      this.player.clearTint();
      useGameStore.getState().deactivatePowerUp('sprint');
    });
  }

  private activateMagnet() {
    this.magnetActive = true;
    
    // 根据升级等级调整持续时间
    const magnetLevel = useGameStore.getState().getUpgradeLevel('magnet_duration');
    const duration = 5000 + magnetLevel * 200;
    
    this.time.delayedCall(duration, () => {
      this.magnetActive = false;
    });
  }
  
  private activateExtraLife() {
    const currentLives = useGameStore.getState().stats.lives;
    useGameStore.getState().updateStats({ lives: Math.min(currentLives + 1, 5) });
    
    // 显示特效
    const lifeText = this.add.text(this.player.x, this.player.y - 50, '+1 生命', {
      fontSize: '24px',
      color: '#ff0000',
    });
    
    this.tweens.add({
      targets: lifeText,
      y: lifeText.y - 50,
      alpha: 0,
      duration: 1000,
      onComplete: () => lifeText.destroy(),
    });
  }
  
  private activateMultiplier() {
    const currentMultiplier = useGameStore.getState().stats.multiplier;
    useGameStore.getState().updateStats({ multiplier: currentMultiplier + 1 });
    
    // 10秒后恢复
    this.time.delayedCall(10000, () => {
      const newMultiplier = useGameStore.getState().stats.multiplier;
      useGameStore.getState().updateStats({ multiplier: Math.max(1, newMultiplier - 1) });
    });
    
    // 显示特效
    const multiplierText = this.add.text(this.player.x, this.player.y - 50, '得分倍增！', {
      fontSize: '28px',
      color: '#ffd700',
    });
    
    this.tweens.add({
      targets: multiplierText,
      y: multiplierText.y - 50,
      alpha: 0,
      duration: 1500,
      onComplete: () => multiplierText.destroy(),
    });
  }
  
  private activateInvincible() {
    this.isInvincible = true;
    this.player.setTint(0xffd700);
    
    // 闪烁效果
    this.tweens.add({
      targets: this.player,
      alpha: 0.5,
      duration: 200,
      yoyo: true,
      repeat: 25,
    });
    
    this.time.delayedCall(10000, () => {
      this.isInvincible = false;
      this.player.clearTint();
      this.player.setAlpha(1);
    });
    
    // 显示特效
    const invincibleText = this.add.text(this.player.x, this.player.y - 50, '⭐ 无敌状态！', {
      fontSize: '32px',
      color: '#ffff00',
    });
    
    this.tweens.add({
      targets: invincibleText,
      y: invincibleText.y - 50,
      alpha: 0,
      duration: 2000,
      onComplete: () => invincibleText.destroy(),
    });
  }

  private applyMagnetEffect() {
    const playerX = this.player.x;
    const playerY = this.player.y;
    
    // 小倒霉状态：磁铁范围-20%
    const unluckyLevel = useGameStore.getState().getUnluckyLevel();
    const magnetRange = unluckyLevel === 'small' ? 160 : 200;
    
    this.coins.children.entries.forEach((coin) => {
      const coinObj = coin as Phaser.GameObjects.Text;
      const dx = playerX - coinObj.x;
      const dy = playerY - coinObj.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < magnetRange) {
        const body = coinObj.body as Phaser.Physics.Arcade.Body;
        body.setVelocity(dx * 3, dy * 3);
      }
    });
  }

  private updatePlayerEmotion() {
    const unluckyLevel = useGameStore.getState().getUnluckyLevel();
    const perfectJumps = useGameStore.getState().stats.perfectJumps;
    
    // 连续3次完美跳跃，回头做鬼脸
    if (perfectJumps === 3) {
      this.player.setText('😜');
      this.time.delayedCall(1000, () => {
        this.player.setText('🐻');
        useGameStore.getState().resetPerfectJumps();
      });
    }
    
    // 小倒霉状态：踉跄姿势
    if (unluckyLevel === 'small' && !this.isSliding) {
      this.player.setText('😰');
    } else if (unluckyLevel === 'super' && !this.isSliding) {
      this.player.setText('😱');
    } else if (unluckyLevel === 'normal' && !this.isSliding && perfectJumps < 3) {
      this.player.setText('🐻');
    }
  }

  private switchTheme() {
    const themes: ThemeType[] = ['city', 'forest', 'snow'];
    const currentIndex = themes.indexOf(this.currentTheme);
    this.currentTheme = themes[(currentIndex + 1) % themes.length];
    
    useGameStore.getState().updateStats({ currentTheme: this.currentTheme });
    
    // 更新背景颜色
    const colors = {
      city: 0x87CEEB,
      forest: 0x228B22,
      snow: 0xE0FFFF,
    };
    
    this.cameras.main.setBackgroundColor(colors[this.currentTheme]);
    
    // 奖励金螺丝
    useGameStore.getState().addCurrency('screws', 1);
  }

  private cleanupOffscreenObjects() {
    this.obstacles.children.entries.forEach((obj) => {
      if ((obj as Phaser.GameObjects.Text).x < -50) {
        obj.destroy();
        this.consecutiveObstacles++;
        useGameStore.getState().addScore(20);
        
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
