import { DAY } from './config.js';

export function makeState(seed = 1) {
  return {
    seed,
    phase: 'start',
    time: 0,
    coins: 42,
    catches: [],
    bait: 5,
    rod: 0,
    line: 0,
    lure: 0,
    castPower: 0,
    target: { x: 760, y: 500 },
    bobber: null,
    fish: null,
    tension: 0,
    hot: 0,
    wait: 0,
    window: 0,
    splash: 0,
    paused: false,
    logOpen: false,
    shop: false,
    day: 1,
    particles: [],
    best: null,
  };
}

export function remaining(s) {
  return Math.max(0, DAY - s.time);
}
