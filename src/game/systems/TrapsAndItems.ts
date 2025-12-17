// 陷阱和道具系统
import Phaser from 'phaser';
import { useGameStore } from '../../store/gameStore';
import { soundManager } from '../../utils/soundManager';

// 陷阱类型
export type TrapType = 'durian' | 'wrench' | 'drone' | 'icecone';

// 道具类型
export type ItemType = 'rocket' | 'magnet' | 'dice' | 'spring';

// 陷阱配置
interface TrapConfig {
  type: TrapType;
  emoji: string;
  name: string;
}

// 道具配置
interface ItemConfig {
  type: ItemType;
  emoji: string;
  name: string;
}

// 陷阱类 - 弹跳榴莲
export class BouncingDurian {
  private scene: Phaser.Scene;
  private sprite!: Phaser.GameObjects.Text;
  private shadow!: Phaser.GameObjects.Ellipse;
  private miasma?: Phaser.GameObjects.Arc;
  private startTime: number;
  private targetX: number;
  private startX: number;
  private hasLanded = false;
  private landTime = 0;

  constructor(scene: Phaser.Scene, targetLane: number) {
    this.scene = scene;
    this.startTime = scene.time.now;
    this.startX = 850; // 屏幕右侧
    this.targetX = targetLane;

    // 创建榴莲
    this.sprite = scene.add.text(this.startX, 100, '🥥', { fontSize: '48px' });
    this.sprite.setDepth(10);

    // 创建阴影
    this.shadow = scene.add.ellipse(this.startX, 500, 40, 20, 0x000000, 0.3);
    this.shadow.setDepth(1);
  }

  update() {
    const t = (this.scene.time.now - this.startTime) / 1000;

    if (!this.hasLanded) {
      // 抛物线轨迹: y = -4.9t² + 6t + 2.4 (转换为像素，乘以100)
      const y = (-4.9 * t * t + 6 * t + 2.4) * 100 + 200;
      
      // 水平移动
      const progress = Math.min(t / 1.2, 1);
      const x = this.startX + (this.targetX - this.startX) * progress;

      this.sprite.setPosition(x, y);
      this.shadow.setPosition(x, 500);

      // 旋转效果
      this.sprite.setRotation(t * 3);

      // 检查是否落地
      if (y >= 480) {
        this.hasLanded = true;
        this.landTime = this.scene.time.now;
        this.sprite.setPosition(x, 480);
        soundManager.playCombo();

        // 0.4秒后产生臭雾
        this.scene.time.delayedCall(400, () => {
          this.createMiasma();
        });
      }
    } else {
      // 已落地，检查臭雾持续时间（增加到3秒）
      const timeSinceLand = (this.scene.time.now - this.landTime) / 1000;
      if (timeSinceLand > 3.0 && this.miasma) {
        this.destroy();
      }
    }
  }

  private createMiasma() {
    // 创建臭雾（绿色半透明圆圈，增强效果）
    this.miasma = this.scene.add.circle(
      this.sprite.x,
      this.sprite.y,
      150, // 半径3.0m = 150像素（增加67%，更明显）
      0x66ff66,
      0.6 // 提高透明度，更明显
    );
    this.miasma.setDepth(5);
    
    // 添加呼吸动画（脉动效果，幅度更大）
    this.scene.tweens.add({
      targets: this.miasma,
      scaleX: 1.3,
      scaleY: 1.3,
      alpha: 0.4,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // 臭雾扩散动画（更大的扩散范围）
    this.scene.tweens.add({
      targets: this.miasma,
      scale: { from: 0.5, to: 1.3 },
      alpha: { from: 0.8, to: 0.4 },
      duration: 500,
      yoyo: true,
      repeat: 2,
    });
  }

  checkPlayerCollision(playerX: number, playerY: number): boolean {
    if (this.miasma && this.hasLanded) {
      const distance = Phaser.Math.Distance.Between(
        playerX,
        playerY,
        this.miasma.x,
        this.miasma.y
      );
      // 碰撞半径也增大到 120px
      return distance < 120;
    }
    return false;
  }

  destroy() {
    this.sprite.destroy();
    this.shadow.destroy();
    if (this.miasma) {
      this.miasma.destroy();
    }
  }

  isOffScreen(): boolean {
    return this.sprite.x < -100;
  }
}

// 陷阱类 - 回旋扳手
export class SpinningWrench {
  private scene: Phaser.Scene;
  private sprite!: Phaser.GameObjects.Text;
  private startTime: number;
  private startZ: number;
  private targetX: number;
  private phase: 'approaching' | 'spinning' | 'leaving' = 'approaching';
  private spinStartTime = 0;
  private spinAngle = 0;
  private spinCount = 0;

  constructor(scene: Phaser.Scene, targetLane: number) {
    this.scene = scene;
    this.startTime = scene.time.now;
    this.startZ = 850;
    this.targetX = targetLane;

    // 创建扳手
    this.sprite = scene.add.text(this.startZ, 400, '🔧', { fontSize: '42px' });
    this.sprite.setDepth(10);
  }

  update(playerX: number, playerY: number) {
    const t = (this.scene.time.now - this.startTime) / 1000;

    if (this.phase === 'approaching') {
      // 直线逼近: z(t) = z₀ - 12t (12 m/s = 600 px/s)
      const x = this.startZ - 600 * t;
      this.sprite.setPosition(x, 400);
      this.sprite.setRotation(t * 5);

      // 检查是否到达玩家X坐标
      if (x <= playerX + 50) {
        this.phase = 'spinning';
        this.spinStartTime = this.scene.time.now;
        this.targetX = playerX;
      }
    } else if (this.phase === 'spinning') {
      // 圆周运动：半径1.6m = 80像素（增加33%），角速度加速
      const spinT = (this.scene.time.now - this.spinStartTime) / 1000;
      // 加速旋转：从360°/s 加速到 540°/s
      const angularSpeed = 360 + spinT * 180;
      this.spinAngle += angularSpeed * (1/60); // 假设60fps

      const radius = 80; // 增加半径
      const x = this.targetX + radius * Math.cos(this.spinAngle * Math.PI / 180);
      const y = playerY + radius * Math.sin(this.spinAngle * Math.PI / 180);

      this.sprite.setPosition(x, y);
      this.sprite.setRotation(this.spinAngle * Math.PI / 180);

      // 1.5圈后飞走
      if (this.spinAngle > 540) {
        this.phase = 'leaving';
      }
    } else if (this.phase === 'leaving') {
      // 飞走
      this.sprite.x -= 10;
      this.sprite.y -= 5;
    }
  }

  checkPlayerCollision(playerX: number, playerY: number): boolean {
    if (this.phase === 'spinning') {
      const distance = Phaser.Math.Distance.Between(
        playerX,
        playerY,
        this.sprite.x,
        this.sprite.y
      );
      return distance < 40;
    }
    return false;
  }

  destroy() {
    this.sprite.destroy();
  }

  isOffScreen(): boolean {
    return this.sprite.x < -100 || this.sprite.y < -100;
  }
}

// 陷阱类 - 磁暴无人机
export class MagneticDrone {
  private scene: Phaser.Scene;
  private sprite!: Phaser.GameObjects.Text;
  private detectionZone?: Phaser.GameObjects.Rectangle;
  private startTime: number;
  private detectionTime = 0;
  private isDetecting = false;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.startTime = scene.time.now;

    // 创建无人机
    this.sprite = scene.add.text(400, 200, '🚁', { fontSize: '48px' });
    this.sprite.setDepth(10);
  }

  update() {
    const t = (this.scene.time.now - this.startTime) / 1000;

    // ∞字航线：周期4s，横向振幅±1.6m = ±80像素
    const x = 400 + 80 * Math.sin(2 * Math.PI * t / 4);
    const y = 200 + 40 * Math.sin(4 * Math.PI * t / 4);

    this.sprite.setPosition(x, y);

    // 每1秒发射探测区
    if (Math.floor(t) !== Math.floor(t - 0.016)) {
      this.createDetectionZone();
    }
  }

  private createDetectionZone() {
    // 清除旧的探测区
    if (this.detectionZone) {
      this.detectionZone.destroy();
    }

    // 创建新的探测区（红色矩形）
    this.detectionZone = this.scene.add.rectangle(
      this.sprite.x,
      this.sprite.y + 150,
      50, // 宽1m = 50像素
      100, // 长2m = 100像素
      0xff0000,
      0.3
    );
    this.detectionZone.setDepth(5);

    // 0.5秒后消失
    this.scene.time.delayedCall(500, () => {
      if (this.detectionZone) {
        this.detectionZone.destroy();
        this.detectionZone = undefined;
      }
    });
  }

  checkPlayerInZone(playerX: number, playerY: number): boolean {
    if (this.detectionZone) {
      const bounds = this.detectionZone.getBounds();
      return bounds.contains(playerX, playerY);
    }
    return false;
  }

  destroy() {
    this.sprite.destroy();
    if (this.detectionZone) {
      this.detectionZone.destroy();
    }
  }

  isOffScreen(): boolean {
    return false; // 无人机不会离开屏幕
  }
}

// 陷阱类 - 自跟踪冰锥
export class TrackingIceCone {
  private scene: Phaser.Scene;
  private sprite!: Phaser.GameObjects.Text;
  private shadow!: Phaser.GameObjects.Ellipse;
  private startTime: number;
  private phase: 'warning' | 'falling' | 'landed' = 'warning';
  private targetX = 0;
  private targetY = 0;
  private fallStartTime = 0;
  private fallStartY = 0;

  constructor(scene: Phaser.Scene, playerX: number, playerY: number, playerSpeed: number) {
    this.scene = scene;
    this.startTime = scene.time.now;

    // 预判提前量
    const leadTime = playerSpeed > 700 ? 0.12 : 0;
    this.targetX = playerX + playerSpeed * leadTime;
    this.targetY = playerY;

    // 创建预警阴影
    this.shadow = scene.add.ellipse(this.targetX, this.targetY, 50, 25, 0xff0000, 0.5);
    this.shadow.setDepth(1);

    // 创建冰锥（在上方）
    this.sprite = scene.add.text(this.targetX, 50, '🧊', { fontSize: '48px' });
    this.sprite.setDepth(10);
    this.sprite.setAlpha(0.5);

    // 闪烁预警
    scene.tweens.add({
      targets: [this.shadow, this.sprite],
      alpha: { from: 0.3, to: 0.8 },
      duration: 200,
      yoyo: true,
      repeat: 3,
    });
  }

  update(playerX: number, playerY: number) {
    const t = (this.scene.time.now - this.startTime) / 1000;

    if (this.phase === 'warning') {
      // 预警阶段：阴影跟随玩家
      this.shadow.setPosition(playerX, playerY);

      // 0.8秒后开始下落
      if (t > 0.8) {
        this.phase = 'falling';
        this.fallStartTime = this.scene.time.now;
        this.fallStartY = this.sprite.y;
        this.targetX = playerX;
        this.targetY = playerY;
        this.sprite.setAlpha(1);
        soundManager.playCombo();
      }
    } else if (this.phase === 'falling') {
      // 下落阶段：匀加速 0→18 m/s = 0→900 px/s
      const fallT = (this.scene.time.now - this.fallStartTime) / 1000;
      const acceleration = 900; // px/s²
      const y = this.fallStartY + 0.5 * acceleration * fallT * fallT;

      this.sprite.setPosition(this.targetX, y);
      this.sprite.setRotation(fallT * 10);

      // 检查是否落地
      if (y >= this.targetY) {
        this.phase = 'landed';
        this.sprite.setPosition(this.targetX, this.targetY);
        soundManager.playCombo();

        // 冰冻特效
        const ice = this.scene.add.circle(this.targetX, this.targetY, 60, 0x00ffff, 0.5);
        ice.setDepth(5);
        this.scene.tweens.add({
          targets: ice,
          scale: { from: 0.5, to: 1.5 },
          alpha: { from: 0.8, to: 0 },
          duration: 800,
          onComplete: () => ice.destroy(),
        });
      }
    }
  }

  checkPlayerCollision(playerX: number, playerY: number): boolean {
    if (this.phase === 'falling' || this.phase === 'landed') {
      const distance = Phaser.Math.Distance.Between(
        playerX,
        playerY,
        this.sprite.x,
        this.sprite.y
      );
      return distance < 40;
    }
    return false;
  }

  destroy() {
    this.sprite.destroy();
    this.shadow.destroy();
  }

  isOffScreen(): boolean {
    return this.phase === 'landed' && (this.scene.time.now - this.fallStartTime) > 2000;
  }
}

// 道具类 - 火箭背包
export class RocketPack {
  private scene: Phaser.Scene;
  private sprite!: Phaser.GameObjects.Text;
  private startTime: number;
  private isActive = false;
  private collectRadius = 125; // 2.5m = 125像素

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.scene = scene;
    this.startTime = scene.time.now;

    // 创建火箭背包
    this.sprite = scene.add.text(x, y, '🚀', { fontSize: '42px' });
    this.sprite.setDepth(10);

    // 闪烁效果
    scene.tweens.add({
      targets: this.sprite,
      scale: { from: 0.9, to: 1.1 },
      duration: 500,
      yoyo: true,
      repeat: -1,
    });
  }

  update() {
    if (!this.isActive) {
      // 向左移动
      this.sprite.x -= 5;
    }
  }

  checkPlayerCollision(playerX: number, playerY: number): boolean {
    const distance = Phaser.Math.Distance.Between(
      playerX,
      playerY,
      this.sprite.x,
      this.sprite.y
    );
    return distance < 40;
  }

  activate(player: Phaser.GameObjects.GameObject) {
    this.isActive = true;
    this.sprite.destroy();
    // 激活效果在MainScene中处理
  }

  destroy() {
    this.sprite.destroy();
  }

  isOffScreen(): boolean {
    return this.sprite.x < -100;
  }
}

// 道具类 - 回旋金色磁铁
export class SpinningMagnet {
  private scene: Phaser.Scene;
  private sprite!: Phaser.GameObjects.Text;
  private ring?: Phaser.GameObjects.Arc;
  private startTime: number;
  private isActive = false;
  private activateTime = 0;
  private angle = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.scene = scene;
    this.startTime = scene.time.now;

    // 创建磁铁
    this.sprite = scene.add.text(x, y, '🧲', { fontSize: '42px' });
    this.sprite.setDepth(10);

    // 闪烁效果
    scene.tweens.add({
      targets: this.sprite,
      alpha: { from: 0.7, to: 1 },
      duration: 400,
      yoyo: true,
      repeat: -1,
    });
  }

  update(playerX?: number, playerY?: number) {
    if (!this.isActive) {
      // 向左移动
      this.sprite.x -= 5;
    } else if (playerX !== undefined && playerY !== undefined) {
      // 激活后：圆环围绕玩家旋转
      const t = (this.scene.time.now - this.activateTime) / 1000;
      this.angle = t * 180; // 180°/s

      const radius = 75; // 1.5m = 75像素
      const x = playerX + radius * Math.cos(this.angle * Math.PI / 180);
      const y = playerY + radius * Math.sin(this.angle * Math.PI / 180);

      if (this.ring) {
        this.ring.setPosition(x, y);
      }

      // 5秒后消失
      if (t > 5) {
        this.destroy();
      }
    }
  }

  checkPlayerCollision(playerX: number, playerY: number): boolean {
    const distance = Phaser.Math.Distance.Between(
      playerX,
      playerY,
      this.sprite.x,
      this.sprite.y
    );
    return distance < 40;
  }

  activate(playerX: number, playerY: number) {
    this.isActive = true;
    this.activateTime = this.scene.time.now;
    this.sprite.destroy();

    // 创建金色圆环
    this.ring = this.scene.add.circle(playerX, playerY, 20, 0xffd700);
    this.ring.setDepth(10);
    this.ring.setStrokeStyle(4, 0xffd700);
  }

  getRingPosition(): { x: number; y: number } | null {
    if (this.ring) {
      return { x: this.ring.x, y: this.ring.y };
    }
    return null;
  }

  destroy() {
    this.sprite.destroy();
    if (this.ring) {
      this.ring.destroy();
    }
  }

  isOffScreen(): boolean {
    return !this.isActive && this.sprite.x < -100;
  }
}

// 道具类 - 幸运骰子
export class LuckyDice {
  private scene: Phaser.Scene;
  private sprite!: Phaser.GameObjects.Text;
  private startTime: number;
  private phase: 'falling' | 'bouncing' | 'static' = 'falling';
  private velocity = 0;
  private bounceCount = 0;

  constructor(scene: Phaser.Scene, x: number) {
    this.scene = scene;
    this.startTime = scene.time.now;

    // 创建骰子（从顶端掉落）
    this.sprite = scene.add.text(x, 0, '🎲', { fontSize: '48px' });
    this.sprite.setDepth(10);
  }

  update() {
    if (this.phase === 'falling' || this.phase === 'bouncing') {
      // 自由落体: v = gt
      const t = (this.scene.time.now - this.startTime) / 1000;
      this.velocity = 490 * t; // 9.8 m/s² = 490 px/s²

      this.sprite.y += this.velocity * 0.016;
      this.sprite.setRotation(t * 5);

      // 检查是否落地
      if (this.sprite.y >= 480) {
        this.sprite.y = 480;
        this.bounceCount++;

        if (this.bounceCount < 3) {
          // 弹起，速度衰减50%
          this.velocity = -this.velocity * 0.5;
          this.phase = 'bouncing';
          this.startTime = this.scene.time.now;
          soundManager.playJump();
        } else {
          // 第3次落地后静止
          this.phase = 'static';
          soundManager.playPowerUp();
        }
      }
    }
  }

  checkPlayerCollision(playerX: number, playerY: number): boolean {
    if (this.phase === 'static') {
      const distance = Phaser.Math.Distance.Between(
        playerX,
        playerY,
        this.sprite.x,
        this.sprite.y
      );
      return distance < 40;
    }
    return false;
  }

  activate(): number {
    // 随机1-6倍
    const multiplier = Phaser.Math.Between(1, 6);
    this.destroy();
    return multiplier;
  }

  destroy() {
    this.sprite.destroy();
  }

  isOffScreen(): boolean {
    return false;
  }
}

// 道具类 - 弹射弹簧板
export class SpringBoard {
  private scene: Phaser.Scene;
  private sprite!: Phaser.GameObjects.Rectangle;
  private x: number;
  private y: number;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.scene = scene;
    this.x = x;
    this.y = y;

    // 创建弹簧板（橙色矩形）
    this.sprite = scene.add.rectangle(x, y, 80, 20, 0xff8800);
    this.sprite.setDepth(5);

    // 弹跳动画
    scene.tweens.add({
      targets: this.sprite,
      scaleY: { from: 0.8, to: 1.2 },
      duration: 300,
      yoyo: true,
      repeat: -1,
    });
  }

  update() {
    // 向左移动
    this.sprite.x -= 5;
  }

  checkPlayerCollision(playerX: number, playerY: number): boolean {
    const bounds = this.sprite.getBounds();
    return bounds.contains(playerX, playerY);
  }

  destroy() {
    this.sprite.destroy();
  }

  isOffScreen(): boolean {
    return this.sprite.x < -100;
  }
}

// 新陷阱类 - 火焰陷阱
export class FlameTrap {
  private scene: Phaser.Scene;
  private sprite!: Phaser.GameObjects.Text;
  private flames: Phaser.GameObjects.Arc[] = [];
  private isActive = false;
  private activeCycle = 0;
  private targetX: number;

  constructor(scene: Phaser.Scene, targetLane: number) {
    this.scene = scene;
    this.targetX = targetLane;

    // 创建火焰陷阱底座
    this.sprite = scene.add.text(850, 490, '🔥', { fontSize: '45px' });
    this.sprite.setDepth(10);

    // 移动到目标跑道
    scene.tweens.add({
      targets: this.sprite,
      x: targetLane,
      duration: 2000,
      ease: 'Linear',
    });
  }

  update() {
    // 每2秒喷射一次火焰
    this.activeCycle++;
    if (this.activeCycle % 120 === 0) {
      this.sprayFlames();
    }

    // 清理火焰粒子
    this.flames = this.flames.filter(flame => {
      if (flame.alpha <= 0) {
        flame.destroy();
        return false;
      }
      return true;
    });
  }

  private sprayFlames() {
    this.isActive = true;
    
    // 创建火焰粒子
    for (let i = 0; i < 5; i++) {
      const flame = this.scene.add.circle(
        this.sprite.x,
        this.sprite.y - 20,
        15,
        0xff4400,
        0.8
      );
      flame.setDepth(9);
      
      this.flames.push(flame);
      
      // 火焰上升动画
      this.scene.tweens.add({
        targets: flame,
        y: flame.y - 100,
        scaleX: 1.5,
        scaleY: 1.5,
        alpha: 0,
        duration: 800,
        delay: i * 100,
        ease: 'Power2',
      });
    }

    // 0.8秒后关闭
    this.scene.time.delayedCall(800, () => {
      this.isActive = false;
    });
  }

  checkPlayerCollision(playerX: number, playerY: number): boolean {
    if (!this.isActive) return false;
    
    const distance = Phaser.Math.Distance.Between(
      playerX,
      playerY,
      this.sprite.x,
      this.sprite.y - 50
    );
    return distance < 80;
  }

  destroy() {
    this.sprite.destroy();
    this.flames.forEach(f => f.destroy());
  }

  isOffScreen(): boolean {
    return this.sprite.x < -100;
  }
}

// 新陷阱类 - 电击陷阱
export class ElectricTrap {
  private scene: Phaser.Scene;
  private sprite!: Phaser.GameObjects.Text;
  private lightning?: Phaser.GameObjects.Line;
  private isActive = false;
  private activeCycle = 0;
  private targetX: number;

  constructor(scene: Phaser.Scene, targetLane: number) {
    this.scene = scene;
    this.targetX = targetLane;

    // 创建电击陷阱
    this.sprite = scene.add.text(850, 490, '⚡', { fontSize: '45px' });
    this.sprite.setDepth(10);

    // 移动到目标跑道
    scene.tweens.add({
      targets: this.sprite,
      x: targetLane,
      duration: 2000,
      ease: 'Linear',
    });
  }

  update() {
    // 每1.5秒电击一次
    this.activeCycle++;
    if (this.activeCycle % 90 === 0) {
      this.triggerElectric();
    }
  }

  private triggerElectric() {
    this.isActive = true;
    
    // 创建闪电效果
    this.lightning = this.scene.add.line(
      0, 0,
      this.sprite.x, this.sprite.y - 20,
      this.sprite.x, this.sprite.y - 120,
      0xffff00,
      1
    );
    this.lightning.setLineWidth(8);
    this.lightning.setDepth(9);
    
    // 闪烁动画
    this.scene.tweens.add({
      targets: this.lightning,
      alpha: 0,
      duration: 500,
      yoyo: true,
      repeat: 2,
      onComplete: () => {
        this.lightning?.destroy();
        this.isActive = false;
      }
    });
  }

  checkPlayerCollision(playerX: number, playerY: number): boolean {
    if (!this.isActive) return false;
    
    const distance = Phaser.Math.Distance.Between(
      playerX,
      playerY,
      this.sprite.x,
      this.sprite.y - 70
    );
    return distance < 70;
  }

  destroy() {
    this.sprite.destroy();
    this.lightning?.destroy();
  }

  isOffScreen(): boolean {
    return this.sprite.x < -100;
  }
}

// 新陷阱类 - 地雷
export class LandMine {
  private scene: Phaser.Scene;
  private sprite!: Phaser.GameObjects.Text;
  private hasExploded = false;
  private targetX: number;

  constructor(scene: Phaser.Scene, targetLane: number) {
    this.scene = scene;
    this.targetX = targetLane;

    // 创建地雷
    this.sprite = scene.add.text(850, 495, '💣', { fontSize: '40px' });
    this.sprite.setDepth(10);

    // 移动到目标跑道
    scene.tweens.add({
      targets: this.sprite,
      x: targetLane,
      duration: 2000,
      ease: 'Linear',
    });

    // 闪烁警告
    scene.tweens.add({
      targets: this.sprite,
      alpha: 0.3,
      duration: 300,
      yoyo: true,
      repeat: -1,
    });
  }

  update() {
    // 地雷不需要主动更新
  }

  checkPlayerCollision(playerX: number, playerY: number): boolean {
    if (this.hasExploded) return false;
    
    const distance = Phaser.Math.Distance.Between(
      playerX,
      playerY,
      this.sprite.x,
      this.sprite.y
    );
    
    if (distance < 50) {
      this.explode();
      return true;
    }
    return false;
  }

  private explode() {
    this.hasExploded = true;
    
    // 爆炸效果
    this.sprite.setText('💥');
    this.sprite.setFontSize('60px');
    
    // 创建爆炸粒子
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8;
      const particle = this.scene.add.circle(
        this.sprite.x,
        this.sprite.y,
        10,
        0xff6600,
        1
      );
      particle.setDepth(11);
      
      this.scene.tweens.add({
        targets: particle,
        x: particle.x + Math.cos(angle) * 80,
        y: particle.y + Math.sin(angle) * 80,
        alpha: 0,
        duration: 500,
        onComplete: () => particle.destroy()
      });
    }
    
    // 爆炸后消失
    this.scene.tweens.add({
      targets: this.sprite,
      alpha: 0,
      scaleX: 2,
      scaleY: 2,
      duration: 300,
    });
  }

  destroy() {
    this.sprite.destroy();
  }

  isOffScreen(): boolean {
    return this.sprite.x < -100 || this.hasExploded;
  }
}

// 新陷阱类 - 毒蜘蛛（追踪）
export class PoisonSpider {
  private scene: Phaser.Scene;
  private sprite!: Phaser.GameObjects.Text;
  private targetX: number;
  private isTracking = false;

  constructor(scene: Phaser.Scene, targetLane: number) {
    this.scene = scene;
    this.targetX = targetLane;

    // 创建毒蜘蛛
    this.sprite = scene.add.text(850, 480, '🕷️', { fontSize: '42px' });
    this.sprite.setDepth(10);

    // 移动到目标跑道
    scene.tweens.add({
      targets: this.sprite,
      x: targetLane,
      duration: 2000,
      ease: 'Linear',
      onComplete: () => {
        this.isTracking = true;
      }
    });
  }

  update(playerX: number, playerY: number) {
    if (!this.isTracking) return;
    
    // 追踪玩家
    const dx = playerX - this.sprite.x;
    const dy = playerY - this.sprite.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance > 20) {
      const speed = 2;
      this.sprite.x += (dx / distance) * speed;
      this.sprite.y += (dy / distance) * speed;
    }
  }

  checkPlayerCollision(playerX: number, playerY: number): boolean {
    const distance = Phaser.Math.Distance.Between(
      playerX,
      playerY,
      this.sprite.x,
      this.sprite.y
    );
    return distance < 45;
  }

  destroy() {
    this.sprite.destroy();
  }

  isOffScreen(): boolean {
    return this.sprite.x < -100 || this.sprite.y > 600;
  }
}

// 道具类 - 爱心（回血）
export class Heart {
  private scene: Phaser.Scene;
  private sprite!: Phaser.GameObjects.Text;
  private startTime: number;
  private startX: number;
  private startY: number;
  private targetY: number;
  private velocityX: number;
  private velocityY: number;
  private gravity: number = 300; // 重力加速度

  constructor(scene: Phaser.Scene, startX: number, startY: number) {
    this.scene = scene;
    this.startTime = scene.time.now;
    this.startX = startX;
    this.startY = startY;
    
    // 随机目标高度（200-400像素）
    this.targetY = Phaser.Math.Between(200, 400);
    
    // 随机抛物线轨迹
    // 水平速度：向左移动
    this.velocityX = Phaser.Math.Between(-150, -100);
    // 垂直速度：向上抛
    this.velocityY = Phaser.Math.Between(-200, -300);

    // 创建爱心
    this.sprite = scene.add.text(startX, startY, '❤️', { fontSize: '40px' });
    this.sprite.setDepth(10);
    
    // 闪烁动画
    scene.tweens.add({
      targets: this.sprite,
      alpha: { from: 1, to: 0.6 },
      scale: { from: 1, to: 1.2 },
      duration: 500,
      yoyo: true,
      repeat: -1,
    });
  }

  update() {
    const deltaTime = (this.scene.time.now - this.startTime) / 1000;
    
    // 抛物线运动
    const x = this.startX + this.velocityX * deltaTime;
    const y = this.startY + this.velocityY * deltaTime + 0.5 * this.gravity * deltaTime * deltaTime;
    
    this.sprite.setPosition(x, y);
    
    // 旋转效果
    this.sprite.setRotation(deltaTime * 2);
  }

  checkPlayerCollision(playerX: number, playerY: number): boolean {
    const distance = Phaser.Math.Distance.Between(
      playerX,
      playerY,
      this.sprite.x,
      this.sprite.y
    );
    return distance < 40;
  }

  collect() {
    // 收集动画
    this.scene.tweens.add({
      targets: this.sprite,
      scale: 1.5,
      alpha: 0,
      duration: 300,
      onComplete: () => {
        this.destroy();
      }
    });
  }

  destroy() {
    this.sprite.destroy();
  }

  isOffScreen(): boolean {
    return this.sprite.x < -100 || this.sprite.y > 600;
  }
}

