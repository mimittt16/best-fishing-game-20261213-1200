import { remaining } from './state.js';

export function hud(c, s) {
  c.save();

  c.fillStyle = '#162f3ddd';
  c.beginPath();
  c.roundRect(28, 22, 410, 82, 18);
  c.fill();
  c.fillStyle = '#fff1cf';
  c.font = 'bold 25px system-ui';
  c.fillText(`✦ ${s.coins} coins`, 48, 57);
  c.fillText(`🎣 ${s.catches.length} catches`, 48, 88);

  c.fillStyle = '#35515c';
  c.fillRect(476, 31, 328, 18);
  c.fillStyle = '#ffca71';
  c.fillRect(476, 31, 328 * Math.max(0, remaining(s) / 180), 18);
  c.fillStyle = '#fff1cf';
  c.font = 'bold 16px system-ui';
  c.fillText(`DAY ${s.day} · ${Math.floor(remaining(s) / 60)}:${String(Math.floor(remaining(s) % 60)).padStart(2, '0')}`, 476, 75);

  // Keep the compact controls card clear of the canvas edge at 1280px.
  c.fillStyle = '#152f3a';
  c.beginPath();
  c.roundRect(974, 25, 278, 70, 16);
  c.fill();
  c.fillStyle = '#fff1cf';
  c.font = 'bold 18px system-ui';
  c.fillText(`BAIT  ${'● '.repeat(s.bait) || 'OUT'}`, 991, 54);
  c.font = '13px system-ui';
  c.fillText('TAB · LOG   B · SHOP   M · SOUND', 991, 79);

  let hint = s.phase === 'start' ? 'CAST INTO THE GLOW  ·  HOLD SPACE, RELEASE TO CAST'
    : s.phase === 'charging' ? 'HOLD… FEEL THE ROD LOAD'
      : s.phase === 'flight' ? 'A LONG CAST INTO THE LAST LIGHT'
        : s.phase === 'wait' ? 'WAIT FOR A BITE…  ·  FISH ARE CIRCLING'
          : s.phase === 'bite' ? '!  NOW!  PRESS SPACE TO SET THE HOOK'
            : s.phase === 'reel' ? `REEL · HOLD SPACE     TENSION ${Math.min(100, Math.round(s.tension * 100))}%`
              : s.phase === 'caught' ? 'A KEEPER!  ·  SPACE TO CAST AGAIN'
                : s.phase === 'snapped' ? 'LINE SNAPPED  ·  SPACE TO TRY AGAIN'
                  : s.phase === 'end' ? 'LAST LIGHT.  YOUR DAY’S HAUL IS READY'
                    : 'SHOPPING · UPGRADE BEFORE THE TIDE TURNS';
  c.fillStyle = '#152f3a';
  c.beginPath();
  c.roundRect(284, 644, 712, 52, 16);
  c.fill();
  c.fillStyle = '#fff1cf';
  c.font = 'bold 18px system-ui';
  c.textAlign = 'center';
  c.fillText(hint, 640, 676);
  c.restore();
}
