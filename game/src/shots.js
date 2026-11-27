// Screenshot scenes behind ?shot=start|play|kitchen|end. Each one plays the
// real rules forward from a fresh world for a fixed number of steps, steered
// by a simple autopilot (jump when an obstacle is near, hide when the farmer
// is close and hay is near, dash out of a tight spot), so the frame is what
// a real run looks like and the same seed always gives the same frame.
import { GROUND_Y, STEP, VIEW } from './config.js';

const SAMPLE = 1 / 30;
const STEPS_PER_SECOND = 120;

/** Is the turkey about to run into an obstacle if it keeps moving? */
function threatAhead(state, seconds) {
  const t = state.turkey;
  for (const o of state.obstacles) {
    if (o.kind === 'hay') continue;
    const gap = o.x - (t.x + t.width);
    if (gap > 0 && gap < 260 * seconds) {
      if (o.kind === 'knife') {
        const tipX = o.x + Math.sin(o.angle) * o.arm;
        if (Math.abs(tipX - (t.x + t.width / 2)) < 60) return o;
      } else {
        return o;
      }
    }
  }
  return null;
}

function autopilot(state, skill) {
  const t = state.turkey;
  const input = { left: false, right: false, jumpPressed: false, hideHeld: false, dashPressed: false };
  const threat = threatAhead(state, skill === 'good' ? 0.55 : 0.15);
  const farmerGap = t.x - (state.farmer.x + state.farmer.width);
  const hayNear = state.obstacles.some((o) => o.kind === 'hay' && o.x > t.x - 30 && o.x < t.x + 120);
  if (skill === 'good') {
    if (farmerGap < 150 && hayNear && t.onGround) {
      input.hideHeld = true;
      return input;
    }
    if (threat && t.onGround) {
      input.jumpPressed = true;
      input.right = true;
      return input;
    }
    if (farmerGap < 140 && t.dashCooldown <= 0) {
      input.dashPressed = true;
      input.right = true;
      return input;
    }
    input.right = true;
    return input;
  }
  // A hurried player: keeps running, reacts late, never hides, never dashes.
  // He lasts a while — then a knife, an oven or the farmer ends the run.
  if (threat && t.onGround) input.jumpPressed = true;
  input.right = true;
  return input;
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * start: the title screen over a quiet farmyard. play: a mid-run frame in
 * the farmyard with corn, a fence and the farmer closing in. kitchen: a
 * late-run frame among the ovens and swinging knives. end: a run played
 * with a short-sighted pilot, so it ends caught, as a hurried player is.
 */
export function stageShot(name, world) {
  world.startRun();
  const s = world.state;
  if (name !== 'play' && name !== 'kitchen' && name !== 'end') {
    world.reset();
    return { screen: 'title' };
  }
  const targetSeconds = name === 'play' ? 14 : name === 'kitchen' ? 46 : 600;
  const skill = name === 'end' ? 'poor' : 'good';
  if (name === 'end') {
    // A real run that ends caught: the hurried pilot plays for a while,
    // then freezes — and the farmer, who never stops, closes the last gap.
    for (let i = 0; i < 28 * STEPS_PER_SECOND && !s.over; i += 1) {
      world.step(STEP, autopilot(s, skill));
    }
    for (let i = 0; i < 10 * STEPS_PER_SECOND && !s.over; i += 1) {
      world.step(STEP, { left: false, right: false, jumpPressed: false, hideHeld: false, dashPressed: false });
    }
  } else {
    for (let i = 0; i < targetSeconds * STEPS_PER_SECOND; i += 1) {
      const events = world.step(STEP, autopilot(s, skill));
      if (s.over) break;
      void events;
    }
  }
  if (s.over) return { screen: s.won ? 'escaped' : 'caught' };
  return { screen: 'play' };
}

export { GROUND_Y, VIEW };
