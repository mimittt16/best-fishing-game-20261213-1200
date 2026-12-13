export function pointer(canvas, renderer) {
  let pos = { x: 760, y: 500 };
  let down = false;
  const keys = new Set();

  canvas.addEventListener('pointermove', (event) => {
    pos = renderer.point(event.clientX, event.clientY);
  });
  canvas.addEventListener('pointerdown', (event) => {
    down = true;
    pos = renderer.point(event.clientX, event.clientY);
    canvas.setPointerCapture(event.pointerId);
  });
  window.addEventListener('pointerup', () => { down = false; });
  window.addEventListener('keydown', (event) => {
    keys.add(event.code);
    if (['Space', 'Tab', 'ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));

  return {
    pos,
    held: () => down || keys.has('Space'),
    down: () => down,
    key: (key) => keys.has(key),
    pressed: (key) => keys.has(key),
  };
}
