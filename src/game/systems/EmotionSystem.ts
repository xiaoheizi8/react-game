// 人物表情系统
import Phaser from 'phaser';

export type EmotionType = 
  | 'normal'      // 😊 正常
  | 'scared'      // 😱 受惊
  | 'stunned'     // 😵 眩晕
  | 'frozen'      // 🥶 冰冻
  | 'cool'        // 😎 使用道具
  | 'rocket'      // 🚀 火箭飞行
  | 'dizzy'       // 💫 眩晕
  | 'unlucky';    // 😤 倒霉

export class EmotionSystem {
  private scene: Phaser.Scene;
  private player: Phaser.GameObjects.Text;
  private currentEmotion: EmotionType = 'normal';
  private emotionTimer?: Phaser.Time.TimerEvent;
  
  // 表情映射
  private emotionMap: Record<EmotionType, string> = {
    normal: '🐻',
    scared: '😱',
    stunned: '😵',
    frozen: '🥶',
    cool: '😎',
    rocket: '🚀',
    dizzy: '💫',
    unlucky: '😤'
  };

  constructor(scene: Phaser.Scene, player: Phaser.GameObjects.Text) {
    this.scene = scene;
    this.player = player;
  }

  /**
   * 设置表情
   * @param emotion 表情类型
   * @param duration 持续时间（毫秒），0 表示永久
   */
  setEmotion(emotion: EmotionType, duration: number = 0) {
    // 清除之前的定时器
    if (this.emotionTimer) {
      this.emotionTimer.remove();
      this.emotionTimer = undefined;
    }

    // 设置新表情
    this.currentEmotion = emotion;
    this.updatePlayerText();

    // 如果有持续时间，设置定时器恢复正常表情
    if (duration > 0) {
      this.emotionTimer = this.scene.time.delayedCall(duration, () => {
        this.setEmotion('normal');
      });
    }
  }

  /**
   * 获取当前表情
   */
  getCurrentEmotion(): EmotionType {
    return this.currentEmotion;
  }

  /**
   * 恢复正常表情
   */
  resetEmotion() {
    this.setEmotion('normal');
  }

  /**
   * 更新玩家文本
   */
  private updatePlayerText() {
    const emoji = this.emotionMap[this.currentEmotion];
    this.player.setText(emoji);
  }

  /**
   * 添加表情动画效果
   */
  addEmotionEffect(emotion: EmotionType) {
    switch (emotion) {
      case 'scared':
        // 受惊：震动效果
        this.scene.tweens.add({
          targets: this.player,
          x: this.player.x + 5,
          duration: 50,
          yoyo: true,
          repeat: 3
        });
        break;

      case 'stunned':
        // 眩晕：旋转效果
        this.scene.tweens.add({
          targets: this.player,
          rotation: Math.PI * 2,
          duration: 500,
          ease: 'Bounce.easeOut'
        });
        break;

      case 'frozen':
        // 冰冻：变蓝色
        this.player.setTint(0x88ccff);
        this.scene.time.delayedCall(2500, () => {
          this.player.clearTint();
        });
        break;

      case 'cool':
      case 'rocket':
        // 道具激活：发光效果
        this.scene.tweens.add({
          targets: this.player,
          scale: 1.3,
          duration: 300,
          yoyo: true,
          ease: 'Quad.easeOut'
        });
        break;

      case 'dizzy':
        // 眩晕：摇晃效果
        this.scene.tweens.add({
          targets: this.player,
          angle: { from: -15, to: 15 },
          duration: 200,
          yoyo: true,
          repeat: 5
        });
        break;

      case 'unlucky':
        // 倒霉：变暗效果
        this.player.setTint(0x888888);
        break;

      case 'normal':
        // 恢复正常
        this.player.clearTint();
        this.player.setScale(1);
        this.player.setAngle(0);
        break;
    }
  }

  /**
   * 销毁
   */
  destroy() {
    if (this.emotionTimer) {
      this.emotionTimer.remove();
    }
  }
}
