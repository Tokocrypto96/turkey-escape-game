// Gobble Dash — the frame loop. It owns the screen (title, play, pause,
// caught, escaped), feeds input into the world, turns the world's events
// into sounds, and keeps the best score. `?shot=start|play|kitchen|end`
// stages a deterministic scene for screenshots instead of playing.
import { SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PAUSE, SCREEN_PLAY, SCREEN_TITLE, STEP, VIEW } from './config.js';
import { makeWorld, EVENT_CAUGHT, EVENT_COMBO, EVENT_CORN, EVENT_DASH, EVENT_ESCAPED, EVENT_GOLDEN, EVENT_HIDDEN, EVENT_HURT, EVENT_JUMP, EVENT_NEARMISS, EVENT_SPOTTED, EVENT_STAGE } from './world.js';
import { drawEnd, drawPause, drawTitle, drawWorld } from './render.js';
import { makeInput } from './input.js';
import { makeSound } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || 20261127);

const world = makeWorld(seed);
const input = makeInput(canvas);
const sound = makeSound();

let screen = SCREEN_TITLE;
let buttons = {};
let lastTime = performance.now();
let accumulator = 0;
let best = 0;
try { best = Number(localStorage.getItem('gobble-dash-best') || 0) || 0; } catch { best = 0; }
world.best = best;

function saveBest() {
  if (world.state.score > best) {
    best = Math.floor(world.state.score);
    world.best = best;
    try { localStorage.setItem('gobble-dash-best', String(best)); } catch { /* private mode */ }
  }
}

function announce(text) {
  if (status) status.textContent = text;
}

function playEvents(events) {
  for (const event of events) {
    if (event === EVENT_JUMP) sound.jump();
    else if (event === EVENT_DASH) sound.dash();
    else if (event === EVENT_CORN) sound.corn();
    else if (event === EVENT_GOLDEN) sound.golden();
    else if (event === EVENT_HURT) sound.hurt();
    else if (event === EVENT_SPOTTED) sound.spotted();
    else if (event === EVENT_HIDDEN) sound.hide();
    else if (event === EVENT_NEARMISS) sound.nearMiss();
    else if (event === EVENT_COMBO) sound.combo();
    else if (event === EVENT_STAGE) sound.gobble();
    else if (event === EVENT_CAUGHT) { sound.stopMusic(); sound.caught(); }
    else if (event === EVENT_ESCAPED) { sound.stopMusic(); sound.escaped(); }
  }
}

function startRun() {
  world.startRun();
  screen = SCREEN_PLAY;
  sound.unlock();
  sound.startMusic();
  sound.gobble();
  announce('The escape begins! Run from the farmer, dodge the oven and the carving knife.');
}

function backToTitle() {
  world.reset();
  world.best = best;
  screen = SCREEN_TITLE;
  sound.stopMusic();
}

function inBox(mouse, box) {
  return box && mouse.x >= box.x && mouse.x <= box.x + box.w && mouse.y >= box.y && mouse.y <= box.y + box.h;
}

function frame(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  const mouse = input.mouse();

  if (input.wasPressed('mute')) {
    const muted = sound.toggleMute();
    announce(muted ? 'Sound off.' : 'Sound on.');
  }

  if (screen === SCREEN_TITLE) {
    if (input.wasPressed('confirm') || (mouse.clicked && inBox(mouse, buttons.start))) {
      sound.click();
      startRun();
    } else if (mouse.clicked && mouse.x > 150 && mouse.x < 320 && mouse.y > 280 && mouse.y < 420) {
      sound.gobble();
    }
  } else if (screen === SCREEN_PLAY) {
    if (input.wasPressed('pause')) {
      screen = SCREEN_PAUSE;
      sound.stopMusic();
      announce('Paused. Press P to keep running.');
    } else {
      accumulator += dt;
      while (accumulator >= STEP) {
        const events = world.step(STEP, {
          left: input.isHeld('left'),
          right: input.isHeld('right'),
          jumpPressed: input.wasPressed('jump'),
          hideHeld: input.isHeld('hide'),
          dashPressed: input.wasPressed('dash'),
        });
        playEvents(events);
        accumulator -= STEP;
        if (world.state.over) {
          screen = world.state.won ? SCREEN_ESCAPED : SCREEN_CAUGHT;
          saveBest();
          announce(world.state.won
            ? `You escaped! Score ${Math.floor(world.state.score)}. Press R to run again.`
            : `Caught! Score ${Math.floor(world.state.score)}. Press R to run again.`);
          break;
        }
      }
    }
  } else if (screen === SCREEN_PAUSE) {
    if (input.wasPressed('pause') || input.wasPressed('confirm')) {
      screen = SCREEN_PLAY;
      sound.startMusic();
    }
  } else if (screen === SCREEN_CAUGHT || screen === SCREEN_ESCAPED) {
    if (input.wasPressed('restart') || input.wasPressed('confirm')
      || (mouse.clicked && inBox(mouse, buttons.restart))) {
      sound.click();
      startRun();
    } else if (input.wasPressed('pause')) {
      backToTitle();
    }
  }

  // --- Draw ---------------------------------------------------------------
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (screen === SCREEN_TITLE) {
    buttons = drawTitle(ctx, best, mouse);
  } else if (screen === SCREEN_PAUSE) {
    drawWorld(ctx, world, world.state.time, sound.muted);
    drawPause(ctx);
  } else if (screen === SCREEN_CAUGHT || screen === SCREEN_ESCAPED) {
    drawWorld(ctx, world, world.state.time, sound.muted);
    buttons = drawEnd(ctx, world.state, mouse);
  } else {
    drawWorld(ctx, world, world.state.time, sound.muted);
  }

  input.endFrame();
  requestAnimationFrame(frame);
}

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}

window.addEventListener('resize', fitCanvas);
fitCanvas();

if (shotName) {
  // Screenshot mode: stage the scene once, draw one frame, and stop. The
  // canvas keeps the frame so headless Chrome can capture it.
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  if (screen === SCREEN_CAUGHT || screen === SCREEN_ESCAPED) saveBest();
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (screen === SCREEN_TITLE) drawTitle(ctx, 0, { x: -1, y: -1 });
  else if (screen === SCREEN_CAUGHT || screen === SCREEN_ESCAPED) {
    drawWorld(ctx, world, world.state.time, true);
    drawEnd(ctx, world.state, { x: -1, y: -1 });
  } else {
    drawWorld(ctx, world, world.state.time, true);
  }
  document.title = `Gobble Dash — ${shotName}`;
} else {
  announce('Gobble Dash: the great turkey escape. Press Enter to start.');
  requestAnimationFrame(frame);
}
