// Gobble Dash — the rules. One world object owns the turkey, the farmer,
// every obstacle and pickup, the three stages and the win/lose conditions.
// render.js only draws what this file reports; main.js only feeds it input.
import { COMBO, FARMER, GRAVITY, GROUND_Y, SPAWN, STAGES, STAGE_SPAWNS, STEP, TURKEY, VIEW, WORLD } from './config.js';
import { makeRng } from './random.js';

export const EVENT_HURT = 'hurt';
export const EVENT_CORN = 'corn';
export const EVENT_GOLDEN = 'golden';
export const EVENT_SPOTTED = 'spotted';
export const EVENT_HIDDEN = 'hidden';
export const EVENT_CAUGHT = 'caught';
export const EVENT_ESCAPED = 'escaped';
export const EVENT_JUMP = 'jump';
export const EVENT_DASH = 'dash';
export const EVENT_STAGE = 'stage';
export const EVENT_NEARMISS = 'nearmiss';
export const EVENT_COMBO = 'combo';

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function makeWorld(seed) {
  const rng = makeRng(seed || 20261127);
  const state = freshState();

  function freshState() {
    return {
      screen: 'title',
      time: 0,
      distance: 0,
      score: 0,
      lives: WORLD.startLives,
      stageIndex: 0,
      best: 0,
      turkey: {
        x: 220, y: GROUND_Y - TURKEY.height, vy: 0, width: TURKEY.width, height: TURKEY.height,
        onGround: true, hidden: false, facing: 1, dashTime: 0, dashCooldown: 0,
        invincible: 0, runPhase: 0, hurtFlash: 0,
      },
      farmer: {
        x: -90, y: GROUND_Y - FARMER.height, width: FARMER.width, height: FARMER.height,
        mode: 'chase', searchTimer: 0, lastSeenX: 220, stride: 0, angry: 0,
      },
      obstacles: [],
      pickups: [],
      particles: [],
      texts: [],
      spawnCursor: 700,
      shake: 0,
      flash: 0,
      alert: '',
      alertTimer: 0,
      banner: '',
      bannerTimer: 0,
      events: [],
      over: false,
      won: false,
      stats: { corn: 0, jumps: 0, hides: 0, dashes: 0, nearMisses: 0, combos: 0 },
      jumpBuffer: 0,
      cornStreak: 0,
      cornTimer: 0,
    };
  }

  function stage() { return STAGES[state.stageIndex]; }

  function difficulty() {
    return Math.min(1, state.distance / WORLD.goalDistance);
  }

  function scrollSpeed() {
    return 235 + difficulty() * 105;
  }

  function addText(x, y, text, color) {
    state.texts.push({ x, y, text, color: color || '#fff', life: 1 });
  }

  function burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i += 1) {
      const a = rng.range(0, Math.PI * 2);
      const s = rng.range(speed * 0.4, speed);
      state.particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60,
        life: rng.range(0.4, 0.9), maxLife: 0.9, color, size: rng.range(3, 7), gravity: 500,
      });
    }
  }

  function spawnPattern() {
    const x = state.spawnCursor;
    const d = difficulty();
    const table = STAGE_SPAWNS[state.stageIndex] || STAGE_SPAWNS[0];
    const roll = rng.next();
    const gap = rng.range(SPAWN.gapMin, SPAWN.gapMax) * (1 - d * 0.25);
    state.spawnCursor = x + gap;
    if (roll < table.fence) {
      state.obstacles.push({ kind: 'fence', x, y: GROUND_Y - 64, width: 30, height: 64, passed: false });
    } else if (roll < table.fence + table.oven) {
      state.obstacles.push({ kind: 'oven', x, y: GROUND_Y - 88, width: 92, height: 88, passed: false, flame: rng.next() * 6 });
    }
    if (roll >= table.fence + table.oven && roll < table.fence + table.oven + table.knife) {
      state.obstacles.push({
        kind: 'knife', x, y: 0, width: 26, height: 120, passed: false,
        pivotY: 64, arm: 118, angle: rng.range(-0.5, 0.5),
        swingSpeed: rng.range(1.6, 2.4) + d + table.knifeSpeed,
        swingPhase: rng.range(0, Math.PI * 2),
      });
    }
    if (rng.chance(table.hay)) {
      state.obstacles.push({ kind: 'hay', x: x + rng.range(120, 220), y: GROUND_Y - 58, width: 74, height: 58, passed: false });
    }
    if (rng.chance(table.pumpkin)) {
      state.obstacles.push({ kind: 'pumpkin', x: x + rng.range(60, 160), y: GROUND_Y - 44, width: 46, height: 44, passed: false, roll: 0 });
    }
    if (rng.chance(table.corn)) {
      const cy = rng.chance(0.5) ? GROUND_Y - 150 : GROUND_Y - 90;
      for (let i = 0; i < 3; i += 1) {
        state.pickups.push({ kind: 'corn', x: x + 40 + i * 44, y: cy - Math.sin((i / 2) * Math.PI) * 26, width: 26, height: 30, taken: false, bob: rng.next() * 6 });
      }
    }
    if (rng.chance(table.golden)) {
      state.pickups.push({ kind: 'golden', x: x + rng.range(0, 200), y: GROUND_Y - 210, width: 30, height: 34, taken: false, bob: 0 });
    }
  }

  function hurtTurkey(source) {
    const t = state.turkey;
    if (t.invincible > 0 || state.over) return;
    state.lives -= 1;
    t.invincible = WORLD.hurtInvincible;
    t.hurtFlash = 0.5;
    state.cornStreak = 0;
    state.cornTimer = 0;
    t.x = Math.max(70, t.x - 46);
    state.farmer.x += 52;
    state.shake = 0.45;
    state.flash = 0.35;
    burst(t.x + 27, t.y + 20, '#f5d76e', 14, 260);
    burst(t.x + 27, t.y + 20, '#b5651d', 8, 200);
    state.events.push(EVENT_HURT);
    addText(t.x + 10, t.y - 18, 'OUCH!', '#ff5a4e');
    if (state.lives <= 0) {
      state.over = true;
      state.won = false;
      state.screen = 'caught';
      state.events.push(EVENT_CAUGHT);
    }
  }

  function step(dt, input) {
    state.time += dt;
    state.events.length = 0;
    const t = state.turkey;
    const f = state.farmer;

    // Timers decay.
    if (t.invincible > 0) t.invincible -= dt;
    if (t.hurtFlash > 0) t.hurtFlash -= dt;
    if (t.dashCooldown > 0) t.dashCooldown -= dt;
    if (state.shake > 0) state.shake -= dt;
    if (state.flash > 0) state.flash -= dt;
    if (state.alertTimer > 0) state.alertTimer -= dt;
    if (state.bannerTimer > 0) state.bannerTimer -= dt;
    if (f.angry > 0) f.angry -= dt;
    if (state.cornTimer > 0) {
      state.cornTimer -= dt;
      if (state.cornTimer <= 0) state.cornStreak = 0;
    }

    const speed = scrollSpeed();
    const running = !t.hidden;

    // --- Turkey movement -------------------------------------------------
    if (input.left) { t.x -= TURKEY.walkSpeed * dt; t.facing = -1; }
    if (input.right) { t.x += TURKEY.runSpeed * 0.8 * dt; t.facing = 1; }
    t.x = Math.max(56, Math.min(VIEW.width - 380, t.x));

    // Jump buffer: a jump pressed just before landing still fires when the
    // turkey touches down, so a well-timed tap is never eaten by the frame.
    if (input.jumpPressed) state.jumpBuffer = 0.12;
    else if (state.jumpBuffer > 0) state.jumpBuffer -= dt;
    if (state.jumpBuffer > 0 && t.onGround && !t.hidden) {
      state.jumpBuffer = 0;
      t.vy = -TURKEY.jumpSpeed;
      t.onGround = false;
      state.stats.jumps += 1;
      state.events.push(EVENT_JUMP);
      burst(t.x + 27, GROUND_Y, '#d8c49a', 6, 120);
    }
    if (input.dashPressed && t.dashCooldown <= 0 && !t.hidden) {
      t.dashTime = TURKEY.dashTime;
      t.dashCooldown = TURKEY.dashCooldown;
      state.stats.dashes += 1;
      state.events.push(EVENT_DASH);
      burst(t.x + 10, t.y + 24, '#fff', 8, 160);
    }
    if (t.dashTime > 0) {
      t.dashTime -= dt;
      t.x += TURKEY.dashSpeed * dt * t.facing;
      t.x = Math.max(56, Math.min(VIEW.width - 380, t.x));
    }

    t.vy += GRAVITY * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y - t.height) {
      if (!t.onGround && t.vy > 500) burst(t.x + 27, GROUND_Y, '#cbb27f', 5, 90);
      t.y = GROUND_Y - t.height;
      t.vy = 0;
      t.onGround = true;
    }
    t.runPhase += dt * (running ? 11 : 2);

    // --- Hiding in a hay bale -------------------------------------------
    const hay = state.obstacles.find((o) => o.kind === 'hay' && overlaps(
      { x: t.x - 8, y: t.y, width: t.width + 16, height: t.height }, o));
    if (input.hideHeld && hay && t.onGround) {
      if (!t.hidden) {
        t.hidden = true;
        state.stats.hides += 1;
        state.events.push(EVENT_HIDDEN);
        addText(t.x + 6, t.y - 16, 'HIDDEN!', '#b7e28a');
      }
    } else if (t.hidden && (!input.hideHeld || !hay)) {
      t.hidden = false;
    }

    // --- World scrolls; distance and score grow --------------------------
    const advance = (running ? speed : speed * 0.25) * dt;
    state.distance += advance / 14;
    state.score += advance * WORLD.metreScore * dt * 0.12;

    const nextStage = STAGES.findIndex((s) => state.distance >= s.from && state.distance < s.to);
    if (nextStage !== -1 && nextStage !== state.stageIndex) {
      state.stageIndex = nextStage;
      state.banner = STAGES[nextStage].name;
      state.bannerTimer = 2.4;
      // Second wind: reaching a new stage restores one heart, so a run
      // that survived this far is never ended by one old mistake.
      if (state.lives < WORLD.startLives) {
        state.lives += 1;
        addText(t.x + 6, t.y - 20, 'SECOND WIND! +1 ♥', '#ff8a9a');
      }
      state.events.push(EVENT_STAGE);
    }

    if (state.distance >= WORLD.goalDistance && !state.over) {
      state.over = true;
      state.won = true;
      state.screen = 'escaped';
      state.score += WORLD.escapeBonus;
      state.events.push(EVENT_ESCAPED);
    }

    // --- Spawn ahead, cull behind ---------------------------------------
    // The spawn cursor lives in world space: it drifts left with the scroll,
    // so new patterns keep arriving for the whole run.
    state.spawnCursor -= advance;
    while (state.spawnCursor < VIEW.width + 420) spawnPattern();
    const cull = (list) => {
      for (let i = list.length - 1; i >= 0; i -= 1) {
        list[i].x -= advance;
        if (list[i].x + list[i].width < -80) list.splice(i, 1);
      }
    };
    cull(state.obstacles);
    cull(state.pickups);

    // --- Farmer AI: chase, spot, search, corner --------------------------
    // The chase is a gap in pixels: holding right opens it, standing still
    // closes it, getting hurt costs a chunk of it. The farmer's screen
    // position is derived from the gap, so he can never outrun the turkey
    // while the turkey keeps running — only mistakes let him close in.
    const closeRate = f.mode === 'hunt'
      ? 168 + difficulty() * 30
      : 96 + difficulty() * 42;
    const turkeyPush = (input.right ? TURKEY.runSpeed * 0.8 : 0) + (t.dashTime > 0 ? TURKEY.dashSpeed : 0);
    if (f.mode === 'search') {
      f.searchTimer -= dt;
      // He creeps toward where he last saw the turkey, then gives up.
      const target = Math.max(110, f.lastSeenX - f.width - 40);
      f.x += Math.sign(target - f.x) * FARMER.searchSpeed * dt;
      if (f.searchTimer <= 0) {
        f.mode = 'chase';
        state.alert = 'HE LOST YOU!';
        state.alertTimer = 1.2;
      }
    } else {
      let gap = t.x - (f.x + f.width);
      gap += (turkeyPush - closeRate) * dt;
      // The farmer trips over fences and ovens too — a fair escape.
      const block = state.obstacles.find((o) => (o.kind === 'fence' || o.kind === 'oven')
        && f.x + f.width > o.x && f.x < o.x + o.width);
      if (block) gap += 70 * dt;
      gap = Math.max(0, Math.min(460, gap));
      f.x = Math.max(-90, t.x - f.width - gap);
    }
    const gap = t.x - (f.x + f.width);
    f.stride += dt * (closeRate / 26);
    const seen = !t.hidden && gap < FARMER.spotRange;
    if (f.mode !== 'search') {
      if (t.hidden) {
        f.mode = 'search';
        f.searchTimer = 2.2;
        f.lastSeenX = t.x;
      } else if (seen && f.mode !== 'hunt') {
        f.mode = 'hunt';
        f.angry = 1.2;
        state.alert = 'SPOTTED!';
        state.alertTimer = 1.1;
        state.events.push(EVENT_SPOTTED);
      } else if (!seen && f.mode === 'hunt') {
        f.mode = 'chase';
      }
    }
    if (gap <= FARMER.catchGap && !state.over) {
      state.over = true;
      state.won = false;
      state.screen = 'caught';
      state.events.push(EVENT_CAUGHT);
    }

    // --- Collisions ------------------------------------------------------
    for (const o of state.obstacles) {
      if (o.kind === 'knife') {
        o.swingPhase += dt * o.swingSpeed;
        o.angle = Math.sin(o.swingPhase) * 0.85;
        const tipX = o.x + Math.sin(o.angle) * o.arm;
        const tipY = o.pivotY + Math.cos(o.angle) * o.arm;
        const dx = (t.x + t.width / 2) - tipX;
        const dy = (t.y + t.height / 2) - tipY;
        if (!t.hidden && dx * dx + dy * dy < 34 * 34) {
          if (t.invincible <= 0) hurtTurkey(o);
        } else if (!t.hidden && dx * dx + dy * dy < 90 * 90 && !o.nearMissed) {
          o.nearMissed = true;
          state.stats.nearMisses += 1;
          state.score += 15;
          state.shake = Math.max(state.shake, 0.12);
          burst(tipX, tipY, '#ffd76e', 8, 180);
          state.events.push(EVENT_NEARMISS);
          addText(tipX - 20, tipY - 30, 'CLOSE! +15', '#ffd76e');
        }
        if (dx * dx + dy * dy > 130 * 130) o.nearMissed = false;
        continue;
      }
      if (o.kind === 'pumpkin') {
        o.roll += dt * 6;
        o.x -= 26 * dt; // rolls toward the turkey
      }
      if (o.kind === 'hay') continue;
      if (!t.hidden && overlaps(t, o)) {
        if (o.kind === 'fence' || o.kind === 'oven' || o.kind === 'pumpkin') {
          // Landing on top of a fence or oven is safe; hitting its side hurts.
          const turkeyFeet = t.y + t.height;
          const topClear = turkeyFeet - o.y < 26 && t.vy >= 0;
          if (topClear) {
            t.y = o.y - t.height;
            t.vy = 0;
            t.onGround = true;
          } else {
            hurtTurkey(o);
          }
        }
      }
      if (!o.passed && o.x + o.width < t.x) {
        o.passed = true;
        state.score += 10;
        state.farmer.x -= 8; // cleared cleanly — a little more breathing room
      }
    }

    for (const p of state.pickups) {
      if (!p.taken && !t.hidden && overlaps(t, p)) {
        p.taken = true;
        state.stats.corn += 1;
        // Corn streak: grab corn in a row without getting hurt and every
        // 5th one pays a combo bonus. A hit resets the streak.
        if (state.cornTimer > 0) state.cornStreak += 1;
        else state.cornStreak = 1;
        state.cornTimer = COMBO.window;
        if (state.cornStreak % COMBO.every === 0) {
          state.stats.combos += 1;
          state.score += COMBO.bonus;
          state.events.push(EVENT_COMBO);
          addText(p.x - 10, p.y - 30, `COMBO x${state.cornStreak}! +${COMBO.bonus}`, '#ffd76e');
          burst(p.x + 15, p.y + 17, '#ffd76e', 10, 200);
        }
        if (p.kind === 'golden') {
          state.score += WORLD.goldenScore;
          state.events.push(EVENT_GOLDEN);
          addText(p.x - 10, p.y - 14, `+${WORLD.goldenScore}`, '#ffd76e');
          burst(p.x + 15, p.y + 17, '#ffd76e', 12, 220);
        } else {
          state.score += WORLD.cornScore;
          state.events.push(EVENT_CORN);
          addText(p.x - 6, p.y - 12, `+${WORLD.cornScore}`, '#ffe9a8');
          burst(p.x + 13, p.y + 15, '#ffcf4d', 6, 140);
        }
      }
    }

    // --- Particles and floating text -------------------------------------
    for (let i = state.particles.length - 1; i >= 0; i -= 1) {
      const p = state.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.texts.length - 1; i >= 0; i -= 1) {
      const tx = state.texts[i];
      tx.life -= dt * 0.8;
      tx.y -= 34 * dt;
      if (tx.life <= 0) state.texts.splice(i, 1);
    }

    return state.events;
  }

  function reset() {
    const keep = state.best;
    Object.assign(state, freshState());
    state.best = keep;
    state.screen = 'title';
  }

  function startRun() {
    Object.assign(state, freshState());
    state.best = Math.max(state.best, 0);
    state.screen = 'play';
  }

  return {
    state,
    step,
    reset,
    startRun,
    stage,
    difficulty,
    get best() { return state.best; },
    set best(v) { state.best = v; },
  };
}
