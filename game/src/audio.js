// Procedural WebAudio only. No audio files, no network.
export class AudioSys {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.bassTimer = null;
    this.bassStep = 0;
    this.muted = false;
  }
  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.35;
    this.master.connect(this.ctx.destination);
  }
  _tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(vol || 0.2, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  }
  _noise(dur, vol, low) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = low || 900;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol || 0.4, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t);
  }
  pickup(combo) { const base = 520 + Math.min(combo, 8) * 60; this._tone(base, 0.09, 'square', 0.16); this._tone(base * 1.5, 0.12, 'sine', 0.12); }
  graze() { this._tone(1400, 0.05, 'sine', 0.1, 1900); }
  hit() { this._noise(0.35, 0.5, 700); this._tone(160, 0.3, 'sawtooth', 0.3, 40); }
  alarm() { this._tone(440, 0.22, 'sawtooth', 0.18, 440); this._tone(330, 0.22, 'sawtooth', 0.18, 330); }
  bossDown() { this._noise(0.6, 0.5, 1200); this._tone(220, 0.5, 'square', 0.2, 880); }
  modPickup() { this._tone(660, 0.1, 'sine', 0.18); this._tone(990, 0.14, 'sine', 0.18); }
  runClear() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this._tone(f, 0.16, 'square', 0.16), i * 90)); }
  gameOver() { [392, 311, 233, 175].forEach((f, i) => setTimeout(() => this._tone(f, 0.25, 'triangle', 0.2), i * 160)); }
  startBass() {
    if (!this.ctx || this.bassTimer) return;
    const notes = [55, 0, 65.4, 0, 49, 0, 58.3, 0];
    this.bassTimer = setInterval(() => {
      if (!this.ctx || this.muted) return;
      const f = notes[this.bassStep % notes.length];
      this.bassStep++;
      if (f) this._tone(f, 0.22, 'triangle', 0.16);
    }, 240);
  }
  stopBass() { if (this.bassTimer) { clearInterval(this.bassTimer); this.bassTimer = null; } }
}
