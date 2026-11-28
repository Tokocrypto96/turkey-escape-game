// All sound is synthesized with the Web Audio API — no audio files, no
// network. Every effect is a short envelope over an oscillator, so the game
// stays silent until the player first interacts (browsers require that).
export function makeSound() {
  let ctx = null;
  let muted = false;
  let musicTimer = null;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.16, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, low) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = low || 900;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol || 0.2, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start(t0);
  }

  const api = {
    unlock() { ensure(); },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() { return muted; },
    jump() { tone(280, 0.16, 'square', 0.1, 620); },
    dash() { noise(0.18, 0.14, 2400); tone(520, 0.14, 'sawtooth', 0.05, 180); },
    gobble() {
      tone(180, 0.09, 'square', 0.14, 120);
      setTimeout(() => tone(150, 0.09, 'square', 0.14, 95), 90);
      setTimeout(() => tone(210, 0.12, 'square', 0.14, 130), 180);
    },
    corn() { tone(880, 0.09, 'sine', 0.14, 1320); },
    golden() { tone(660, 0.1, 'sine', 0.14); setTimeout(() => tone(990, 0.14, 'sine', 0.14), 90); },
    hurt() { tone(220, 0.28, 'sawtooth', 0.18, 70); noise(0.2, 0.16, 500); },
    spotted() {
      tone(620, 0.12, 'square', 0.12);
      setTimeout(() => tone(620, 0.12, 'square', 0.12), 140);
      setTimeout(() => tone(880, 0.2, 'square', 0.12), 280);
    },
    hide() { tone(340, 0.2, 'sine', 0.1, 240); },
    nearMiss() { noise(0.16, 0.12, 3200); tone(990, 0.1, 'sine', 0.08, 1480); },
    combo() {
      tone(784, 0.09, 'triangle', 0.13);
      setTimeout(() => tone(988, 0.09, 'triangle', 0.13), 70);
      setTimeout(() => tone(1175, 0.14, 'triangle', 0.13), 140);
    },
    caught() {
      tone(392, 0.22, 'triangle', 0.16);
      setTimeout(() => tone(311, 0.22, 'triangle', 0.16), 220);
      setTimeout(() => tone(233, 0.5, 'triangle', 0.16), 440);
    },
    escaped() {
      const notes = [523, 659, 784, 1047, 784, 1047];
      notes.forEach((n, i) => setTimeout(() => tone(n, 0.22, 'triangle', 0.15), i * 150));
    },
    click() { tone(700, 0.05, 'square', 0.08); },
    startMusic() {
      if (musicTimer || muted) return;
      const bass = [131, 131, 165, 131, 196, 165, 131, 98];
      let step = 0;
      musicTimer = setInterval(() => {
        if (muted) return;
        tone(bass[step % bass.length], 0.32, 'triangle', 0.045);
        if (step % 2 === 0) tone(bass[step % bass.length] * 2, 0.12, 'sine', 0.03);
        step += 1;
      }, 340);
    },
    stopMusic() {
      if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
    },
  };
  return api;
}
