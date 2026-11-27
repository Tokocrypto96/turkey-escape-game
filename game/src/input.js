// Keyboard + mouse input, read as a plain state object each frame. The game
// polls `held` and consumes `pressed` edges, so a tap of Space jumps exactly
// once and holding a key never re-triggers an action.
export function makeInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  let mouseX = 0;
  let mouseY = 0;
  let mouseClicked = false;

  const KEYS = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'jump', KeyW: 'jump', Space: 'jump',
    ArrowDown: 'hide', KeyS: 'hide',
    ShiftLeft: 'dash', ShiftRight: 'dash', KeyJ: 'dash',
    KeyP: 'pause', Escape: 'pause',
    KeyR: 'restart', Enter: 'confirm',
    KeyM: 'mute',
  };

  function onKeyDown(event) {
    const action = KEYS[event.code];
    if (!action) return;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) event.preventDefault();
    if (!held.has(action)) pressed.add(action);
    held.add(action);
  }
  function onKeyUp(event) {
    const action = KEYS[event.code];
    if (action) held.delete(action);
  }
  function onMouseMove(event) {
    const rect = canvas.getBoundingClientRect();
    mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);
    mouseY = (event.clientY - rect.top) * (canvas.height / rect.height);
  }
  function onMouseDown(event) {
    onMouseMove(event);
    mouseClicked = true;
    pressed.add('click');
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);

  return {
    isHeld(action) { return held.has(action); },
    wasPressed(action) { return pressed.has(action); },
    mouse() { return { x: mouseX, y: mouseY, clicked: mouseClicked }; },
    endFrame() { pressed.clear(); mouseClicked = false; },
  };
}
