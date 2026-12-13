let ctx = null;
let muted = true;

function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function sound(kind) {
  if (muted) return;
  const context = audio();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.connect(gain);
  gain.connect(context.destination);
  const now = context.currentTime;
  const notes = {
    cast: [180, 0.18, 'sawtooth'],
    splash: [280, 0.22, 'sine'],
    bite: [880, 0.16, 'triangle'],
    reel: [440, 0.07, 'square'],
    catch: [660, 0.45, 'triangle'],
  };
  const [hz, duration, type] = notes[kind] || notes.reel;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(hz, now);
  if (kind === 'catch') oscillator.frequency.exponentialRampToValueAtTime(1320, now + duration);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.11, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.start();
  oscillator.stop(now + duration);
}
