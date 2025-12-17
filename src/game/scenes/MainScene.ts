// 主游戏场景 - 三跑道跑酷
import Phaser from 'phaser';
import { useGameStore } from '../../store/gameStore';
import { useTaskStore } from '../../store/taskStore';
import { soundManager } from '../../utils/soundManager';
import { getDifficultyConfig } from '../../config/difficulty';
import type { LaneType, ThemeType } from '../../types/game';
import { TrapsAndItemsManager } from '../systems/TrapsAndItemsManager';
import { EmotionSystem } from '../systems/EmotionSystem';
import { ParticleSystem } from '../systems/ParticleSystem';

export class MainScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Text;
  private ground!: Phaser.GameObjects.Rectangle;
  private lanes: { left: Phaser.GameObjects.Rectangle[]; center: Phaser.GameObjects.Rectangle[]; right: Phaser.GameObjects.Rectangle[] } = {
    left: [],
    center: [],
    right: [],
  };
  
  private obstacles!: Phaser.Physics.Arcade.Group;
  private coins!: Phaser.Physics.Arcade.Group;
  private powerUpItems!: Phaser.Physics.Arcade.Group;
  
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private spaceKey!: Phaser.Input.Keyboard.Key;
  private shiftKey!: Phaser.Input.Keyboard.Key;
  private aKey!: Phaser.Input.Keyboard.Key;
  private dKey!: Phaser.Input.Keyboard.Key;
  
  private baseGameSpeed = 400; // 基础游戏速度
  private gameSpeed = 400; // 实际游戏速度（会根据难度调整）
  private isSliding = false;
  private isInvincible = false;
  private magnetActive = false;
  
  // 新增系统
  private emotionSystem!: EmotionSystem;
  private particleSystem!: ParticleSystem;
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
  
  private lanePositions = { left: 250, center: 400, right: 550 };
  private currentTheme: ThemeType = 'city';
  private screenShakeIntensity = 0;
  
  // 因祸得福状态
  private blessingInDisguise = false;
  
  // 陷阱和道具管理器
  private trapsAndItemsManager!: TrapsAndItemsManager;
  
  // 特殊状态
  private isStunned = false;
  private isFrozen = false;
  private isLifted = false;
  private scoreMultiplier = 1;
  
  // 任务追踪
  private sessionCoinsCollected = 0;
  private sessionJumps = 0;
  private sessionSlideDodges = 0;
  private sessionItemsUsed = 0;
  private lastSlideTime = 0;

  constructor() {
    super({ key: 'MainScene' });
  }

  create() {
    // 应用难度配置
    const difficulty = useGameStore.getState().difficulty;
    const difficultyConfig = getDifficultyConfig(difficulty);
    this.gameSpeed = this.baseGameSpeed * difficultyConfig.gameSpeed;
    
    // 创建背景
    this.createBackground();
    
    // 创建三条跑道
    this.createLanes();
    
    // 创建地面
    this.ground = this.add.rectangle(400, 550, 800, 100, 0x8B7355);
    this.physics.add.existing(this.ground, true);
    
    // 创建玩家（倒霉熊）
    this.player = this.add.text(400, 450, '🐻', { fontSize: '48px' });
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
    this.aKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.dKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    
    // 初始化音效
    soundManager.init();
    
    // 初始化陷阱和道具管理器
    this.trapsAndItemsManager = new TrapsAndItemsManager(this);
    
    // 初始化表情系统
    this.emotionSystem = new EmotionSystem(this, this.player);
    
    // 初始化粒子系统
    this.particleSystem = new ParticleSystem(this);
    
    // 监听陷阱和道具事件
    this.events.on('player-in-miasma', this.handleMiasmaEffect, this);
    this.events.on('player-hit-wrench', this.handleWrenchHit, this);
    this.events.on('player-lifted', this.handleLiftedByDrone, this);
    this.events.on('player-released', this.handleReleasedByDrone, this);
    this.events.on('player-frozen', this.handleFrozen, this);
    this.events.on('player-burned', this.handleBurned, this);
    this.events.on('player-shocked', this.handleShocked, this);
    this.events.on('player-exploded', this.handleExploded, this);
    this.events.on('player-poisoned', this.handlePoisoned, this);
    this.events.on('player-rocket-active', this.handleRocketActive, this);
    this.events.on('player-rocket-end', this.handleRocketEnd, this);
    this.events.on('player-magnet-active', this.handleMagnetActive, this);
    this.events.on('player-multiplier-active', this.handleMultiplierActive, this);
    this.events.on('player-multiplier-end', this.handleMultiplierEnd, this);
    this.events.on('player-spring-jump', this.handleSpringJump, this);
    this.events.on('player-collect-heart', this.handleCollectHeart, this);
    
    // 暴露方法给外部调用（移动端控制）
    (this as any).handleJump = this.handleJump.bind(this);
    (this as any).handleSlide = this.handleSlide.bind(this);
  }

  update(time: number, delta: number) {
    const gameState = useGameStore.getState().gameState;
    
    if (gameState !== 'playing') {
      return;
    }
    
    // 获取玩家物理体（整个update方法中使用）
    const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    
    // 更新背景滚动
    this.updateBackground(delta);
    
    // 更新跑道视觉效果
    this.updateLanes();
    
    // 玩家控制（如果没有被控制）
    if (!this.isStunned && !this.isFrozen && !this.isLifted) {
      this.handlePlayerInput();
    }
    
    // 更新陷阱和道具系统
    this.trapsAndItemsManager.update(
      delta,
      this.player.x,
      this.player.y,
      Math.abs(playerBody.velocity.x)
    );
    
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
      // 根据难度调整每秒得分
      const difficulty = useGameStore.getState().difficulty;
      const difficultyConfig = getDifficultyConfig(difficulty);
      useGameStore.getState().addScore(difficultyConfig.scorePerSecond);
      
      const newDistance = useGameStore.getState().stats.distance + 1;
      useGameStore.getState().updateStats({ 
        distance: newDistance,
        segmentProgress: newDistance,
      });
      
      // 任务追踪：距离
      useTaskStore.getState().trackEvent({ type: 'distance_traveled', distance: newDistance });
      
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
    
    // 超大倒霉状态：屏幕轻微晃动
    const unluckyLevel = useGameStore.getState().getUnluckyLevel();
    if (unluckyLevel === 'super') {
      this.screenShakeIntensity = Math.sin(time / 100) * 2;
      this.cameras.main.setScroll(this.screenShakeIntensity, 0);
    } else {
      this.cameras.main.setScroll(0, 0);
    }
    
    // 限制玩家位置：不能到地下，只能在跑道上方
    if (this.player.y > 480) {
      this.player.y = 480;
      playerBody.setVelocityY(0);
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

  private createLanes() {
    const laneWidth = 150;
    
    // 左跑道
    for (let i = 0; i < 3; i++) {
      const tile = this.add.rectangle(250, i * 200, laneWidth, 200, 0x888888, 0.1);
      this.lanes.left.push(tile);
    }
    
    // 中跑道
    for (let i = 0; i < 3; i++) {
      const tile = this.add.rectangle(400, i * 200, laneWidth, 200, 0x888888, 0.1);
      this.lanes.center.push(tile);
    }
    
    // 右跑道
    for (let i = 0; i < 3; i++) {
      const tile = this.add.rectangle(550, i * 200, laneWidth, 200, 0x888888, 0.1);
      this.lanes.right.push(tile);
    }
  }

  private updateLanes() {
    const currentLane = useGameStore.getState().stats.currentLane;
    
    // 高亮当前跑道
    Object.keys(this.lanes).forEach((lane) => {
      const alpha = lane === currentLane ? 0.3 : 0.1;
      this.lanes[lane as LaneType].forEach((tile) => {
        tile.setAlpha(alpha);
      });
    });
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
    const currentLane = useGameStore.getState().stats.currentLane;
    const targetX = this.lanePositions[currentLane];
    
    // 平滑移动到目标跑道
    if (Math.abs(this.player.x - targetX) > 5) {
      const direction = targetX > this.player.x ? 1 : -1;
      this.player.x += direction * 10;
    }
    
    // 跳跃
    if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      this.handleJump();
    }
    
    // 滑铲
    if (this.shiftKey.isDown && playerBody.touching.down && !this.isSliding) {
      this.handleSlide();
    }
    
    // 左右切换跑道
    if (Phaser.Input.Keyboard.JustDown(this.aKey) || Phaser.Input.Keyboard.JustDown(this.cursors.left!)) {
      this.switchLane('left');
    }
    if (Phaser.Input.Keyboard.JustDown(this.dKey) || Phaser.Input.Keyboard.JustDown(this.cursors.right!)) {
      this.switchLane('right');
    }
  }

  private switchLane(direction: 'left' | 'right') {
    const currentLane = useGameStore.getState().stats.currentLane;
    let newLane: LaneType = currentLane;
    
    if (direction === 'left') {
      if (currentLane === 'center') newLane = 'left';
      else if (currentLane === 'right') newLane = 'center';
    } else {
      if (currentLane === 'center') newLane = 'right';
      else if (currentLane === 'left') newLane = 'center';
    }
    
    if (newLane !== currentLane) {
      useGameStore.getState().changeLane(newLane);
      soundManager.playCombo();
    }
  }

  private handleJump() {
    const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    
    // 火箭激活时禁止跳跃（避免卡在半空）
    if (this.rocketActive) {
      return;
    }
    
    // 一段跳
    if (playerBody.touching.down) {
      playerBody.setVelocityY(-600);
      soundManager.playJump();
      this.isSliding = false;
      this.hasDoubleJumped = false;
      this.canDoubleJump = true;
      
      // 任务追踪：跳跃
      this.sessionJumps++;
      useTaskStore.getState().trackEvent({ type: 'jump_performed' });
      
      // 跳跃粒子效果
      this.particleSystem.createJumpDust(this.player.x, this.player.y);
      
      // 跳跃动画：放大
      this.tweens.add({
        targets: this.player,
        scale: 1.2,
        duration: 100,
        yoyo: true,
        ease: 'Quad.easeOut'
      });
      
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
      
      // 任务追踪：跳跃
      this.sessionJumps++;
      useTaskStore.getState().trackEvent({ type: 'jump_performed' });
      
      // 二段跳粒子效果
      this.particleSystem.createJumpDust(this.player.x, this.player.y);
      
      // 二段跳动画：旋转
      this.tweens.add({
        targets: this.player,
        rotation: Math.PI * 2,
        duration: 400,
        ease: 'Quad.easeOut'
      });
    }
  }

  private handleSlide() {
    const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    
    this.isSliding = true;
    this.lastSlideTime = this.time.now;
    this.player.setText('🐻');
    
    // 滑行时降低碰撞体高度，并调整偏移确保底部对齐
    playerBody.setSize(40, 20);
    playerBody.setOffset(0, 20); // 向下偏移20像素，保持底部位置不变
    
    this.time.delayedCall(500, () => {
      this.isSliding = false;
      
      // 恢复碰撞体大小和偏移
      playerBody.setSize(40, 40);
      playerBody.setOffset(0, 0);
      
      // 确保玩家在地面上（防止悬空）
      if (this.player.y < 450) {
        this.player.y = 450;
      }
      
      // 检查滑铲期间是否躲过障碍物
      this.checkSlideDodge();
    });
  }

  private checkSlideDodge() {
    // 检查滑铲期间是否有障碍物经过
    let dodgedObstacle = false;
    
    this.obstacles.children.entries.forEach((obstacle) => {
      const obstacleObj = obstacle as Phaser.GameObjects.Text;
      const distance = Math.abs(obstacleObj.x - this.player.x);
      
      // 如果障碍物刚好经过玩家位置（在玩家后方50-150像素）
      if (distance < 150 && obstacleObj.x < this.player.x) {
        dodgedObstacle = true;
      }
    });
    
    if (dodgedObstacle) {
      this.sessionSlideDodges++;
      useTaskStore.getState().trackEvent({ type: 'slide_dodge_success' });
    }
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
    const difficulty = useGameStore.getState().difficulty;
    const difficultyConfig = getDifficultyConfig(difficulty);
    
    // 超大倒霉状态：障碍物生成频率更高（在难度基础上再减少20%）
    if (unluckyLevel === 'super') {
      return difficultyConfig.obstacleSpawnMin * 0.8;
    }
    
    // 根据难度返回随机间隔
    return Phaser.Math.Between(
      difficultyConfig.obstacleSpawnMin,
      difficultyConfig.obstacleSpawnMax
    );
  }

  private spawnObstacle() {
    const currentLane = useGameStore.getState().stats.currentLane;
    const lanes: LaneType[] = ['left', 'center', 'right'];
    
    // 随机选择一个跑道（优先不是当前跑道）
    const availableLanes = lanes.filter(l => l !== currentLane);
    const targetLane = Phaser.Math.RND.pick(availableLanes.length > 0 ? availableLanes : lanes);
    const laneX = this.lanePositions[targetLane];
    
    // 根据主题选择障碍物
    const currentTheme = this.currentTheme;
    let obstacleTypes: any[] = [];
    
    if (currentTheme === 'city') {
      obstacleTypes = [
        // 地刺（固定在地面）
        { emoji: '🔺', type: 'spike', y: 500, size: '40px', canSlide: false, flying: false },
        { emoji: '🪨', type: 'ground', y: 500, size: '40px', canSlide: false, flying: false },
        { emoji: '🚧', type: 'barrier', y: 500, size: '42px', canSlide: false, flying: false },
        { emoji: '🛢️', type: 'barrel', y: 495, size: '40px', canSlide: false, flying: false },
        { emoji: '🗑️', type: 'trash', y: 495, size: '40px', canSlide: false, flying: false },
        // 横向飞行障碍物（导弹从右侧飞来）
        { emoji: '🚀', type: 'missile', y: 400, size: '45px', canSlide: false, flying: true },
        { emoji: '🐝', type: 'bee', y: 380, size: '38px', canSlide: false, flying: true },
        { emoji: '🚗', type: 'car', y: 420, size: '42px', canSlide: false, flying: true },
        // 低矮障碍物
        { emoji: '📦', type: 'box', y: 470, size: '42px', canSlide: true, flying: false },
        { emoji: '🛒', type: 'cart', y: 470, size: '40px', canSlide: true, flying: false },
        { emoji: '🪑', type: 'chair', y: 475, size: '38px', canSlide: true, flying: false },
      ];
    } else if (currentTheme === 'forest') {
      obstacleTypes = [
        // 地刺
        { emoji: '🔺', type: 'spike', y: 500, size: '40px', canSlide: false, flying: false },
        { emoji: '🪵', type: 'log', y: 495, size: '40px', canSlide: false, flying: false },
        { emoji: '🪨', type: 'rock', y: 500, size: '40px', canSlide: false, flying: false },
        { emoji: '🍄', type: 'mushroom', y: 495, size: '38px', canSlide: false, flying: false },
        // 横向飞行
        { emoji: '🐝', type: 'bee', y: 380, size: '38px', canSlide: false, flying: true },
        { emoji: '🦅', type: 'eagle', y: 350, size: '40px', canSlide: false, flying: true },
        { emoji: '🦇', type: 'bat', y: 370, size: '38px', canSlide: false, flying: true },
        // 低矮障碍物
        { emoji: '🌳', type: 'tree', y: 470, size: '48px', canSlide: true, flying: false },
        { emoji: '🪜', type: 'ladder', y: 470, size: '40px', canSlide: true, flying: false },
      ];
    } else {
      obstacleTypes = [
        // 地刺
        { emoji: '🔺', type: 'spike', y: 500, size: '40px', canSlide: false, flying: false },
        { emoji: '🧊', type: 'ice', y: 500, size: '40px', canSlide: false, flying: false },
        { emoji: '🪨', type: 'icerock', y: 500, size: '40px', canSlide: false, flying: false },
        // 横向飞行
        { emoji: '❄️', type: 'snowflake', y: 400, size: '35px', canSlide: false, flying: true },
        { emoji: '🌨️', type: 'snowcloud', y: 380, size: '38px', canSlide: false, flying: true },
        // 低矮障碍物
        { emoji: '⛄', type: 'snowman', y: 470, size: '45px', canSlide: true, flying: false },
        { emoji: '🎿', type: 'ski', y: 475, size: '40px', canSlide: true, flying: false },
      ];
    }
    
    // 随机选择障碍物
    const obstacle = Phaser.Math.RND.pick(obstacleTypes);
    
    let obstacleObj: Phaser.GameObjects.Text;
    
    if (obstacle.flying) {
      // 横向飞行障碍物：从屏幕右侧飞向目标跑道
      obstacleObj = this.add.text(850, obstacle.y, obstacle.emoji, { fontSize: obstacle.size });
      this.physics.add.existing(obstacleObj);
      const body = obstacleObj.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(false);
      body.setSize(35, 35);
      
      // 使用Tween让障碍物飞向目标跑道
      this.tweens.add({
        targets: obstacleObj,
        x: laneX,
        duration: 1500,
        ease: 'Linear',
      });
    } else {
      // 地面固定障碍物：直接在跑道上生成，通过背景滚动效果接近
      obstacleObj = this.add.text(laneX, obstacle.y, obstacle.emoji, { fontSize: obstacle.size });
      this.physics.add.existing(obstacleObj);
      const body = obstacleObj.body as Phaser.Physics.Arcade.Body;
      body.setVelocityX(-this.gameSpeed);
      body.setAllowGravity(false);
      body.setSize(35, 35);
    }
    
    (obstacleObj as any).targetLane = targetLane;
    (obstacleObj as any).obstacleType = obstacle.type;
    (obstacleObj as any).canSlide = obstacle.canSlide;
    (obstacleObj as any).isFlying = obstacle.flying;
    
    this.obstacles.add(obstacleObj);
  }

  private spawnCoins() {
    // 根据难度调整金币生成概率
    const difficulty = useGameStore.getState().difficulty;
    const difficultyConfig = getDifficultyConfig(difficulty);
    
    if (Math.random() > difficultyConfig.coinSpawnChance) {
      return; // 不生成金币
    }
    
    const lanes: LaneType[] = ['left', 'center', 'right'];
    const targetLane = Phaser.Math.RND.pick(lanes);
    const laneX = this.lanePositions[targetLane];
    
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
    
    // 生成金币链（在跑道上）
    const chainLength = Phaser.Math.Between(3, 6);
    for (let i = 0; i < chainLength; i++) {
      const coin = this.add.text(laneX, yPos - i * 60, coinType.emoji, { fontSize: '32px' });
      this.physics.add.existing(coin);
      const body = coin.body as Phaser.Physics.Arcade.Body;
      body.setVelocityX(-this.gameSpeed);
      body.setAllowGravity(false);
      body.setSize(28, 28);
      
      (coin as any).coinValue = coinType.value;
      (coin as any).coinType = coinType.type;
      (coin as any).targetLane = targetLane;
      
      this.coins.add(coin);
    }
  }

  private spawnPowerUp() {
    const lanes: LaneType[] = ['left', 'center', 'right'];
    const targetLane = Phaser.Math.RND.pick(lanes);
    const laneX = this.lanePositions[targetLane];
    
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
    
    const powerUpObj = this.add.text(laneX, selectedPowerUp.y, selectedPowerUp.emoji, { 
      fontSize: selectedPowerUp.size 
    });
    this.physics.add.existing(powerUpObj);
    const body = powerUpObj.body as Phaser.Physics.Arcade.Body;
    body.setVelocityX(-this.gameSpeed);
    body.setAllowGravity(false);
    body.setSize(32, 32);
    
    (powerUpObj as any).powerUpType = selectedPowerUp.type;
    (powerUpObj as any).targetLane = targetLane;
    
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
    player: Phaser.GameObjects.GameObject,
    obstacle: Phaser.GameObjects.GameObject
  ) {
    const obstacleObj = obstacle as Phaser.GameObjects.Text;
    
    // 因祸得福：爬起瞬间撞障碍，障碍变金币
    if (this.blessingInDisguise) {
      this.convertObstacleToCoin(obstacleObj);
      this.blessingInDisguise = false;
      return;
    }
    
    if (this.isInvincible) {
      // 立即销毁障碍物，不留在屏幕上
      obstacle.destroy();
      return;
    }
    
    // 爆炸粒子效果（障碍物位置）
    this.particleSystem.createCollisionEffect(obstacleObj.x, obstacleObj.y);
    
    // 立即销毁障碍物（爆炸后消失）
    obstacle.destroy();
    
    // 碰撞粒子效果（玩家位置）
    this.particleSystem.createCollisionEffect(this.player.x, this.player.y);
    
    // 受惊表情
    this.emotionSystem.setEmotion('scared', 500);
    this.emotionSystem.addEmotionEffect('scared');
    
    // 摔倒效果 - 扣血而不是扣分
    soundManager.playCollision();
    useGameStore.getState().loseLife(); // 扣1条命（血）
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
      this.emotionSystem.resetEmotion();
      
      // 激活因祸得福状态
      this.blessingInDisguise = true;
      
      this.time.delayedCall(500, () => {
        this.isInvincible = false;
        this.blessingInDisguise = false;
        // 爬起后奖励分数（不扣血）
        useGameStore.getState().addScore(50);
      });
    });
    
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
    player: Phaser.GameObjects.GameObject,
    coin: Phaser.GameObjects.GameObject
  ) {
    const coinValue = (coin as any).coinValue || 10;
    const coinType = (coin as any).coinType || 'normal';
    const coinObj = coin as Phaser.GameObjects.Text;
    
    // 收集粒子效果
    this.particleSystem.createCoinCollectEffect(coinObj.x, coinObj.y);
    
    useGameStore.getState().addScore(coinValue);
    useGameStore.getState().addCoins(1);
    useGameStore.getState().addCurrency('coins', 1);
    useGameStore.getState().incrementCombo();
    
    // 任务追踪：金币收集
    this.sessionCoinsCollected++;
    useTaskStore.getState().trackEvent({ type: 'coin_collected', amount: 1 });
    
    if (coinType === 'star') {
      soundManager.playStarCollect();
      useGameStore.getState().reduceUnluckyGauge(30);
      this.activateMagnet();
      // 星星特效
      this.particleSystem.createGoldenStars(coinObj.x, coinObj.y);
    } else if (coinType === 'diamond') {
      soundManager.playDiamondCollect();
      // 钻石特效
      this.particleSystem.createGoldenStars(coinObj.x, coinObj.y);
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
    player: Phaser.GameObjects.GameObject,
    powerUp: Phaser.GameObjects.GameObject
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

  // ========== 陷阱和道具事件处理 ==========
  
  private handleMiasmaEffect() {
    // 臭雾效果：倒霉值+20，速度-30%
    useGameStore.getState().addUnluckyGauge(20);
    this.gameSpeed = this.gameSpeed * 0.7;
    soundManager.playCombo();
    
    // 2秒后恢复速度
    this.time.delayedCall(2000, () => {
      this.gameSpeed = 300;
    });
  }

  private handleWrenchHit() {
    // 无敌时间内不受伤
    if (this.isInvincible) return;
    
    // 扳手击中：扣1滴血，硬直1.5秒（增加50%）
    useGameStore.getState().takeDamage(1); // 扣1滴血
    this.isStunned = true;
    soundManager.playCombo();
    
    // 眩晕表情和效果
    this.emotionSystem.setEmotion('stunned', 1500);
    this.emotionSystem.addEmotionEffect('stunned');
    
    // 屏幕黑白闪烁
    this.cameras.main.flash(600, 255, 255, 255);
    
    // 设置无敌时间（1秒）
    this.isInvincible = true;
    
    // 1.5秒后恢复
    this.time.delayedCall(1500, () => {
      this.isStunned = false;
      this.emotionSystem.resetEmotion();
      this.isInvincible = false;
    });
  }

  private handleLiftedByDrone() {
    // 被无人机吸起
    this.isLifted = true;
    const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    
    // 惊恐表情
    this.emotionSystem.setEmotion('scared', 2500);
    
    // 吸到空中（随机高度150-250像素）
    const liftHeight = Phaser.Math.Between(150, 250);
    this.tweens.add({
      targets: this.player,
      y: this.player.y - liftHeight,
      duration: 300,
      ease: 'Power2',
    });
    
    playerBody.setVelocity(0, 0);
    soundManager.playCombo();
  }

  private handleReleasedByDrone() {
    // 被无人机放下
    this.isLifted = false;
    
    // 恢复正常表情
    this.emotionSystem.resetEmotion();
    
    const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    
    // 停止所有针对玩家的 tween（避免冲突）
    this.tweens.killTweensOf(this.player);
    
    // 原地落下到正确的地面位置
    this.tweens.add({
      targets: this.player,
      y: 450, // 正确的地面位置
      duration: 400,
      ease: 'Bounce.easeOut',
      onComplete: () => {
        // 落地冲击波
        this.particleSystem.createLandingShockwave(this.player.x, this.player.y);
        // 重置速度
        playerBody.setVelocity(0, 0);
      }
    });
  }

  private handleFrozen() {
    // 无敌时间内不受伤
    if (this.isInvincible) return;
    
    // 被冰锥击中：扣1滴血，冻结2.5秒（增加25%）
    useGameStore.getState().takeDamage(1); // 扣1滴血
    this.isFrozen = true;
    soundManager.playCombo();
    
    // 冰冻表情和效果
    this.emotionSystem.setEmotion('frozen', 2500);
    this.emotionSystem.addEmotionEffect('frozen');
    
    // 冰冻粒子效果
    this.particleSystem.createFreezeEffect(this.player.x, this.player.y);
    
    // 设置无敌时间（1秒）
    this.isInvincible = true;
    
    // 2.5秒后恢复
    this.time.delayedCall(2500, () => {
      this.isFrozen = false;
      this.emotionSystem.resetEmotion();
      this.isInvincible = false;
    });
  }

  private handleBurned() {
    // 无敌时间内不受伤
    if (this.isInvincible) return;
    
    // 被火焰灼伤：扣1滴血，灼伤1秒
    useGameStore.getState().takeDamage(1); // 扣1滴血
    soundManager.playCombo();
    
    // 受伤表情
    this.emotionSystem.setEmotion('hurt', 1000);
    
    // 火焰粒子效果
    this.particleSystem.createCollisionEffect(this.player.x, this.player.y);
    
    // 设置无敌时间（1秒）
    this.isInvincible = true;
    this.time.delayedCall(1000, () => {
      this.isInvincible = false;
    });
  }

  private handleShocked() {
    // 无敌时间内不受伤
    if (this.isInvincible) return;
    
    // 被电击：扣1滴血，麻痹1秒
    useGameStore.getState().takeDamage(1); // 扣1滴血
    this.isStunned = true;
    soundManager.playCombo();
    
    // 受伤表情
    this.emotionSystem.setEmotion('hurt', 1000);
    
    // 电击粒子效果
    this.particleSystem.createCollisionEffect(this.player.x, this.player.y);
    
    // 设置无敌时间（1秒）
    this.isInvincible = true;
    
    // 1秒后恢复
    this.time.delayedCall(1000, () => {
      this.isStunned = false;
      this.isInvincible = false;
    });
  }

  private handleExploded() {
    // 无敌时间内不受伤
    if (this.isInvincible) return;
    
    // 踩到地雷：扣1滴血，击退效果
    useGameStore.getState().takeDamage(1); // 扣1滴血
    soundManager.playCombo();
    
    // 受惊表情
    this.emotionSystem.setEmotion('scared', 1000);
    
    // 爆炸粒子效果
    this.particleSystem.createCollisionEffect(this.player.x, this.player.y);
    
    // 击退效果（向后弹）
    const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    playerBody.setVelocityY(-400);
    
    // 设置无敌时间（1秒）
    this.isInvincible = true;
    this.time.delayedCall(1000, () => {
      this.isInvincible = false;
    });
  }

  private handlePoisoned() {
    // 无敌时间内不受伤
    if (this.isInvincible) return;
    
    // 被毒蜘蛛咬伤：扣1滴血，中毒效果
    useGameStore.getState().takeDamage(1); // 扣1滴血
    soundManager.playCombo();
    
    // 受伤表情
    this.emotionSystem.setEmotion('hurt', 1500);
    
    // 中毒粒子效果
    this.particleSystem.createCollisionEffect(this.player.x, this.player.y);
    
    // 设置无敌时间（1秒）
    this.isInvincible = true;
    this.time.delayedCall(1000, () => {
      this.isInvincible = false;
    });
  }

  private handleRocketActive() {
    // 火箭背包激活（持续6秒，增加20%）
    this.rocketActive = true;
    soundManager.playPowerUp();
    
    // 任务追踪：道具使用
    this.sessionItemsUsed++;
    useTaskStore.getState().trackEvent({ type: 'item_used', itemType: 'rocket' });
    
    // 火箭表情
    this.emotionSystem.setEmotion('rocket', 6000);
    this.emotionSystem.addEmotionEffect('rocket');
    
    // 玩家飞行动画
    const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    playerBody.setAllowGravity(false);
    
    // 爬升-平飞曲线（飞行高度180像素，更低更安全）
    this.tweens.add({
      targets: this.player,
      y: 180,
      duration: 2000,
      ease: 'Quad.easeOut',
      onComplete: () => {
        // 平飞（持续4秒）
        this.tweens.add({
          targets: this.player,
          y: 180,
          duration: 4000,
        });
      },
    });
    
    // 自动收集金币
    this.magnetActive = true;
    
    // 持续创建火箭尾焰粒子
    const flameInterval = this.time.addEvent({
      delay: 100,
      callback: () => {
        if (this.rocketActive) {
          this.particleSystem.createRocketFlame(this.player.x, this.player.y);
        } else {
          flameInterval.remove();
        }
      },
      loop: true
    });
    
    // 6秒后自动结束（确保火箭会落地）
    this.time.delayedCall(6000, () => {
      if (this.rocketActive) {
        this.handleRocketEnd();
      }
    });
  }

  private handleRocketEnd() {
    // 火箭背包结束
    this.rocketActive = false;
    this.magnetActive = false;
    
    // 恢复正常表情
    this.emotionSystem.resetEmotion();
    
    const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    
    // 停止所有针对玩家的 tween（避免冲突）
    this.tweens.killTweensOf(this.player);
    
    // 恢复重力
    playerBody.setAllowGravity(true);
    
    // 重置速度，让角色自然落地
    playerBody.setVelocity(0, 0);
    
    // 直接设置到正确的地面位置（避免卡在半空）
    this.player.y = 450;
    
    // 落地冲击波
    this.particleSystem.createLandingShockwave(this.player.x, this.player.y);
  }

  private handleMagnetActive() {
    // 磁铁激活（半径200像素，持续6秒，增加20%）
    this.magnetActive = true;
    
    // 酷炫表情
    this.emotionSystem.setEmotion('cool', 6000);
    this.emotionSystem.addEmotionEffect('cool');
    soundManager.playPowerUp();
    
    // 6秒后失效
    this.time.delayedCall(6000, () => {
      this.magnetActive = false;
      this.emotionSystem.resetEmotion();
    });
  }

  private handleMultiplierActive(multiplier: number) {
    // 幸运骰子激活（2.5倍，持续10秒）
    this.scoreMultiplier = multiplier;
    soundManager.playPowerUp();
    
    // 酷炫表情
    this.emotionSystem.setEmotion('cool', 10000);
    
    // 显示倍率提示
    const text = this.add.text(400, 300, `${multiplier}x 积分！`, {
      fontSize: '64px',
      color: '#ffd700',
      fontStyle: 'bold',
    });
    text.setOrigin(0.5);
    text.setDepth(100);
    
    // 金色星星特效
    this.particleSystem.createGoldenStars(400, 300);
    
    this.tweens.add({
      targets: text,
      y: 200,
      alpha: 0,
      scale: 1.5,
      duration: 1500,
      ease: 'Back.easeOut',
      onComplete: () => text.destroy(),
    });
  }

  private handleMultiplierEnd() {
    // 倍率结束
    this.scoreMultiplier = 1;
    this.emotionSystem.resetEmotion();
  }

  private handleSpringJump() {
    // 弹簧板弹跳（速度-900，增加12.5%）
    const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    playerBody.setVelocity(250, -900); // 向前+向上
    soundManager.playJump();
    
    // 弹跳粒子效果
    this.particleSystem.createJumpDust(this.player.x, this.player.y);
    
    // 弹跳动画
    this.tweens.add({
      targets: this.player,
      scaleY: 0.7,
      duration: 100,
      yoyo: true,
      ease: 'Quad.easeOut'
    });
    
    // 旋转特效
    this.tweens.add({
      targets: this.player,
      rotation: Math.PI * 2,
      duration: 1200,
      onComplete: () => {
        this.player.setRotation(0);
      },
    });
  }

  private handleCollectHeart() {
    // 拾取爱心：回复1滴血
    useGameStore.getState().heal(1);
    soundManager.playPowerUp();
    
    // 开心表情
    this.emotionSystem.setEmotion('happy', 1000);
    
    // 治疗粒子效果
    this.particleSystem.createCollisionEffect(this.player.x, this.player.y);
    
    // 屏幕闪烁（粉红色）
    this.cameras.main.flash(300, 255, 192, 203);
  }
}

