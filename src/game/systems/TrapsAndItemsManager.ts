// 陷阱和道具管理器
import Phaser from 'phaser';
import { useGameStore } from '../../store/gameStore';
import { getDifficultyConfig } from '../../config/difficulty';
import {
  BouncingDurian,
  SpinningWrench,
  MagneticDrone,
  TrackingIceCone,
  RocketPack,
  SpinningMagnet,
  LuckyDice,
  SpringBoard,
  FlameTrap,
  ElectricTrap,
  LandMine,
  PoisonSpider,
  Heart,
} from './TrapsAndItems';

export class TrapsAndItemsManager {
  private scene: Phaser.Scene;
  
  // 陷阱列表
  private durians: BouncingDurian[] = [];
  private wrenches: SpinningWrench[] = [];
  private drones: MagneticDrone[] = [];
  private iceCones: TrackingIceCone[] = [];
  private flameTraps: FlameTrap[] = [];
  private electricTraps: ElectricTrap[] = [];
  private landMines: LandMine[] = [];
  private spiders: PoisonSpider[] = [];
  
  // 道具列表
  private rocketPacks: RocketPack[] = [];
  private magnets: SpinningMagnet[] = [];
  private dices: LuckyDice[] = [];
  private springs: SpringBoard[] = [];
  private hearts: Heart[] = [];
  
  // 生成计时器
  private trapTimer = 0;
  private itemTimer = 0;
  private heartTimer = 0; // 爱心生成计时器
  
  // 玩家状态
  private playerStates = {
    inMiasma: false,
    stunned: false,
    frozen: false,
    lifted: false,
    rocketActive: false,
    magnetActive: false,
    multiplierActive: false,
    multiplier: 1,
  };

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  update(delta: number, playerX: number, playerY: number, playerSpeed: number) {
    // 更新所有陷阱
    this.updateTraps(playerX, playerY, playerSpeed);
    
    // 更新所有道具
    this.updateItems(playerX, playerY);
    
    // 生成新的陷阱和道具
    this.spawnTrapsAndItems(delta, playerX, playerY, playerSpeed);
    
    // 清理屏幕外的对象
    this.cleanup();
  }

  private updateTraps(playerX: number, playerY: number, playerSpeed: number) {
    // 更新榴莲
    this.durians.forEach(durian => {
      durian.update();
      
      // 检查玩家是否在臭雾中
      if (durian.checkPlayerCollision(playerX, playerY)) {
        if (!this.playerStates.inMiasma) {
          this.playerStates.inMiasma = true;
          this.onPlayerEnterMiasma();
        }
      }
    });
    
    // 更新扳手
    this.wrenches.forEach(wrench => {
      wrench.update(playerX, playerY);
      
      // 检查碰撞
      if (wrench.checkPlayerCollision(playerX, playerY)) {
        this.onPlayerHitByWrench();
        wrench.destroy();
        this.wrenches = this.wrenches.filter(w => w !== wrench);
      }
    });
    
    // 更新无人机
    this.drones.forEach(drone => {
      drone.update();
      
      // 检查玩家是否在探测区
      if (drone.checkPlayerInZone(playerX, playerY)) {
        if (!this.playerStates.lifted) {
          this.onPlayerLiftedByDrone();
        }
      }
    });
    
    // 更新冰锥
    this.iceCones.forEach(cone => {
      cone.update(playerX, playerY);
      
      // 检查碰撞
      if (cone.checkPlayerCollision(playerX, playerY)) {
        this.onPlayerHitByIceCone();
        cone.destroy();
        this.iceCones = this.iceCones.filter(c => c !== cone);
      }
    });
    
    // 更新火焰陷阱
    this.flameTraps.forEach(trap => {
      trap.update();
      
      // 检查碰撞
      if (trap.checkPlayerCollision(playerX, playerY)) {
        this.onPlayerHitByFlame();
      }
    });
    
    // 更新电击陷阱
    this.electricTraps.forEach(trap => {
      trap.update();
      
      // 检查碰撞
      if (trap.checkPlayerCollision(playerX, playerY)) {
        this.onPlayerHitByElectric();
      }
    });
    
    // 更新地雷
    this.landMines.forEach(mine => {
      mine.update();
      
      // 检查碰撞
      if (mine.checkPlayerCollision(playerX, playerY)) {
        this.onPlayerHitByMine();
        this.landMines = this.landMines.filter(m => m !== mine);
      }
    });
    
    // 更新毒蜘蛛
    this.spiders.forEach(spider => {
      spider.update(playerX, playerY);
      
      // 检查碰撞
      if (spider.checkPlayerCollision(playerX, playerY)) {
        this.onPlayerHitBySpider();
        spider.destroy();
        this.spiders = this.spiders.filter(s => s !== spider);
      }
    });
  }

  private updateItems(playerX: number, playerY: number) {
    // 更新火箭背包
    this.rocketPacks.forEach(pack => {
      pack.update();
      
      // 检查拾取
      if (pack.checkPlayerCollision(playerX, playerY)) {
        this.onPlayerCollectRocket();
        pack.destroy();
        this.rocketPacks = this.rocketPacks.filter(p => p !== pack);
      }
    });
    
    // 更新磁铁
    this.magnets.forEach(magnet => {
      if (this.playerStates.magnetActive) {
        magnet.update(playerX, playerY);
      } else {
        magnet.update();
        
        // 检查拾取
        if (magnet.checkPlayerCollision(playerX, playerY)) {
          magnet.activate(playerX, playerY);
          this.playerStates.magnetActive = true;
          this.onPlayerCollectMagnet();
        }
      }
    });
    
    // 更新骰子
    this.dices.forEach(dice => {
      dice.update();
      
      // 检查拾取
      if (dice.checkPlayerCollision(playerX, playerY)) {
        const multiplier = dice.activate();
        this.onPlayerCollectDice(multiplier);
        this.dices = this.dices.filter(d => d !== dice);
      }
    });
    
    // 更新弹簧板
    this.springs.forEach(spring => {
      spring.update();
      
      // 检查踩踏
      if (spring.checkPlayerCollision(playerX, playerY)) {
        this.onPlayerHitSpring();
      }
    });
    
    // 更新爱心
    this.hearts.forEach(heart => {
      heart.update();
      
      // 检查拾取
      if (heart.checkPlayerCollision(playerX, playerY)) {
        this.onPlayerCollectHeart();
        heart.collect();
        this.hearts = this.hearts.filter(h => h !== heart);
      }
    });
  }

  private spawnTrapsAndItems(delta: number, playerX: number, playerY: number, playerSpeed: number) {
    this.trapTimer += delta;
    this.itemTimer += delta;
    this.heartTimer += delta;
    
    // 根据难度调整陷阱生成频率
    const difficulty = useGameStore.getState().difficulty;
    const difficultyConfig = getDifficultyConfig(difficulty);
    const trapInterval = Phaser.Math.Between(
      difficultyConfig.trapSpawnMin,
      difficultyConfig.trapSpawnMax
    );
    
    if (this.trapTimer > trapInterval) {
      this.spawnRandomTrap(playerX, playerY, playerSpeed);
      this.trapTimer = 0;
    }
    
    // 每10秒生成一个道具（保持不变）
    if (this.itemTimer > 10000) {
      this.spawnRandomItem();
      this.itemTimer = 0;
    }
    
    // 每20秒生成一个爱心
    if (this.heartTimer > 20000) {
      this.spawnHeart();
      this.heartTimer = 0;
    }
  }

  private spawnRandomTrap(playerX: number, playerY: number, playerSpeed: number) {
    const trapType = Phaser.Math.Between(0, 7); // 增加到8种陷阱
    const lanes = [250, 400, 550];
    const targetLane = Phaser.Math.RND.pick(lanes);
    
    switch (trapType) {
      case 0:
        // 弹跳榴莲
        this.durians.push(new BouncingDurian(this.scene, targetLane));
        break;
      case 1:
        // 回旋扳手
        this.wrenches.push(new SpinningWrench(this.scene, targetLane));
        break;
      case 2:
        // 磁暴无人机
        if (this.drones.length < 2) {
          this.drones.push(new MagneticDrone(this.scene));
        }
        break;
      case 3:
        // 自跟踪冰锥
        this.iceCones.push(new TrackingIceCone(this.scene, playerX, playerY, playerSpeed));
        break;
      case 4:
        // 火焰陷阱
        this.flameTraps.push(new FlameTrap(this.scene, targetLane));
        break;
      case 5:
        // 电击陷阱
        this.electricTraps.push(new ElectricTrap(this.scene, targetLane));
        break;
      case 6:
        // 地雷
        this.landMines.push(new LandMine(this.scene, targetLane));
        break;
      case 7:
        // 毒蜘蛛
        this.spiders.push(new PoisonSpider(this.scene, targetLane));
        break;
    }
  }

  private spawnRandomItem() {
    const itemType = Phaser.Math.Between(0, 3);
    const lanes = [250, 400, 550];
    const targetLane = Phaser.Math.RND.pick(lanes);
    
    switch (itemType) {
      case 0:
        // 火箭背包
        this.rocketPacks.push(new RocketPack(this.scene, targetLane, 400));
        break;
      case 1:
        // 回旋磁铁
        this.magnets.push(new SpinningMagnet(this.scene, targetLane, 400));
        break;
      case 2:
        // 幸运骰子
        this.dices.push(new LuckyDice(this.scene, targetLane));
        break;
      case 3:
        // 弹簧板
        this.springs.push(new SpringBoard(this.scene, targetLane, 500));
        break;
    }
  }

  private spawnHeart() {
    // 从屏幕右侧随机位置生成爱心
    const startX = 850;
    const startY = Phaser.Math.Between(100, 300);
    this.hearts.push(new Heart(this.scene, startX, startY));
  }

  private cleanup() {
    // 清理榴莲
    this.durians = this.durians.filter(d => {
      if (d.isOffScreen()) {
        d.destroy();
        return false;
      }
      return true;
    });
    
    // 清理扳手
    this.wrenches = this.wrenches.filter(w => {
      if (w.isOffScreen()) {
        w.destroy();
        return false;
      }
      return true;
    });
    
    // 清理冰锥
    this.iceCones = this.iceCones.filter(c => {
      if (c.isOffScreen()) {
        c.destroy();
        return false;
      }
      return true;
    });
    
    // 清理火箭背包
    this.rocketPacks = this.rocketPacks.filter(p => {
      if (p.isOffScreen()) {
        p.destroy();
        return false;
      }
      return true;
    });
    
    // 清理磁铁
    this.magnets = this.magnets.filter(m => {
      if (m.isOffScreen()) {
        m.destroy();
        return false;
      }
      return true;
    });
    
    // 清理弹簧板
    this.springs = this.springs.filter(s => {
      if (s.isOffScreen()) {
        s.destroy();
        return false;
      }
      return true;
    });
    
    // 清理火焰陷阱
    this.flameTraps = this.flameTraps.filter(f => {
      if (f.isOffScreen()) {
        f.destroy();
        return false;
      }
      return true;
    });
    
    // 清理电击陷阱
    this.electricTraps = this.electricTraps.filter(e => {
      if (e.isOffScreen()) {
        e.destroy();
        return false;
      }
      return true;
    });
    
    // 清理地雷
    this.landMines = this.landMines.filter(m => {
      if (m.isOffScreen()) {
        m.destroy();
        return false;
      }
      return true;
    });
    
    // 清理毒蜘蛛
    this.spiders = this.spiders.filter(s => {
      if (s.isOffScreen()) {
        s.destroy();
        return false;
      }
      return true;
    });
    
    // 清理爱心
    this.hearts = this.hearts.filter(h => {
      if (h.isOffScreen()) {
        h.destroy();
        return false;
      }
      return true;
    });
  }

  // 陷阱效果回调
  private onPlayerEnterMiasma() {
    console.log('玩家进入臭雾！倒霉值+20，速度-30%');
    // 在MainScene中处理实际效果
    this.scene.events.emit('player-in-miasma');
  }

  private onPlayerHitByWrench() {
    console.log('玩家被扳手击中！扣1条命，硬直0.6秒');
    this.scene.events.emit('player-hit-wrench');
  }

  private onPlayerLiftedByDrone() {
    console.log('玩家被无人机吸起！');
    this.playerStates.lifted = true;
    this.scene.events.emit('player-lifted');
    
    // 1.2秒后放下
    this.scene.time.delayedCall(1200, () => {
      this.playerStates.lifted = false;
      this.scene.events.emit('player-released');
    });
  }

  private onPlayerHitByIceCone() {
    console.log('玩家被冰锥击中！扣1条命，冻结1秒');
    this.scene.events.emit('player-frozen');
  }

  private onPlayerHitByFlame() {
    console.log('玩家被火焰灼伤！扣1条命，灼伤1秒');
    this.scene.events.emit('player-burned');
  }

  private onPlayerHitByElectric() {
    console.log('玩家被电击！扣1条命，麻痹1秒');
    this.scene.events.emit('player-shocked');
  }

  private onPlayerHitByMine() {
    console.log('玩家踩到地雷！扣1条命，击退效果');
    this.scene.events.emit('player-exploded');
  }

  private onPlayerHitBySpider() {
    console.log('玩家被毒蜘蛛咬伤！扣1条命，中毒效果');
    this.scene.events.emit('player-poisoned');
  }

  // 道具效果回调
  private onPlayerCollectRocket() {
    console.log('玩家拾取火箭背包！');
    this.playerStates.rocketActive = true;
    this.scene.events.emit('player-rocket-active');
    
    // 持续时间6秒（增加20%）
    this.scene.time.delayedCall(6000, () => {
      this.playerStates.rocketActive = false;
      this.scene.events.emit('player-rocket-end');
    });
  }

  private onPlayerCollectMagnet() {
    console.log('玩家拾取磁铁！半径200像素，持续6秒');
    this.scene.events.emit('player-magnet-active');
  }

  private onPlayerCollectDice(multiplier: number) {
    console.log(`玩家拾取骰子！获得${multiplier}倍积分`);
    // 倍数提升到2.5倍（增加25%）
    const enhancedMultiplier = 2.5;
    this.playerStates.multiplier = enhancedMultiplier;
    this.playerStates.multiplierActive = true;
    this.scene.events.emit('player-multiplier-active', enhancedMultiplier);
    
    // 10秒后失效（增加25%）
    this.scene.time.delayedCall(10000, () => {
      this.playerStates.multiplier = 1;
      this.playerStates.multiplierActive = false;
      this.scene.events.emit('player-multiplier-end');
    });
  }

  private onPlayerHitSpring() {
    console.log('玩家踩到弹簧板！');
    this.scene.events.emit('player-spring-jump');
  }

  private onPlayerCollectHeart() {
    console.log('玩家拾取爱心！回复1滴血');
    this.scene.events.emit('player-collect-heart');
  }

  // 获取玩家状态
  getPlayerStates() {
    return this.playerStates;
  }

  // 获取磁铁圆环位置（用于吸金币）
  getMagnetRingPositions(): Array<{ x: number; y: number }> {
    const positions: Array<{ x: number; y: number }> = [];
    this.magnets.forEach(magnet => {
      const pos = magnet.getRingPosition();
      if (pos) {
        positions.push(pos);
      }
    });
    return positions;
  }

  // 清理所有对象
  destroy() {
    this.durians.forEach(d => d.destroy());
    this.wrenches.forEach(w => w.destroy());
    this.drones.forEach(d => d.destroy());
    this.iceCones.forEach(c => c.destroy());
    this.rocketPacks.forEach(p => p.destroy());
    this.magnets.forEach(m => m.destroy());
    this.dices.forEach(d => d.destroy());
    this.springs.forEach(s => s.destroy());
    
    this.durians = [];
    this.wrenches = [];
    this.drones = [];
    this.iceCones = [];
    this.rocketPacks = [];
    this.magnets = [];
    this.dices = [];
    this.springs = [];
  }
}
