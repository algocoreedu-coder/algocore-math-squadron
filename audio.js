class GameAudio {
  constructor() {
    this.context = null;
    this.enabled = false;
    this.beatAt = 0;
    this.beat = 0;
  }

  async setEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled) {
      try {
        if (this.context) await this.context.suspend();
      } catch {
        // Audio is optional and the game must remain playable.
      }
      return false;
    }
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    if (!AudioEngine) {
      this.enabled = false;
      return false;
    }
    try {
      if (!this.context) this.context = new AudioEngine();
      await this.context.resume();
      return this.enabled;
    } catch {
      this.enabled = false;
      return false;
    }
  }

  tone(from, to, duration, volume = 0.04, shape = "triangle", delay = 0) {
    const context = this.context;
    if (!this.enabled || !context || context.state !== "running") return;
    const time = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = shape;
    oscillator.frequency.setValueAtTime(from, time);
    oscillator.frequency.exponentialRampToValueAtTime(to, time + duration);
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(time);
    oscillator.stop(time + duration + 0.01);
  }

  play(name) {
    if (name === "shot") this.tone(480, 260, 0.065, 0.012, "triangle");
    if (name === "hit") this.tone(180, 70, 0.23, 0.045, "sine");
    if (name === "drop") this.tone(430, 660, 0.18, 0.025);
    if (name === "question") this.tone(580, 900, 0.16, 0.026);
    if (name === "correct" || name === "win") {
      [523, 659, 784].forEach((pitch, index) => this.tone(pitch, pitch, 0.18, 0.035, "sine", index * 0.085));
    }
    if (name === "mistake") this.tone(330, 246, 0.20, 0.02, "sine");
  }

  updateBoss(active, now) {
    if (!this.enabled || !active) {
      this.beatAt = now;
      return;
    }
    if (now < this.beatAt) return;
    const notes = [110, 110, 147, 165, 98, 98, 147, 131];
    const note = notes[this.beat % notes.length];
    this.tone(note, note, 0.24, 0.025, "sine");
    this.beat += 1;
    this.beatAt = now + 380;
  }
}
