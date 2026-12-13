import { SPECIES } from './species.js';
import { remaining } from './state.js';
import { sound } from './audio.js';

export function beginCast(s) {
  if (!s.bait) {
    s.phase = 'dry';
    return;
  }
  s.phase = 'flight';
  s.flight = 0;
  s.bait--;
  s.from = { x: 465, y: 370 };
  s.castTo = { ...s.target };
  s.splash = 0;
  sound('cast');
}

function chooseFish(s, random) {
  const zone = Math.max(0, Math.min(1, (s.bobber.x - 480) / 700));
  let pool = SPECIES.filter((species) => Math.abs(species.zone - zone) < 0.5);
  if (!pool.length) pool = SPECIES.slice(0, 4);
  const rare = Math.random() < (0.035 + s.lure * 0.025);
  if (rare) return pool[Math.floor(random() * pool.length) % pool.length];
  return pool[Math.floor(random() * Math.min(4, pool.length))];
}

function land(s, random) {
  const fish = s.fish;
  const weight = fish.min + random() * (fish.max - fish.min);
  const value = Math.round(fish.value * weight * (fish.gold ? 1 : 1));
  const caught = {
    name: fish.name,
    tier: fish.tier,
    color: fish.color,
    weight,
    value,
    gold: fish.gold,
  };
  s.catches.unshift(caught);
  s.coins += value;
  s.best = !s.best || value > s.best.value ? caught : s.best;
  s.phase = 'caught';
  s.bobber = null;
  sound('catch');
  for (let i = 0; i < 22; i++) {
    s.particles.push({ x: 850, y: 355, vx: (random() - 0.5) * 210, vy: -random() * 220, life: 0.6 + random(), gold: true });
  }
}

export function update(s, dt, keys, random) {
  s.time = Math.min(180, s.time + dt);
  s.splash = Math.max(0, s.splash - dt);

  if (s.phase === 'charging' && keys.cast) s.castPower = Math.min(1, s.castPower + dt * 0.8);
  if (s.phase === 'flight') {
    s.flight += dt;
    const t = Math.min(1, s.flight / 0.72);
    const target = s.castTo;
    s.bobber = {
      x: s.from.x + (target.x - s.from.x) * t,
      y: s.from.y + (target.y - s.from.y) * t - Math.sin(t * Math.PI) * 95,
    };
    if (t >= 1) {
      s.bobber.y = target.y;
      s.phase = 'wait';
      s.wait = 3.3 - Math.min(1.4, s.lure * 0.35);
      s.splash = 0.7;
      sound('splash');
    }
  }

  if (s.phase === 'wait') {
    s.wait -= dt;
    if (s.wait <= 0) {
      s.phase = 'bite';
      s.window = 1.25;
      s.fish = chooseFish(s, random);
      sound('bite');
    }
  }
  if (s.phase === 'bite') {
    s.window -= dt;
    if (s.window <= 0) {
      s.phase = 'wait';
      s.wait = 1.6;
      s.fish = null;
    }
  }
  if (s.phase === 'reel') {
    const fighting = Math.sin(s.time * 8) > 0.72;
    s.tension += keys.cast ? (fighting ? 0.52 : 0.32) * dt : -(0.8 + s.line * 0.2) * dt;
    s.tension = Math.max(0, Math.min(1.25, s.tension));
    s.reelProgress += dt * (keys.cast ? 0.18 + s.rod * 0.08 : 0);
    if (keys.cast && Math.random() < dt * 8) sound('reel');
    if (s.tension > 1) s.hot += dt;
    else s.hot = Math.max(0, s.hot - dt * 1.2);
    if (s.hot > 1) {
      s.phase = 'snapped';
      s.fish = null;
      s.bobber = null;
    } else if (s.reelProgress >= 2.6) land(s, random);
  }
  if (s.phase === 'caught' || s.phase === 'snapped' || s.phase === 'start' || s.phase === 'shop' || s.paused) return;
  if (remaining(s) <= 0 && s.phase !== 'caught') s.phase = 'end';
}

export function startReel(s) {
  s.phase = 'reel';
  s.reelProgress = 0;
  s.hot = 0;
  s.tension = 0.35;
}
