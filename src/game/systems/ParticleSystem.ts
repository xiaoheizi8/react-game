// 粒子效果系统
import Phaser from 'phaser';

export class ParticleSystem {
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  /**
   * 创建跑步尘土粒子
   */
  createRunDust(x: number, y: number, speed: number) {
    const particleCount = Math.floor(speed / 100); // 速度越快，粒子越多
    
    for (let i = 0; i < particleCount; i++) {
      const particle = this.scene.add.circle(
        x - 20,
        y + 20,
        Phaser.Math.Between(2, 5),
        0xcccccc,
        0.6
      );
      particle.setDepth(1);

      this.scene.tweens.add({
        targets: particle,
        x: x - Phaser.Math.Between(30, 50),
        y: y + Phaser.Math.Between(10, 30),
        alpha: 0,
        scale: 0,
        duration: 300,
        ease: 'Quad.easeOut',
        onComplete: () => particle.destroy()
      });
    }
  }

  /**
   * 创建跳跃起跳粒子
   */
  createJumpDust(x: number, y: number) {
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const particle = this.scene.add.circle(
        x,
        y + 20,
        Phaser.Math.Between(3, 6),
        0xdddddd,
        0.8
      );
      particle.setDepth(1);

      this.scene.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * 40,
        y: y + 20 + Math.sin(angle) * 20,
        alpha: 0,
        scale: 0,
        duration: 400,
        ease: 'Quad.easeOut',
        onComplete: () => particle.destroy()
      });
    }
  }

  /**
   * 创建落地冲击波
   */
  createLandingShockwave(x: number, y: number) {
    const shockwave = this.scene.add.circle(x, y + 20, 10, 0xffffff, 0.6);
    shockwave.setDepth(1);

    this.scene.tweens.add({
      targets: shockwave,
      scaleX: 3,
      scaleY: 1.5,
      alpha: 0,
      duration: 300,
      ease: 'Quad.easeOut',
      onComplete: () => shockwave.destroy()
    });
  }

  /**
   * 创建火箭尾焰粒子
   */
  createRocketFlame(x: number, y: number) {
    for (let i = 0; i < 3; i++) {
      const particle = this.scene.add.circle(
        x + Phaser.Math.Between(-10, 10),
        y + 25,
        Phaser.Math.Between(4, 8),
        Phaser.Math.Between(0xff6600, 0xffaa00),
        0.8
      );
      particle.setDepth(5);

      this.scene.tweens.add({
        targets: particle,
        y: y + Phaser.Math.Between(40, 60),
        alpha: 0,
        scale: 0,
        duration: 400,
        ease: 'Quad.easeOut',
        onComplete: () => particle.destroy()
      });
    }
  }

  /**
   * 创建磁铁电弧粒子
   */
  createMagnetArc(x: number, y: number, targetX: number, targetY: number) {
    const arc = this.scene.add.line(
      0, 0,
      x, y,
      targetX, targetY,
      0x00aaff,
      0.8
    );
    arc.setLineWidth(2);
    arc.setDepth(5);

    this.scene.tweens.add({
      targets: arc,
      alpha: 0,
      duration: 200,
      onComplete: () => arc.destroy()
    });
  }

  /**
   * 创建金色星星粒子（倍数效果）
   */
  createGoldenStars(x: number, y: number) {
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const star = this.scene.add.text(
        x,
        y,
        '⭐',
        { fontSize: '16px' }
      );
      star.setDepth(10);

      this.scene.tweens.add({
        targets: star,
        x: x + Math.cos(angle) * 50,
        y: y + Math.sin(angle) * 50,
        alpha: 0,
        scale: 0,
        duration: 800,
        ease: 'Quad.easeOut',
        onComplete: () => star.destroy()
      });
    }
  }

  /**
   * 创建速度线（冲刺效果）
   */
  createSpeedLines(x: number, y: number) {
    for (let i = 0; i < 5; i++) {
      const line = this.scene.add.rectangle(
        x - Phaser.Math.Between(50, 100),
        y + Phaser.Math.Between(-20, 20),
        Phaser.Math.Between(20, 40),
        2,
        0xffffff,
        0.6
      );
      line.setDepth(5);

      this.scene.tweens.add({
        targets: line,
        x: x - Phaser.Math.Between(150, 200),
        alpha: 0,
        duration: 300,
        ease: 'Quad.easeOut',
        onComplete: () => line.destroy()
      });
    }
  }

  /**
   * 创建收集金币特效
   */
  createCoinCollectEffect(x: number, y: number) {
    // 金色光圈
    const circle = this.scene.add.circle(x, y, 20, 0xffdd00, 0.8);
    circle.setDepth(10);

    this.scene.tweens.add({
      targets: circle,
      scaleX: 2,
      scaleY: 2,
      alpha: 0,
      duration: 300,
      ease: 'Quad.easeOut',
      onComplete: () => circle.destroy()
    });

    // 金色粒子
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const particle = this.scene.add.circle(
        x,
        y,
        3,
        0xffdd00,
        1
      );
      particle.setDepth(10);

      this.scene.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * 30,
        y: y + Math.sin(angle) * 30,
        alpha: 0,
        duration: 400,
        ease: 'Quad.easeOut',
        onComplete: () => particle.destroy()
      });
    }
  }

  /**
   * 创建碰撞特效
   */
  createCollisionEffect(x: number, y: number) {
    // 红色冲击波
    const shockwave = this.scene.add.circle(x, y, 20, 0xff0000, 0.6);
    shockwave.setDepth(10);

    this.scene.tweens.add({
      targets: shockwave,
      scaleX: 2.5,
      scaleY: 2.5,
      alpha: 0,
      duration: 300,
      ease: 'Quad.easeOut',
      onComplete: () => shockwave.destroy()
    });

    // 碎片粒子
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const particle = this.scene.add.rectangle(
        x,
        y,
        Phaser.Math.Between(4, 8),
        Phaser.Math.Between(4, 8),
        0xff6600,
        1
      );
      particle.setDepth(10);

      this.scene.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * 50,
        y: y + Math.sin(angle) * 50,
        rotation: Phaser.Math.Between(0, Math.PI * 2),
        alpha: 0,
        duration: 500,
        ease: 'Quad.easeOut',
        onComplete: () => particle.destroy()
      });
    }
  }

  /**
   * 创建冰冻粒子
   */
  createFreezeEffect(x: number, y: number) {
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const particle = this.scene.add.text(
        x,
        y,
        '❄️',
        { fontSize: '12px' }
      );
      particle.setDepth(10);
      particle.setAlpha(0.8);

      this.scene.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * 40,
        y: y + Math.sin(angle) * 40,
        alpha: 0,
        scale: 0,
        duration: 600,
        ease: 'Quad.easeOut',
        onComplete: () => particle.destroy()
      });
    }
  }
}
