import { W, H } from './config.js';
import { hud } from './hud.js';

export function createRenderer(canvas) {
  const c = canvas.getContext('2d');
  let scale = 1;
  let ox = 0;
  let oy = 0;

  function resize() {
    const d = window.devicePixelRatio || 1;
    canvas.width = innerWidth * d;
    canvas.height = innerHeight * d;
    scale = Math.min(canvas.width / W, canvas.height / H);
    ox = (canvas.width - W * scale) / 2;
    oy = (canvas.height - H * scale) / 2;
  }

  function point(x, y) {
    return { x: (x * devicePixelRatio - ox) / scale, y: (y * devicePixelRatio - oy) / scale };
  }

  function fish(x, y, color, size = 1, flip = 1) {
    c.save();
    c.translate(x, y);
    c.scale(size * flip, size);
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(0, 0, 38, 18, 0, 0, Math.PI * 2);
    c.moveTo(-34, 0);
    c.lineTo(-62, -21);
    c.lineTo(-57, 1);
    c.lineTo(-62, 22);
    c.closePath();
    c.fill();
    c.fillStyle = '#172c3a';
    c.beginPath();
    c.arc(22, -4, 3, 0, 7);
    c.fill();
    c.strokeStyle = '#ffffff88';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-8, -16);
    c.lineTo(2, -24);
    c.lineTo(12, -16);
    c.stroke();
    c.restore();
  }

  function drawSunReflection(t) {
    c.save();
    c.globalAlpha = 0.4;
    for (let i = 0; i < 13; i++) {
      const y = 367 + i * 23;
      const width = 18 + i * 3 + Math.sin(t * 2 + i) * 9;
      const x = 980 - width / 2 + Math.sin(t + i * 0.7) * (8 + i * 2);
      c.strokeStyle = i % 3 ? '#ffd898' : '#fff0c3';
      c.lineWidth = i % 3 ? 3 : 5;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + width / 2, y + 2, x + width, y);
      c.stroke();
    }
    c.restore();
  }

  function drawAngler(s) {
    // Seated angler, with the knees and boots hanging below the pier.
    c.fillStyle = '#263e4a';
    c.beginPath();
    c.arc(437, 292, 16, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#bb7659';
    c.fillRect(428, 290, 18, 5);
    c.fillStyle = '#d19a57';
    c.beginPath();
    c.moveTo(418, 284);
    c.lineTo(423, 272);
    c.lineTo(451, 272);
    c.lineTo(457, 284);
    c.closePath();
    c.fill();
    c.fillStyle = '#315b68';
    c.beginPath();
    c.roundRect(420, 307, 34, 44, 8);
    c.fill();

    // Sleeves and forearms reach around the handle to hold the rod.
    c.strokeStyle = '#315b68';
    c.lineWidth = 10;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(425, 316);
    c.lineTo(449, 328);
    c.lineTo(476, 245);
    c.moveTo(449, 316);
    c.lineTo(461, 327);
    c.lineTo(478, 246);
    c.stroke();
    c.strokeStyle = '#d39b6a';
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(461, 288);
    c.lineTo(477, 245);
    c.stroke();

    // Bent knees and dangling lower legs with boots.
    c.strokeStyle = '#263e4a';
    c.lineWidth = 10;
    c.beginPath();
    c.moveTo(426, 344);
    c.lineTo(411, 358);
    c.lineTo(415, 385);
    c.moveTo(447, 344);
    c.lineTo(465, 355);
    c.lineTo(468, 384);
    c.stroke();
    c.strokeStyle = '#d19a57';
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(415, 384);
    c.lineTo(412, 393);
    c.moveTo(468, 383);
    c.lineTo(471, 392);
    c.stroke();

    // A smooth, tapered rod runs from the hands out to its fine tip.
    c.fillStyle = '#80583f';
    c.beginPath();
    c.moveTo(474, 250);
    c.quadraticCurveTo(489, 202, 514, 183);
    c.quadraticCurveTo(501, 223, 481, 254);
    c.closePath();
    c.fill();
    c.strokeStyle = '#d6b17d';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(480, 243);
    c.quadraticCurveTo(520, 189, s.bobber?.x || 730, s.bobber?.y || 452);
    c.stroke();
    c.fillStyle = '#d6b17d';
    c.beginPath();
    c.arc(477, 245, 5, 0, Math.PI * 2);
    c.fill();
  }

  function scene(s, t) {
    const sky = c.createLinearGradient(0, 0, 0, 390);
    sky.addColorStop(0, '#342c51');
    sky.addColorStop(0.55, '#b36265');
    sky.addColorStop(1, '#f1ad76');
    c.fillStyle = sky;
    c.fillRect(0, 0, W, H);

    c.fillStyle = '#ffcf91';
    c.beginPath();
    c.arc(980, 219, 61, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#fff4d6';
    c.globalAlpha = 0.27;
    c.beginPath();
    c.arc(980, 219, 87, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 1;

    c.fillStyle = '#39435f';
    c.beginPath();
    c.moveTo(0, 350);
    c.lineTo(130, 278);
    c.lineTo(250, 340);
    c.lineTo(376, 286);
    c.lineTo(510, 350);
    c.lineTo(760, 286);
    c.lineTo(920, 350);
    c.lineTo(1080, 295);
    c.lineTo(1280, 352);
    c.closePath();
    c.fill();

    const water = c.createLinearGradient(0, 340, 0, H);
    water.addColorStop(0, '#547e83');
    water.addColorStop(0.25, '#316575');
    water.addColorStop(1, '#173f56');
    c.fillStyle = water;
    c.fillRect(0, 350, W, H - 350);
    for (let i = 0; i < 23; i++) {
      const y = 372 + i * 15;
      const x = (i * 91 + Math.sin(t * 1.2 + i) * 28) % W;
      c.strokeStyle = i % 3 ? '#a5c8b088' : '#ffd29a99';
      c.lineWidth = i % 3 ? 2 : 3;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 28, y - 4, x + 75, y + Math.sin(t * 2 + i) * 3);
      c.stroke();
    }
    drawSunReflection(t);

    for (let i = 0; i < 6; i++) {
      const x = ((i * 237 + t * 14) % 1480) - 100;
      const y = 430 + (i % 3) * 64 + Math.sin(t + i) * 12;
      fish(x, y, ['#83c0b5', '#8bb0c2', '#c49b86'][i % 3], 0.45 + (i % 2) * 0.13, i % 2 ? 1 : -1);
    }

    c.strokeStyle = '#243f42';
    c.lineWidth = 7;
    for (const x of [25, 74, 119, 1164, 1212, 1250]) {
      c.beginPath();
      c.moveTo(x, 377);
      c.quadraticCurveTo(x - 18, 320, x + Math.sin(x) * 12, 276);
      c.stroke();
    }
    for (let i = 0; i < 11; i++) {
      const x = 60 + (i * 113 + t * 7) % 1130;
      const y = 240 + (i * 31) % 140 + Math.sin(t * 2 + i) * 10;
      c.fillStyle = '#ffe8a7';
      c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 3 + i);
      c.beginPath();
      c.arc(x, y, 2.5, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;

    c.fillStyle = '#705344';
    c.fillRect(350, 347, 242, 22);
    for (let x = 363; x < 590; x += 38) {
      c.fillStyle = '#a87b58';
      c.fillRect(x, 351, 31, 10);
      c.fillStyle = '#523e3c';
      c.fillRect(x + 5, 367, 13, 153);
    }
    c.fillStyle = '#493b3b';
    c.fillRect(416, 363, 8, 158);
    c.fillRect(466, 363, 8, 158);
    c.strokeStyle = '#332e3b';
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(463, 347);
    c.lineTo(478, 245);
    c.lineTo(505, 217);
    c.stroke();
    c.fillStyle = '#efc179';
    c.beginPath();
    c.arc(505, 216, 7, 0, Math.PI * 2);
    c.fill();
    drawAngler(s);
  }

  function panel(x, y, w, h) {
    c.fillStyle = '#142f3bea';
    c.beginPath();
    c.roundRect(x, y, w, h, 24);
    c.fill();
    c.strokeStyle = '#ffca7166';
    c.lineWidth = 2;
    c.stroke();
  }

  function drawSplash(x, y, t) {
    c.save();
    c.strokeStyle = '#c9f5ec';
    c.fillStyle = '#e9fcf4';
    for (let i = 0; i < 13; i++) {
      const angle = -Math.PI * 0.9 + i * Math.PI * 0.15;
      const distance = 15 + (i % 4) * 8 + Math.sin(t * 9 + i) * 4;
      const px = x + Math.cos(angle) * distance;
      const py = y + Math.sin(angle) * distance * 0.72;
      c.beginPath();
      c.ellipse(px, py, 3 + (i % 3), 5 + (i % 2) * 2, angle, 0, Math.PI * 2);
      c.fill();
    }
    c.beginPath();
    c.ellipse(x, y + 13, 35 + Math.sin(t * 8) * 5, 7, 0, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }

  function draw(s, mode) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#101d2a';
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.setTransform(scale, 0, 0, scale, ox, oy);
    scene(s, s.anim || 0);

    if (s.phase === 'flight' || s.bobber) {
      const b = s.bobber || { x: 820, y: 520 };
      c.strokeStyle = '#f8ebcb';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(478, 245);
      c.quadraticCurveTo(670, 300, b.x, b.y);
      c.stroke();
      c.fillStyle = '#ff755e';
      c.beginPath();
      c.arc(b.x, b.y, 9, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#d7f2ee99';
      c.beginPath();
      c.ellipse(b.x, b.y + 8, 22 + s.anim % 2 * 4, 5, 0, 0, Math.PI * 2);
      c.stroke();
    }
    if (s.phase === 'reel' && s.fish) {
      fish(s.bobber?.x || 815, 540, s.fish.color, 1.25);
      drawSplash(s.bobber?.x || 815, 530, s.anim || 0);
      c.fillStyle = '#e9fcf4';
      c.font = 'bold 25px system-ui';
      c.fillText('SPLASH!', 850, 490);
    }
    if (s.phase === 'bite') {
      c.fillStyle = '#fff1cf';
      c.font = 'bold 48px system-ui';
      c.fillText('!', (s.bobber?.x || 800) - 9, (s.bobber?.y || 480) - 18);
    }
    if (s.phase === 'charging') {
      c.fillStyle = '#172c3a';
      c.fillRect(470, 574, 280, 19);
      c.fillStyle = '#ffca71';
      c.fillRect(470, 574, 280 * s.castPower, 19);
    }
    if (s.phase === 'reel') {
      c.fillStyle = '#183843';
      c.beginPath();
      c.roundRect(962, 112, 276, 28, 14);
      c.fill();
      c.fillStyle = s.tension > 0.8 ? '#f36d65' : '#ffca71';
      c.beginPath();
      c.roundRect(966, 116, 268 * Math.min(1, s.tension), 20, 10);
      c.fill();
    }
    if (s.target && s.phase === 'start') {
      c.strokeStyle = '#f8e4ba';
      c.setLineDash([5, 7]);
      c.beginPath();
      c.arc(s.target.x, s.target.y, 17, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
    }

    hud(c, s);
    if (s.phase === 'start') {
      panel(700, 142, 510, 183);
      c.fillStyle = '#fff1cf';
      c.font = '900 39px system-ui';
      c.fillText('DUSK PIER', 736, 196);
      c.fillStyle = '#ffca71';
      c.font = 'bold 22px system-ui';
      c.fillText('— ONE LAST CAST —', 738, 230);
      c.fillStyle = '#fff1cf';
      c.font = '17px system-ui';
      c.fillText('Aim with your mouse · Hold SPACE, release to cast', 736, 270);
      c.fillText('Set the hook, then manage your line. The tide turns in 3 minutes.', 736, 299);
    }
    if (s.phase === 'caught' || s.phase === 'end' || s.phase === 'snapped' || s.phase === 'paused') {
      panel(670, 142, 545, 435);
      if (s.phase === 'caught' && s.catches[0]) {
        const caught = s.catches[0];
        fish(935, 272, caught.color, 2.25);
        if (caught.gold) {
          c.save();
          c.strokeStyle = '#fff0a3';
          c.fillStyle = '#fff7ca';
          for (let i = 0; i < 12; i++) {
            const angle = i * 2.399;
            const x = 935 + Math.cos(angle) * (48 + (i % 3) * 12);
            const y = 272 + Math.sin(angle) * (25 + (i % 4) * 7);
            c.globalAlpha = 0.55 + 0.45 * Math.sin((s.anim || 0) * 4 + i);
            c.beginPath();
            c.moveTo(x, y - 7);
            c.lineTo(x + 2, y - 2);
            c.lineTo(x + 7, y);
            c.lineTo(x + 2, y + 2);
            c.lineTo(x, y + 7);
            c.lineTo(x - 2, y + 2);
            c.lineTo(x - 7, y);
            c.lineTo(x - 2, y - 2);
            c.closePath();
            c.fill();
            c.stroke();
          }
          c.restore();
        }
        c.fillStyle = '#fff1cf';
        c.font = '900 31px system-ui';
        c.textAlign = 'center';
        c.fillText(caught.name, 942, 353);
        c.fillStyle = '#ffca71';
        c.font = 'bold 21px system-ui';
        c.fillText(`${caught.tier} · ${caught.weight.toFixed(1)} lb · ${caught.value} coins`, 942, 391);
        c.fillStyle = '#fff1cf';
        c.font = 'bold 16px system-ui';
        c.fillText('TODAY’S CATCH LOG', 942, 438);
        for (let i = 0; i < Math.min(4, s.catches.length); i++) {
          const entry = s.catches[i];
          c.textAlign = 'left';
          c.font = '15px system-ui';
          c.fillText(`${entry.name}  ·  ${entry.weight.toFixed(1)} lb`, 735, 469 + i * 25);
          c.textAlign = 'right';
          c.fillText(`${entry.value}c`, 1175, 469 + i * 25);
        }
      } else {
        c.fillStyle = '#fff1cf';
        c.font = '900 36px system-ui';
        c.textAlign = 'center';
        c.fillText(s.phase === 'end' ? 'THE TIDE TURNS' : s.phase === 'paused' ? 'PAUSED' : 'LINE SNAPPED', 942, 203);
        c.font = 'bold 22px system-ui';
        c.fillText(`DAY VALUE  ·  ${s.coins} coins`, 942, 248);
        c.textAlign = 'left';
        c.font = '16px system-ui';
        c.fillText('TODAY’S CATCH LOG', 735, 294);
        for (let i = 0; i < Math.min(7, s.catches.length); i++) {
          const entry = s.catches[i];
          c.fillText(`${entry.name} · ${entry.weight.toFixed(1)} lb`, 735, 326 + i * 25);
          c.textAlign = 'right';
          c.fillText(`${entry.value}c`, 1175, 326 + i * 25);
          c.textAlign = 'left';
        }
        c.textAlign = 'center';
        c.font = 'bold 18px system-ui';
        c.fillText(s.phase === 'end' ? 'R  ·  FISH ANOTHER DAY' : 'P / ESC  ·  RESUME', 942, 550);
      }
    }
    if (s.shop || s.phase === 'shop') {
      panel(750, 142, 465, 440);
      c.fillStyle = '#fff1cf';
      c.font = '900 34px system-ui';
      c.fillText('PIER SHOP', 782, 194);
      const items = [['Better rod', 60, s.rod], ['Braided line', 55, s.line], ['Glow lure', 70, s.lure], ['Bait bundle', 25, 0]];
      for (let i = 0; i < items.length; i++) {
        const y = 251 + i * 69;
        c.fillStyle = '#244653';
        c.beginPath();
        c.roundRect(777, y - 28, 408, 56, 14);
        c.fill();
        c.fillStyle = '#fff1cf';
        c.font = 'bold 19px system-ui';
        c.fillText(`${i + 1}  ${items[i][0]}`, 795, y);
        c.font = '16px system-ui';
        c.fillText(i === 3 ? '+5 bait' : `LEVEL ${items[i][2]}  ·  ${items[i][1]}c`, 795, y + 22);
      }
    }
    if (s.logOpen) {
      panel(31, 120, 340, 475);
      c.fillStyle = '#fff1cf';
      c.font = 'bold 24px system-ui';
      c.fillText('TODAY’S LOG', 55, 162);
      c.font = '16px system-ui';
      s.catches.slice(0, 13).forEach((entry, i) => c.fillText(`${entry.name} · ${entry.value}c`, 55, 202 + i * 28));
    }
    c.textAlign = 'left';
  }

  window.addEventListener('resize', resize);
  resize();
  return { draw, point };
}
