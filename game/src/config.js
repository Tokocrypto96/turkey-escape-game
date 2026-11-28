// Gobble Dash — tuning constants. One place holds every number that shapes
// how the escape feels, so difficulty and fairness can be tuned without
// touching the rules in world.js or the drawing in render.js.
export const VIEW = { width: 960, height: 540 };
export const GROUND_Y = 452;
export const GRAVITY = 2600;
export const STEP = 1 / 120;

export const TURKEY = {
  width: 54,
  height: 46,
  runSpeed: 265,
  walkSpeed: 150,
  jumpSpeed: 880,
  dashSpeed: 560,
  dashTime: 0.22,
  dashCooldown: 1.6,
  hideTime: 0.35,
};

export const FARMER = {
  width: 58,
  height: 92,
  baseSpeed: 100,
  huntSpeed: 172,
  searchSpeed: 55,
  catchGap: 46,
  spotRange: 300,
};

export const WORLD = {
  goalDistance: 1300,
  startLives: 3,
  hurtInvincible: 1.6,
  hurtKnockback: 320,
  cornScore: 25,
  goldenScore: 120,
  metreScore: 2,
  escapeBonus: 500,
};

export const STAGES = [
  { name: 'FARMYARD', from: 0, to: 350, sky: ['#ffd9a0', '#ff9d5c'], ground: '#a9713f', grass: '#7fae4c' },
  { name: 'THE BARN', from: 350, to: 800, sky: ['#f7b267', '#e07a4f'], ground: '#8a5a33', grass: '#6f9a44' },
  { name: 'THE KITCHEN', from: 800, to: 1300, sky: ['#e8935a', '#b4502e'], ground: '#7c4a2d', grass: '#5d7f3a' },
];

// What each stage throws at the turkey. The farmyard is gentle (fences and
// corn); the barn swings more carving knives between the fences; the
// kitchen is all hot ovens and fast knives, with less hay to hide in —
// so each stage plays differently, not just faster.
export const STAGE_SPAWNS = [
  { fence: 0.38, oven: 0.12, knife: 0.22, pumpkin: 0.16, hay: 0.26, corn: 0.6, golden: 0.08, knifeSpeed: 0 },
  { fence: 0.36, oven: 0.18, knife: 0.38, pumpkin: 0.14, hay: 0.22, corn: 0.55, golden: 0.08, knifeSpeed: 0.35 },
  { fence: 0.26, oven: 0.3, knife: 0.4, pumpkin: 0.14, hay: 0.16, corn: 0.5, golden: 0.1, knifeSpeed: 0.7 },
];

export const SPAWN = {
  gapMin: 210,
  gapMax: 430,
};

// A corn streak: consecutive corn without taking a hit. Every 5th corn in
// the streak pays a bonus, so grabbing corn in a row is worth the risk.
export const COMBO = {
  every: 5,
  bonus: 25,
  window: 2.5,
};

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';
