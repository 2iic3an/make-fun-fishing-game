// Keyboard, mouse and touch, unified: one "hold" for charge/reel/strike,
// arrows for aim and steering, and click targets handed back by the UI.
export function createInput(canvas, view) {
  const input = {
    hold: false, left: false, right: false,
    pressed: [],          // discrete actions queued for the main loop
    pointer: { x: 0, y: 0 },
  };
  const queue = (action) => input.pressed.push(action);

  const toView = (event) => {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / view.w, rect.height / view.h);
    const ox = (rect.width - view.w * scale) / 2;
    const oy = (rect.height - view.h * scale) / 2;
    return {
      x: (event.clientX - rect.left - ox) / scale,
      y: (event.clientY - rect.top - oy) / scale,
    };
  };

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    canvas.setPointerCapture?.(event.pointerId);
    input.pointer = toView(event);
    input.hold = true;
    queue({ type: 'down', x: input.pointer.x, y: input.pointer.y });
  });
  canvas.addEventListener('pointermove', (event) => { input.pointer = toView(event); });
  const release = (event) => {
    if (!input.hold) return;
    input.hold = false;
    queue({ type: 'up', x: input.pointer.x, y: input.pointer.y });
    void event;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  const keyMap = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
  };
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (keyMap[event.code]) { input[keyMap[event.code]] = true; event.preventDefault(); return; }
    if (event.code === 'Space') {
      input.hold = true;
      queue({ type: 'down', x: -1, y: -1 });
      event.preventDefault();
      return;
    }
    if (event.code === 'Enter') queue({ type: 'key', key: 'enter' });
    else if (event.code === 'KeyL' || event.code === 'KeyB' || event.code === 'Tab') { queue({ type: 'key', key: 'log' }); event.preventDefault(); }
    else if (event.code === 'Escape') queue({ type: 'key', key: 'escape' });
    else if (event.code === 'KeyM') queue({ type: 'key', key: 'mute' });
    else if (event.code === 'KeyR') queue({ type: 'key', key: 'reel-in' });
    else if (event.code === 'KeyP') queue({ type: 'key', key: 'pause' });
    else if (['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(event.code)) {
      queue({ type: 'key', key: event.code.slice(-1) });
    }
  });
  window.addEventListener('keyup', (event) => {
    if (keyMap[event.code]) input[keyMap[event.code]] = false;
    if (event.code === 'Space') {
      input.hold = false;
      queue({ type: 'up', x: -1, y: -1 });
    }
  });
  return input;
}

export function hitButton(buttons, x, y) {
  return buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
}
