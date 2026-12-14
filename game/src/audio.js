// All sound is synthesized with WebAudio — no audio files, works offline.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambientTimer = 0;
  }
  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }
  toggleMute() { this.muted = !this.muted; return this.muted; }
  tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t); osc.stop(t + dur + 0.05);
  }
  noise(dur, vol = 0.2, freq = 900, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq; filter.Q.value = 0.8;
    const gain = this.ctx.createGain(); gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t);
  }
  play(name) {
    if (!this.ctx || this.muted) return;
    switch (name) {
      case 'cast': this.noise(0.35, 0.16, 1600); this.tone(700, 0.3, 'sine', 0.05, 240); break;
      case 'splash': this.noise(0.4, 0.3, 700); this.tone(320, 0.25, 'sine', 0.1, 120); break;
      case 'nibble': this.tone(880, 0.09, 'sine', 0.12); this.noise(0.08, 0.06, 1200); break;
      case 'bite': this.tone(1180, 0.16, 'triangle', 0.28); this.tone(1560, 0.2, 'triangle', 0.22, null, 0.09); this.noise(0.3, 0.25, 900); break;
      case 'hook': this.tone(520, 0.18, 'triangle', 0.25, 980); break;
      case 'reel': this.tone(1900, 0.03, 'square', 0.035); break;
      case 'surge': this.tone(180, 0.35, 'sawtooth', 0.1, 90); this.noise(0.3, 0.14, 500); break;
      case 'snap': this.noise(0.18, 0.35, 2600); this.tone(1400, 0.3, 'sine', 0.18, 300); break;
      case 'escape': this.tone(600, 0.4, 'sine', 0.14, 220); this.noise(0.35, 0.18, 650); break;
      case 'catch':
        [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.32, 'triangle', 0.22, null, i * 0.1));
        this.noise(0.5, 0.2, 800, 0.05);
        break;
      case 'rare':
        [659, 784, 988, 1318, 1568].forEach((f, i) => this.tone(f, 0.4, 'sine', 0.2, null, i * 0.11));
        break;
      case 'coin': this.tone(1320, 0.12, 'square', 0.1); this.tone(1760, 0.22, 'square', 0.1, null, 0.08); break;
      case 'buy': this.tone(880, 0.15, 'triangle', 0.2); this.tone(1174, 0.25, 'triangle', 0.2, null, 0.1); break;
      case 'deny': this.tone(220, 0.2, 'square', 0.12, 180); break;
      case 'click': this.tone(740, 0.06, 'sine', 0.1); break;
      case 'dayend':
        [392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.6, 'triangle', 0.16, null, i * 0.22));
        break;
    }
  }
  // A slow, warm pad under the lake sounds; called once a second by the loop.
  ambient(dt, dusk) {
    if (!this.ctx || this.muted) return;
    this.ambientTimer -= dt;
    if (this.ambientTimer > 0) return;
    this.ambientTimer = 4.5;
    const roots = dusk > 0.6 ? [220, 261.6, 329.6] : [261.6, 329.6, 392];
    roots.forEach((f) => this.tone(f, 4.4, 'sine', 0.028));
    if (Math.random() < 0.5) this.noise(1.6, 0.02, 500); // water lapping the pier
  }
}
