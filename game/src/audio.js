// Tiny WebAudio synth: no audio files. M toggles mute.
let ctx = null;
export const audioState = { muted: false };
function ensure() {
  if (!ctx && typeof window !== 'undefined' && window.AudioContext) ctx = new window.AudioContext();
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  if (audioState.muted) return;
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ac.currentTime + dur);
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(); osc.stop(ac.currentTime + dur);
}
export const sfx = {
  hit: () => tone(160, 0.14, 'square', 0.07, -90),
  block: () => tone(320, 0.12, 'triangle', 0.09, -60),
  draw: () => tone(660, 0.07, 'sine', 0.045, 180),
  coin: () => { tone(990, 0.09, 'sine', 0.06); setTimeout(() => tone(1320, 0.12, 'sine', 0.06), 70); },
  hurt: () => tone(110, 0.2, 'sawtooth', 0.07, -50),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.08), i * 110)),
  click: () => tone(520, 0.05, 'sine', 0.04),
};
