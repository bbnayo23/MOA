/** Tiny sound effects made on the spot with Web Audio (no files). Silent until the first tap. */
let ctx: AudioContext | null = null;
let enabled = true;

export const setSound = (on: boolean) => {
  enabled = on;
};

function tone(freq: number, dur: number, at = 0, type: OscillatorType = 'sine', vol = 0.08, to?: number) {
  if (!enabled) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    const t = ctx.currentTime + at;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  } catch {
    /* no audio here: play on silently */
  }
}

export const sfx = {
  tap: () => tone(660, 0.09, 0, 'triangle', 0.05),
  boing: () => tone(320, 0.22, 0, 'sine', 0.09, 640),
  munch: () => [0, 0.14, 0.28].forEach((at) => tone(220, 0.07, at, 'square', 0.025)),
  yuck: () => tone(300, 0.3, 0, 'sawtooth', 0.03, 150),
  bubble: () => tone(900 + Math.random() * 500, 0.08, 0, 'sine', 0.04, 1600),
  splash: () => tone(500, 0.25, 0, 'triangle', 0.05, 200),
  coin: () => [988, 1319].forEach((f, i) => tone(f, 0.12, i * 0.08, 'square', 0.03)),
  chime: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, i * 0.1, 'triangle', 0.06)),
  oops: () => tone(240, 0.18, 0, 'triangle', 0.06, 180),
};
