// 音效管理器
import * as Tone from 'tone';

class SoundManager {
  private initialized = false;
  private enabled = true;

  async init() {
    if (this.initialized) return;
    await Tone.start();
    this.initialized = true;
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  // 跳跃音效
  playJump() {
    if (!this.enabled) return;
    const synth = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.001, decay: 0.1, sustain: 0, release: 0.1 },
    }).toDestination();
    synth.triggerAttackRelease('C5', '0.1');
    setTimeout(() => synth.dispose(), 200);
  }

  // 收集金币音效
  playCoinCollect() {
    if (!this.enabled) return;
    const synth = new Tone.Synth({
      oscillator: { type: 'square' },
      envelope: { attack: 0.001, decay: 0.1, sustain: 0, release: 0.1 },
    }).toDestination();
    synth.triggerAttackRelease('E6', '0.05');
    setTimeout(() => synth.dispose(), 200);
  }

  // 收集钻石音效
  playDiamondCollect() {
    if (!this.enabled) return;
    const synth = new Tone.Synth({
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.001, decay: 0.15, sustain: 0, release: 0.1 },
    }).toDestination();
    synth.triggerAttackRelease('G6', '0.08');
    setTimeout(() => synth.dispose(), 250);
  }

  // 收集幸运星音效
  playStarCollect() {
    if (!this.enabled) return;
    const synth = new Tone.PolySynth(Tone.Synth).toDestination();
    synth.triggerAttackRelease(['C6', 'E6', 'G6'], '0.2');
    setTimeout(() => synth.dispose(), 300);
  }

  // 碰撞音效
  playCollision() {
    if (!this.enabled) return;
    const noise = new Tone.Noise('brown').toDestination();
    const envelope = new Tone.AmplitudeEnvelope({
      attack: 0.001,
      decay: 0.2,
      sustain: 0,
      release: 0.1,
    }).toDestination();
    noise.connect(envelope);
    noise.start();
    envelope.triggerAttackRelease('0.2');
    setTimeout(() => {
      noise.stop();
      noise.dispose();
      envelope.dispose();
    }, 300);
  }

  // 道具激活音效
  playPowerUp() {
    if (!this.enabled) return;
    const synth = new Tone.Synth({
      oscillator: { type: 'sawtooth' },
      envelope: { attack: 0.01, decay: 0.2, sustain: 0.1, release: 0.3 },
    }).toDestination();
    synth.triggerAttackRelease('A5', '0.3');
    setTimeout(() => synth.dispose(), 500);
  }

  // 连击音效
  playCombo() {
    if (!this.enabled) return;
    const synth = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.001, decay: 0.1, sustain: 0, release: 0.1 },
    }).toDestination();
    synth.triggerAttackRelease('D6', '0.05');
    setTimeout(() => synth.dispose(), 200);
  }

  // 游戏结束音效
  playGameOver() {
    if (!this.enabled) return;
    const synth = new Tone.Synth({
      oscillator: { type: 'sawtooth' },
      envelope: { attack: 0.01, decay: 0.5, sustain: 0, release: 0.5 },
    }).toDestination();
    synth.triggerAttackRelease('C3', '0.8');
    setTimeout(() => synth.dispose(), 1000);
  }
}

export const soundManager = new SoundManager();
