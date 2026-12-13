import { makeState } from './state.js';
import { createRenderer } from './render.js';
import { beginCast, update, startReel } from './fishing.js';
import { toggleMute } from './audio.js';

const canvas = document.querySelector('#game');
const status = document.querySelector('#status');
const renderer = createRenderer(canvas);
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 1;
let randomState = seed >>> 0;

function random() {
  randomState = (randomState + 0x6d2b79f5) >>> 0;
  let value = randomState;
  value = Math.imul(value ^ (value >>> 15), value | 1);
  value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
  return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
}

let s = makeState(seed);
const mode = params.get('shot');
const pointer = { x: 760, y: 500 };
const keys = new Set();
let down = false;
let prevCast = false;
let prevTab = false;
let prevB = false;
let prevR = false;
let prevEnter = false;
let last = performance.now();

function setPointer(event) {
  Object.assign(pointer, renderer.point(event.clientX, event.clientY));
}

canvas.addEventListener('pointermove', setPointer);
canvas.addEventListener('pointerdown', (event) => {
  down = true;
  setPointer(event);
  canvas.setPointerCapture(event.pointerId);
});
window.addEventListener('pointerup', () => { down = false; });
window.addEventListener('keydown', (event) => {
  keys.add(event.code);
  if (['Space', 'Tab'].includes(event.code)) event.preventDefault();
});
window.addEventListener('keyup', (event) => keys.delete(event.code));

function press(code) {
  return keys.has(code) || down;
}

function initShot(name) {
  s = makeState(seed);
  s.anim = 2.8;
  s.time = 74;
  s.coins = 386;
  s.catches = [
    { name: 'Silver Herring', tier: 'Common', weight: 2.4, value: 24, color: '#b8d9d8' },
    { name: 'Copper Mackerel', tier: 'Uncommon', weight: 4.2, value: 84, color: '#dc765b' },
    { name: 'Moonlit Flounder', tier: 'Rare', weight: 3.1, value: 112, color: '#b6a6cc' },
  ];
  if (name === 'start') {
    s.phase = 'start';
    s.bobber = { x: 735, y: 480 };
  } else if (name === 'play') {
    s.phase = 'reel';
    s.fish = { name: 'GOLDEN SUNFISH', tier: 'Mythic', color: '#ffe16c', gold: true };
    s.bobber = { x: 820, y: 523 };
    s.tension = 0.86;
    s.reelProgress = 0.8;
    s.catches = s.catches.slice(0, 2);
  } else if (name === 'catch') {
    s.phase = 'caught';
    s.catches.unshift({ name: 'GOLDEN SUNFISH', tier: 'Mythic', weight: 8.7, value: 365, color: '#ffe16c', gold: true });
    s.best = s.catches[0];
    s.coins = 772;
  } else if (name === 'shop') {
    s.phase = 'shop';
    s.shop = true;
    s.rod = 1;
    s.line = 1;
    s.lure = 0;
  } else {
    s.phase = 'start';
  }
}

if (mode) initShot(mode);
else s.phase = 'start';

function buy(index) {
  const prices = [60, 55, 70, 25];
  if (s.coins < prices[index]) return;
  s.coins -= prices[index];
  if (index === 0) s.rod++;
  else if (index === 1) s.line++;
  else if (index === 2) s.lure++;
  else s.bait += 5;
}

function actions(cast) {
  const edge = cast && !prevCast;
  const release = !cast && prevCast;
  const tab = keys.has('Tab');
  const b = keys.has('KeyB');
  const r = keys.has('KeyR');
  const enter = keys.has('Enter');

  if (keys.has('KeyM') && !keys.has('_m')) {
    toggleMute();
    keys.add('_m');
  }
  if (!keys.has('KeyM')) keys.delete('_m');
  if (keys.has('KeyP') || keys.has('Escape')) {
    if (!keys.has('_pause')) {
      s.paused = !s.paused;
      keys.add('_pause');
    }
  } else keys.delete('_pause');

  if (tab && !prevTab) s.logOpen = !s.logOpen;
  if (b && !prevB) {
    s.shop = !s.shop;
    if (s.shop) s.phase = 'shop';
    else s.phase = 'wait';
  }
  if (s.shop) {
    for (let i = 0; i < 4; i++) {
      if (keys.has(`Digit${i + 1}`) && !s[`buy${i}`]) {
        buy(i);
        s[`buy${i}`] = true;
      } else if (!keys.has(`Digit${i + 1}`)) s[`buy${i}`] = false;
    }
  }

  if (!s.shop && edge) {
    if (s.phase === 'start') {
      s.phase = 'wait';
      s.time = 0;
      s.wait = 1.2;
    } else if (s.phase === 'wait' || s.phase === 'dry' || s.phase === 'snapped') {
      s.phase = 'charging';
      s.castPower = 0;
    } else if (s.phase === 'bite') startReel(s);
    else if (s.phase === 'caught') {
      s.phase = 'wait';
      s.fish = null;
      s.wait = 0.8;
    } else if (s.phase === 'end') {
      s = makeState(seed);
      s.phase = 'wait';
      s.wait = 1.2;
    }
  }
  if (release && s.phase === 'charging') {
    const power = s.castPower;
    s.target = { x: Math.max(570, Math.min(1170, pointer.x)), y: Math.max(392, Math.min(585, pointer.y)) };
    s.castPower = power;
    beginCast(s);
  }
  if (s.phase === 'bite' && cast) startReel(s);
  if (s.phase === 'caught' && enter) {
    s.phase = 'wait';
    s.wait = 0.8;
  }
  if (s.phase === 'end' && r) {
    s = makeState(seed);
    s.phase = 'wait';
  }
  prevCast = cast;
  prevTab = tab;
  prevB = b;
  prevR = r;
  prevEnter = enter;
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  s.anim = (s.anim || 0) + dt;
  const cast = press('Space');
  actions(cast);
  if (!mode && !s.paused) {
    if (s.phase !== 'start' && s.phase !== 'shop' && s.phase !== 'caught' && s.phase !== 'end' && s.phase !== 'snapped') {
      update(s, dt, { cast }, random);
      if (s.phase === 'dry') s.phase = 'wait';
    }
  }
  renderer.draw(s, mode);
  status.textContent = `Dusk Pier. ${s.phase}. ${s.coins} coins, ${s.catches.length} catches.`;
  if (mode && !window.__shotReady) window.__shotReady = true;
}

requestAnimationFrame(frame);
