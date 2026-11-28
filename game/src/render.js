// Gobble Dash — every pixel is drawn here with plain canvas shapes: the
// autumn sky, the farmyard, the barn and the kitchen, the turkey, the farmer,
// the oven and the carving knife. No image files, no borrowed art.
import { FARMER, GROUND_Y, TURKEY, VIEW } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCloud(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ellipse(ctx, x, y, 26 * s, 15 * s);
  ellipse(ctx, x + 22 * s, y + 4 * s, 20 * s, 12 * s);
  ellipse(ctx, x - 22 * s, y + 5 * s, 18 * s, 11 * s);
}

function drawTurkey(ctx, t, time) {
  ctx.save();
  if (t.invincible > 0 && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.35;
  const bob = t.onGround ? Math.sin(t.runPhase) * 3 : 0;
  const x = t.x;
  const y = t.y + bob;
  // Tail feathers, fanned.
  const featherColors = ['#c96a2e', '#e08a3c', '#a34d1f', '#e8b34b', '#8f3d1a'];
  for (let i = 0; i < 5; i += 1) {
    const a = -0.9 + i * 0.45;
    ctx.save();
    ctx.translate(x + 14, y + 22);
    ctx.rotate(a);
    ctx.fillStyle = featherColors[i];
    ellipse(ctx, 0, -20, 7, 20);
    ctx.fillStyle = '#f5d76e';
    ellipse(ctx, 0, -32, 3.5, 7);
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#8a5a2b';
  ellipse(ctx, x + 27, y + 28, 22, 17);
  ctx.fillStyle = '#a9713f';
  ellipse(ctx, x + 27, y + 30, 18, 13);
  // Wing, flapping while running.
  const flap = t.onGround ? Math.sin(t.runPhase) * 6 : -10;
  ctx.fillStyle = '#6e4520';
  ctx.beginPath();
  ctx.ellipse(x + 24, y + 26 + flap * 0.3, 13, 8, -0.4 + flap * 0.02, 0, Math.PI * 2);
  ctx.fill();
  // Neck and head.
  ctx.fillStyle = '#a9713f';
  ctx.fillRect(x + 40, y + 2, 9, 16);
  ctx.fillStyle = '#e8b34b';
  ellipse(ctx, x + 45, y + 4, 9, 8);
  // Wattle and beak.
  ctx.fillStyle = '#d64533';
  ellipse(ctx, x + 50, y + 10, 3, 5);
  ctx.fillStyle = '#f5a623';
  ctx.beginPath();
  ctx.moveTo(x + 52, y + 3);
  ctx.lineTo(x + 60, y + 6);
  ctx.lineTo(x + 52, y + 9);
  ctx.closePath();
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1c1410';
  ellipse(ctx, x + 47, y + 2, 2, 2.4);
  // Legs: scrambling on the ground, tucked up while airborne.
  ctx.strokeStyle = '#f5a623';
  ctx.lineWidth = 3;
  if (t.onGround) {
    const legSwing = Math.sin(t.runPhase) * 7;
    ctx.beginPath();
    ctx.moveTo(x + 20, y + 42);
    ctx.lineTo(x + 20 + legSwing, GROUND_Y + 2);
    ctx.moveTo(x + 32, y + 42);
    ctx.lineTo(x + 32 - legSwing, GROUND_Y + 2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(x + 20, y + 42);
    ctx.lineTo(x + 24, y + 50);
    ctx.moveTo(x + 32, y + 42);
    ctx.lineTo(x + 28, y + 50);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFarmer(ctx, f, mode, time) {
  const x = f.x;
  const y = f.y;
  const stride = Math.sin(f.stride) * 6;
  // Legs in overalls.
  ctx.strokeStyle = '#3a5a8c';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 22, y + 58);
  ctx.lineTo(x + 22 + stride, GROUND_Y + 2);
  ctx.moveTo(x + 36, y + 58);
  ctx.lineTo(x + 36 - stride, GROUND_Y + 2);
  ctx.stroke();
  // Body: checked shirt and overalls.
  ctx.fillStyle = '#c0392b';
  roundRect(ctx, x + 10, y + 26, 38, 36, 8);
  ctx.fill();
  ctx.fillStyle = '#3a5a8c';
  ctx.fillRect(x + 16, y + 44, 26, 18);
  ctx.fillStyle = '#f5d76e';
  ctx.fillRect(x + 26, y + 44, 4, 6);
  ctx.fillRect(x + 32, y + 44, 4, 6);
  // Arms reaching forward.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + 44, y + 34);
  ctx.lineTo(x + 58, y + 40 + Math.sin(time * 8) * 2);
  ctx.moveTo(x + 44, y + 44);
  ctx.lineTo(x + 56, y + 52);
  ctx.stroke();
  // Head.
  ctx.fillStyle = '#f0c08a';
  ellipse(ctx, x + 29, y + 14, 13, 12);
  // Angry brows when hunting, confused look when searching.
  ctx.fillStyle = '#1c1410';
  if (mode === 'hunt') {
    ctx.fillRect(x + 34, y + 6, 8, 2);
    ctx.fillRect(x + 22, y + 8, 8, 2);
    ellipse(ctx, x + 38, y + 12, 2, 2);
    ellipse(ctx, x + 24, y + 13, 2, 2);
  } else if (mode === 'search') {
    ellipse(ctx, x + 38, y + 12, 2, 2);
    ellipse(ctx, x + 24, y + 12, 2, 2);
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(x + 34, y + 2, 6, 3);
  } else {
    ellipse(ctx, x + 38, y + 12, 2, 2);
    ellipse(ctx, x + 24, y + 12, 2, 2);
  }
  // Moustache.
  ctx.fillStyle = '#7a4a21';
  ellipse(ctx, x + 30, y + 22, 8, 3);
  // Straw hat.
  ctx.fillStyle = '#e8c85a';
  ellipse(ctx, x + 29, y + 4, 20, 5);
  ctx.beginPath();
  ctx.ellipse(x + 29, y - 2, 12, 7, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x + 17, y + 1, 24, 3);
  // Search mark.
  if (mode === 'search') {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText('?', x + 52, y - 6);
  }
  if (mode === 'hunt') {
    ctx.fillStyle = '#ff5a4e';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('!', x + 54, y - 4);
  }
}

function drawFence(ctx, o) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(o.x, o.y + 8, o.width, o.height - 8);
  ctx.fillStyle = '#a9713f';
  ctx.fillRect(o.x - 6, o.y + 12, o.width + 12, 8);
  ctx.fillRect(o.x - 6, o.y + 34, o.width + 12, 8);
  ctx.fillStyle = '#e8b34b';
  ctx.beginPath();
  ctx.moveTo(o.x - 2, o.y);
  ctx.lineTo(o.x + o.width / 2, o.y - 10);
  ctx.lineTo(o.x + o.width + 2, o.y);
  ctx.closePath();
  ctx.fill();
}

function drawOven(ctx, o, time) {
  // Big black oven with a glowing door and a chimney.
  ctx.fillStyle = '#2b2b30';
  roundRect(ctx, o.x, o.y, o.width, o.height, 8);
  ctx.fill();
  ctx.fillStyle = '#1c1c20';
  ctx.fillRect(o.x + o.width - 18, o.y - 22, 14, 24);
  ctx.fillStyle = '#3d3d44';
  roundRect(ctx, o.x + 10, o.y + 12, o.width - 20, 44, 6);
  ctx.fill();
  const glow = 0.55 + Math.sin(time * 6 + o.flame) * 0.35;
  ctx.fillStyle = `rgba(255, ${Math.floor(120 + glow * 80)}, 30, ${0.55 + glow * 0.4})`;
  roundRect(ctx, o.x + 16, o.y + 18, o.width - 32, 32, 4);
  ctx.fill();
  ctx.fillStyle = '#f5d76e';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('HOT!', o.x + o.width / 2 - 12, o.y + 72);
  // Flame licks from the chimney.
  ctx.fillStyle = `rgba(255, 140, 40, ${0.5 + glow * 0.4})`;
  ellipse(ctx, o.x + o.width - 11, o.y - 26 - Math.sin(time * 9 + o.flame) * 3, 6, 8 + glow * 5);
}

function drawKnife(ctx, o, time) {
  const tipX = o.x + Math.sin(o.angle) * o.arm;
  const tipY = o.pivotY + Math.cos(o.angle) * o.arm;
  // Rope from the ceiling beam.
  ctx.strokeStyle = '#6e4520';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(o.x, 0);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();
  // Beam.
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(o.x - 30, 0, 60, 10);
  // The carving knife: silver blade, dark handle.
  ctx.save();
  ctx.translate(tipX, tipY);
  ctx.rotate(o.angle + Math.PI / 2);
  ctx.fillStyle = '#3a2a1a';
  roundRect(ctx, -6, -52, 12, 26, 4);
  ctx.fill();
  ctx.fillStyle = '#dfe6ea';
  ctx.beginPath();
  ctx.moveTo(-6, -26);
  ctx.lineTo(6, -26);
  ctx.lineTo(0, 34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b8c4cc';
  ctx.beginPath();
  ctx.moveTo(-6, -26);
  ctx.lineTo(0, 34);
  ctx.lineTo(0, -26);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Glint.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ellipse(ctx, tipX + 3, tipY + 6, 2, 5);
}

function drawPumpkin(ctx, o) {
  ctx.fillStyle = '#d35400';
  ellipse(ctx, o.x + 23, o.y + 24, 23, 20);
  ctx.fillStyle = '#e67e22';
  ellipse(ctx, o.x + 23, o.y + 24, 15, 18);
  ctx.fillStyle = '#d35400';
  ellipse(ctx, o.x + 23, o.y + 24, 7, 18);
  ctx.fillStyle = '#2e7d32';
  ctx.fillRect(o.x + 20, o.y - 4, 6, 8);
  // Grinning face.
  ctx.fillStyle = '#2b1a08';
  ellipse(ctx, o.x + 15, o.y + 18, 3, 4);
  ellipse(ctx, o.x + 31, o.y + 18, 3, 4);
  ctx.beginPath();
  ctx.moveTo(o.x + 12, o.y + 30);
  ctx.lineTo(o.x + 34, o.y + 30);
  ctx.lineTo(o.x + 28, o.y + 36);
  ctx.lineTo(o.x + 18, o.y + 36);
  ctx.closePath();
  ctx.fill();
}

function drawHay(ctx, o) {
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, o.x + 37, o.y + 34, 37, 24);
  ctx.fillStyle = '#e8b34b';
  ellipse(ctx, o.x + 37, o.y + 28, 32, 20);
  ctx.strokeStyle = '#b5852f';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(o.x + 8 + i * 14, o.y + 18);
    ctx.quadraticCurveTo(o.x + 12 + i * 14, o.y + 34, o.x + 8 + i * 14, o.y + 50);
    ctx.stroke();
  }
}

function drawCorn(ctx, p, time) {
  const bobY = Math.sin(time * 3 + p.bob) * 3;
  const x = p.x + 13;
  const y = p.y + 15 + bobY;
  if (p.kind === 'golden') {
    ctx.fillStyle = 'rgba(255, 215, 110, 0.35)';
    ellipse(ctx, x, y, 20, 20);
  }
  ctx.fillStyle = p.kind === 'golden' ? '#ffd76e' : '#ffcf4d';
  ellipse(ctx, x, y, 8, 12);
  ctx.fillStyle = p.kind === 'golden' ? '#e8b34b' : '#e8a83c';
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 8);
  ctx.lineTo(x - 8, y + 8);
  ctx.lineTo(x, y + 12);
  ctx.lineTo(x, y - 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7fae4c';
  ctx.beginPath();
  ctx.moveTo(x - 4, y + 10);
  ctx.lineTo(x - 10, y + 20);
  ctx.lineTo(x + 2, y + 16);
  ctx.closePath();
  ctx.fill();
}

function drawBackground(ctx, stage, time, distance) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, stage.sky[0]);
  grad.addColorStop(0.62, stage.sky[1]);
  grad.addColorStop(1, '#8a5a33');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Sun.
  ctx.fillStyle = '#fff3c4';
  ellipse(ctx, 820, 78, 34, 34);
  ctx.fillStyle = 'rgba(255, 243, 196, 0.4)';
  ellipse(ctx, 820, 78, 52, 52);
  // Clouds drift with the run.
  const drift = (distance * 2) % 1100;
  drawCloud(ctx, 180 - drift * 0.4, 70, 1, 'rgba(255,250,240,0.9)');
  drawCloud(ctx, 620 - drift * 0.4, 110, 0.8, 'rgba(255,250,240,0.75)');
  drawCloud(ctx, 1050 - drift * 0.4, 56, 1.1, 'rgba(255,250,240,0.85)');
  // Autumn leaves tumble past — a little motion even on a quiet stretch.
  const leafColors = ['#d35400', '#e08a3c', '#c96a2e', '#e8b34b'];
  for (let i = 0; i < 8; i += 1) {
    const lx = ((i * 173 + distance * 2.2 + time * 14) % 1080) - 60;
    const ly = ((i * 97 + time * 30) % 430) + 10;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(Math.sin(time * 2 + i * 1.7) * 0.9);
    ctx.fillStyle = leafColors[i % leafColors.length];
    ellipse(ctx, 0, 0, 6, 3);
    ctx.restore();
  }
  // Distant hills.
  ctx.fillStyle = '#b07a3e';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 40);
  ctx.quadraticCurveTo(240, GROUND_Y - 120, 480, GROUND_Y - 46);
  ctx.quadraticCurveTo(720, GROUND_Y - 110, 960, GROUND_Y - 40);
  ctx.lineTo(960, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  // Farmhouse / barn silhouette by stage.
  if (stage.name === 'THE BARN') {
    ctx.fillStyle = '#8e2f23';
    ctx.fillRect(690, GROUND_Y - 150, 170, 150);
    ctx.fillStyle = '#6e2318';
    ctx.beginPath();
    ctx.moveTo(680, GROUND_Y - 150);
    ctx.lineTo(775, GROUND_Y - 205);
    ctx.lineTo(870, GROUND_Y - 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(742, GROUND_Y - 96, 66, 96);
    ctx.strokeStyle = '#f5e6c8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(742, GROUND_Y - 96);
    ctx.lineTo(808, GROUND_Y);
    ctx.moveTo(808, GROUND_Y - 96);
    ctx.lineTo(742, GROUND_Y);
    ctx.stroke();
  } else if (stage.name === 'THE KITCHEN') {
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(40, GROUND_Y - 170, 220, 170);
    ctx.fillStyle = '#3d2712';
    ctx.fillRect(60, GROUND_Y - 120, 60, 120);
    ctx.fillStyle = '#ffcf4d';
    ctx.fillRect(150, GROUND_Y - 140, 44, 40);
    ctx.fillRect(210, GROUND_Y - 140, 30, 40);
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(120, GROUND_Y - 190, 16, 24);
  } else {
    // Farmyard: oak tree and fence line.
    ctx.fillStyle = '#6e4520';
    ctx.fillRect(96, GROUND_Y - 110, 16, 110);
    ctx.fillStyle = '#c96a2e';
    ellipse(ctx, 104, GROUND_Y - 128, 46, 34);
    ellipse(ctx, 70, GROUND_Y - 104, 28, 22);
    ellipse(ctx, 138, GROUND_Y - 104, 28, 22);
    ctx.fillStyle = '#e08a3c';
    ellipse(ctx, 104, GROUND_Y - 140, 26, 18);
  }
  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, VIEW.width, 10);
  // Ground texture: stones and leaves scrolling past.
  const off = (distance * 14) % 90;
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let x = -off; x < VIEW.width; x += 90) {
    ellipse(ctx, x + 20, GROUND_Y + 34, 8, 3);
    ellipse(ctx, x + 60, GROUND_Y + 62, 6, 3);
  }
  ctx.fillStyle = '#d35400';
  for (let x = -off; x < VIEW.width; x += 130) {
    ellipse(ctx, x + 44, GROUND_Y + 20, 5, 2.5);
  }
}

function drawHud(ctx, s, muted) {
  // Top bar.
  ctx.fillStyle = 'rgba(28, 18, 8, 0.55)';
  roundRect(ctx, 12, 10, VIEW.width - 24, 58, 12);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${Math.floor(s.score)}`, 26, 36);
  if (s.streak >= 3) {
    ctx.fillStyle = '#ffd76e';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(`CORN STREAK x${s.streak}`, 200, 36);
  }
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#ffd76e';
  ctx.fillText(`DISTANCE ${Math.floor(s.distance)} m / 1300 m`, 26, 58);
  // Lives as hearts — kept clear of the corn-streak label beside the score.
  for (let i = 0; i < 3; i += 1) {
    const hx = 440 + i * 30;
    ctx.fillStyle = i < s.lives ? '#ff5a4e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, 30);
    ctx.bezierCurveTo(hx - 9, 20, hx - 16, 28, hx, 40);
    ctx.bezierCurveTo(hx + 16, 28, hx + 9, 20, hx, 30);
    ctx.fill();
  }
  // Stage + danger meter.
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(s.stageName || '', VIEW.width - 26, 34);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#ffd76e';
  ctx.fillText(muted ? 'SOUND OFF (M)' : 'DASH: SHIFT', VIEW.width - 26, 56);
  ctx.textAlign = 'left';
  // Danger bar: how close the farmer is.
  const gap = Math.max(0, Math.min(1, (s.turkey.x - (s.farmer.x + s.farmer.width)) / 420));
  const barW = 190;
  const bx = VIEW.width / 2 - barW / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  roundRect(ctx, bx - 2, 74, barW + 4, 16, 8);
  ctx.fill();
  const danger = 1 - gap;
  ctx.fillStyle = danger > 0.66 ? '#ff5a4e' : danger > 0.33 ? '#f5a623' : '#7fae4c';
  roundRect(ctx, bx, 76, barW * danger, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(s.farmer.mode === 'search' ? 'FARMER IS SEARCHING…' : danger > 0.66 ? 'HE IS RIGHT BEHIND YOU!' : 'FARMER DISTANCE', VIEW.width / 2, 86);
  ctx.textAlign = 'left';
  // Dash cooldown pip.
  if (s.turkey.dashCooldown > 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.font = '12px Georgia, serif';
    ctx.fillText('dash recharging…', 26, 92);
  }
}

function drawBanner(ctx, text, timer) {
  if (!text || timer <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, timer);
  ctx.fillStyle = 'rgba(28, 18, 8, 0.6)';
  ctx.fillRect(0, 200, VIEW.width, 64);
  ctx.fillStyle = '#ffd76e';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, VIEW.width / 2, 246);
  ctx.restore();
  ctx.textAlign = 'left';
}

function drawAlert(ctx, text, timer) {
  if (!text || timer <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, timer * 1.4);
  ctx.fillStyle = '#ff5a4e';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, VIEW.width / 2, 150);
  ctx.restore();
  ctx.textAlign = 'left';
}

function button(ctx, x, y, w, h, label, hover) {
  ctx.fillStyle = hover ? '#ffb347' : '#f5a623';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#3d2712';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 8);
  ctx.textAlign = 'left';
}

export function drawTitle(ctx, best, mouse) {
  ctx.fillStyle = '#2b1a08';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, '#ffcf8a');
  grad.addColorStop(0.6, '#e07a4f');
  grad.addColorStop(1, '#7a3b1e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawCloud(ctx, 180, 70, 1, 'rgba(255,250,240,0.9)');
  drawCloud(ctx, 700, 110, 0.8, 'rgba(255,250,240,0.75)');
  ctx.fillStyle = '#fff3c4';
  ellipse(ctx, 830, 80, 30, 30);
  // Big turkey mascot.
  const tx = 150;
  const ty = 300;
  const featherColors = ['#c96a2e', '#e08a3c', '#a34d1f', '#e8b34b', '#8f3d1a'];
  for (let i = 0; i < 7; i += 1) {
    const a = -1.2 + i * 0.4;
    ctx.save();
    ctx.translate(tx + 60, ty + 40);
    ctx.rotate(a);
    ctx.fillStyle = featherColors[i % 5];
    ellipse(ctx, 0, -46, 15, 44);
    ctx.restore();
  }
  ctx.fillStyle = '#8a5a2b';
  ellipse(ctx, tx + 60, ty + 60, 52, 42);
  ctx.fillStyle = '#a9713f';
  ellipse(ctx, tx + 60, ty + 66, 42, 32);
  ctx.fillStyle = '#e8b34b';
  ellipse(ctx, tx + 108, ty + 8, 20, 18);
  ctx.fillStyle = '#d64533';
  ellipse(ctx, tx + 120, ty + 22, 7, 11);
  ctx.fillStyle = '#f5a623';
  ctx.beginPath();
  ctx.moveTo(tx + 124, ty + 6);
  ctx.lineTo(tx + 146, ty + 12);
  ctx.lineTo(tx + 124, ty + 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ellipse(ctx, tx + 112, ty + 4, 4, 5);
  ctx.fillStyle = '#e8c85a';
  ellipse(ctx, tx + 108, ty - 6, 26, 6);
  // Title text.
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 62px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GOBBLE DASH', VIEW.width / 2 + 60, 130);
  ctx.fillStyle = '#ffd76e';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('The Great Turkey Escape', VIEW.width / 2 + 60, 168);
  ctx.fillStyle = '#fff';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Thanksgiving is coming. The farmer wants dinner.', VIEW.width / 2 + 60, 210);
  ctx.fillText('Run the farmyard, the barn and the kitchen — and get away!', VIEW.width / 2 + 60, 236);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('← → move    SPACE jump    SHIFT dash    ↓ hide in hay', VIEW.width / 2 + 60, 300);
  ctx.fillText('Grab corn for points. Dodge fences, ovens and carving knives.', VIEW.width / 2 + 60, 324);
  ctx.fillText('If the farmer catches you, you are dinner. Reach 1300 m to escape!', VIEW.width / 2 + 60, 348);
  if (best > 0) {
    ctx.fillStyle = '#ffd76e';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText(`BEST SCORE: ${Math.floor(best)}`, VIEW.width / 2 + 60, 382);
  }
  const hover = mouse.x > 380 && mouse.x < 660 && mouse.y > 410 && mouse.y < 462;
  button(ctx, 380, 410, 280, 52, '▶  START THE ESCAPE', hover);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('or press ENTER — click the turkey to hear him gobble', VIEW.width / 2 + 60, 492);
  ctx.textAlign = 'left';
  return { start: { x: 380, y: 410, w: 280, h: 52 } };
}

export function drawEnd(ctx, s, mouse) {
  const won = s.won;
  ctx.fillStyle = won ? 'rgba(20, 60, 20, 0.82)' : 'rgba(40, 10, 8, 0.82)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#b7e28a' : '#ff8a7a';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText(won ? 'YOU ESCAPED!' : 'CAUGHT!', VIEW.width / 2, 150);
  ctx.fillStyle = '#fff3c4';
  ctx.font = '22px Georgia, serif';
  ctx.fillText(
    won ? 'The turkey sprinted past the kitchen door and vanished into the autumn woods.'
      : 'The farmer grabbed you by the drumstick. Tonight, you are Thanksgiving dinner.',
    VIEW.width / 2, 196,
  );
  ctx.fillStyle = '#ffd76e';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(`SCORE ${Math.floor(s.score)}    •    DISTANCE ${Math.floor(s.distance)} m`, VIEW.width / 2, 250);
  ctx.fillStyle = '#fff';
  ctx.font = '18px Georgia, serif';
  ctx.fillText(
    `Corn ${s.stats.corn}   •   Jumps ${s.stats.jumps}   •   Hides ${s.stats.hides}   •   Dashes ${s.stats.dashes}   •   Near misses ${s.stats.nearMisses}   •   Combos ${s.stats.combos}`,
    VIEW.width / 2, 286,
  );
  if (s.score >= s.best && Math.floor(s.score) > 0 && Math.floor(s.score) >= Math.floor(s.best)) {
    ctx.fillStyle = '#ffd76e';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('★ NEW BEST SCORE! ★', VIEW.width / 2, 322);
  }
  const hover = mouse.x > 380 && mouse.x < 660 && mouse.y > 380 && mouse.y < 432;
  button(ctx, 380, 380, 280, 52, '↻  RUN AGAIN  (R)', hover);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Tip: hide in a hay bale when the farmer is close — he searches, then gives up.', VIEW.width / 2, 470);
  ctx.textAlign = 'left';
  return { restart: { x: 380, y: 380, w: 280, h: 52 } };
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(20, 12, 6, 0.7)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 48px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', VIEW.width / 2, 240);
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Press P to keep running — the farmer waits for no turkey.', VIEW.width / 2, 290);
  ctx.textAlign = 'left';
}

export function drawWorld(ctx, world, time, muted) {
  const s = world.state;
  const stage = world.stage();
  ctx.save();
  if (s.shake > 0) {
    const mag = s.shake * 14;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  drawBackground(ctx, stage, time, s.distance);
  // Pickups under obstacles.
  for (const p of s.pickups) if (!p.taken) drawCorn(ctx, p, time);
  // Hay bales first so the turkey can slip behind them.
  for (const o of s.obstacles) if (o.kind === 'hay') drawHay(ctx, o);
  if (!s.turkey.hidden) drawTurkey(ctx, s.turkey, time);
  else {
    // Only the turkey's hat and tail peek out of the hay.
    const hay = s.obstacles.find((o) => o.kind === 'hay' && o.x < s.turkey.x + 40 && o.x + o.width > s.turkey.x);
    if (hay) {
      ctx.fillStyle = '#e8c85a';
      ellipse(ctx, s.turkey.x + 30, hay.y + 4, 14, 4);
      ctx.fillStyle = '#c96a2e';
      ellipse(ctx, s.turkey.x + 18, hay.y + 2, 6, 10);
    }
  }
  // Dash speed lines: three white streaks trailing the turkey mid-dash.
  if (s.turkey.dashTime > 0) {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i += 1) {
      const ly = s.turkey.y + 10 + i * 14;
      ctx.beginPath();
      ctx.moveTo(s.turkey.x - 8, ly);
      ctx.lineTo(s.turkey.x - 44 - i * 10, ly);
      ctx.stroke();
    }
  }
  for (const o of s.obstacles) {
    if (o.kind === 'fence') drawFence(ctx, o);
    else if (o.kind === 'oven') drawOven(ctx, o, time);
    else if (o.kind === 'knife') drawKnife(ctx, o, time);
    else if (o.kind === 'pumpkin') drawPumpkin(ctx, o);
  }
  drawFarmer(ctx, s.farmer, s.farmer.mode, time);
  // Particles and floating score text.
  for (const p of s.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ellipse(ctx, p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;
  for (const tx of s.texts) {
    ctx.globalAlpha = Math.max(0, tx.life);
    ctx.fillStyle = tx.color;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(tx.text, tx.x, tx.y);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // Red hurt flash.
  if (s.flash > 0) {
    ctx.fillStyle = `rgba(255, 40, 20, ${s.flash * 0.5})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  drawHud(ctx, {
    score: s.score,
    distance: s.distance,
    lives: s.lives,
    streak: s.cornStreak,
    stageName: stage.name,
    turkey: s.turkey,
    farmer: s.farmer,
  }, muted);
  drawBanner(ctx, s.banner, s.bannerTimer);
  drawAlert(ctx, s.alert, s.alertTimer);
  // Hide hint when standing by hay.
  if (!s.turkey.hidden) {
    const nearHay = s.obstacles.some((o) => o.kind === 'hay' && Math.abs(o.x - s.turkey.x) < 90);
    if (nearHay) {
      ctx.fillStyle = 'rgba(20, 12, 6, 0.6)';
      roundRect(ctx, s.turkey.x - 30, s.turkey.y - 44, 150, 26, 8);
      ctx.fill();
      ctx.fillStyle = '#b7e28a';
      ctx.font = 'bold 14px Georgia, serif';
      ctx.fillText('Hold ↓ to HIDE!', s.turkey.x - 22, s.turkey.y - 26);
    }
  }
}

export { VIEW, GROUND_Y, TURKEY, FARMER };
