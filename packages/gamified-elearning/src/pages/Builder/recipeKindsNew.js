// ── Three kinds of game: fight, goal, dig ──
//
// Part of the instant game (recipeGame.js), kept in a file of its own. It is
// game code as text: recipeGame.js drops it into the page it writes. It lives
// here because a school web filter stops any one script over 68 KB, the build
// refuses a small-files script over 59 KB, and scripts are cut at file
// boundaries: one file holding twelve kinds of game was too big to cut.
// No backticks, no dollar-brace and no backslashes in here, so the text is
// exactly the code.

export const KINDS_NEW = `// ── Fight: one big enemy with a health bar. Hit it, dodge what it throws ──
function newBigFoe() {
  const hp = 4 + Math.min(5, Math.floor(score / 5)) + (level - 1);
  foe = { x: width / 2, y: 170, hp: hp, max: hp, dir: Math.random() < 0.5 ? -1 : 1, clock: 130, hurt: 0, grow: 0, boss: false };
}
function throwIt() {
  if (!playing || gameKind !== 'fight' || shots.length > 3) return;
  shots.push({ x: playerX, y: height - 140 }); squash = 1.25; blip(true);
}
function stepFight() {
  if (!foe) newBigFoe();
  playerY = height - 100;
  const sp = currentSpeed();
  if (playing) {
    if (keys.ArrowLeft || keys.a) playerX -= 7 + speed;
    if (keys.ArrowRight || keys.d) playerX += 7 + speed;
    if (pointerX !== null) playerX += (pointerX - playerX) * 0.2;
    playerX = Math.max(40, Math.min(width - 40, playerX));
    if (held && ticks % 14 === 0) throwIt();   // a finger that stays down keeps throwing
    foe.grow = Math.min(1, foe.grow + 0.05);
    foe.x += foe.dir * (1.3 + sp * 0.8);
    if (foe.x < 80) { foe.x = 80; foe.dir = 1; }
    if (foe.x > width - 80) { foe.x = width - 80; foe.dir = -1; }
    foe.clock -= 1;
    if (foe.clock <= 0) {
      // Slow enough to see coming, and not always straight at you: a child
      // who stands still for a moment is not out in four seconds.
      foe.clock = Math.max(50, 150 - sp * 14);
      const n = Math.max(twist === 'waves' ? 2 : 1, Math.min(3, waveSize | 0));
      for (let k = 0; k < n; k += 1) {
        const dx = playerX + (Math.random() - 0.5) * 220 + (k - (n - 1) / 2) * 110 - foe.x, dy = playerY - foe.y, far = Math.sqrt(dx * dx + dy * dy) || 1, v = 2.3 + sp * 0.8;
        foeShots.push({ x: foe.x, y: foe.y + 40, vx: dx / far * v, vy: dy / far * v });
      }
    }
  }
  const enemyImg = spriteFor(enemyLook, 'rock'), mine = spriteFor(treasure, 'star');
  if (foe.hurt > 0) foe.hurt -= 1;
  const big = (foe.boss ? 170 : 136) * (0.5 + 0.5 * foe.grow);
  drawSprite(enemyImg, foe.x + (foe.hurt > 0 ? (Math.random() - 0.5) * 10 : 0), foe.y + Math.sin(ticks / 18) * 8, big, Math.sin(ticks / 22) * 0.08);
  const bw = Math.min(240, width * 0.56), bx = width / 2 - bw / 2;
  pen.fillStyle = 'rgba(53,34,14,.45)'; pen.beginPath(); pen.roundRect(bx, 76, bw, 18, 9); pen.fill();
  pen.fillStyle = CORAL; pen.beginPath(); pen.roundRect(bx, 76, Math.max(12, bw * foe.hp / foe.max), 18, 9); pen.fill();
  pen.strokeStyle = '#fff'; pen.lineWidth = 2; pen.beginPath(); pen.roundRect(bx, 76, bw, 18, 9); pen.stroke();
  for (const f of foeShots) {
    if (playing) { f.x += f.vx; f.y += f.vy; }
    pen.fillStyle = 'rgba(255,122,0,.35)'; pen.beginPath(); pen.arc(f.x, f.y, 20, 0, 7); pen.fill();
    pen.fillStyle = '#FF7A00'; pen.beginPath(); pen.arc(f.x, f.y, 12, 0, 7); pen.fill();
    pen.fillStyle = SUN; pen.beginPath(); pen.arc(f.x - 3, f.y - 3, 5, 0, 7); pen.fill();
    if (playing && !f.gone && Math.abs(f.x - playerX) < 34 && Math.abs(f.y - playerY) < 38) { f.gone = true; hit({ bad: true, x: playerX, y: playerY }); }
  }
  foeShots = foeShots.filter(function(f) { return !f.gone && f.y < height + 30 && f.x > -30 && f.x < width + 30; });
  for (const shot of shots) {
    if (playing) shot.y -= 13;
    drawSprite(mine, shot.x, shot.y, 40, ticks / 6);
    if (playing && !shot.gone && Math.abs(shot.x - foe.x) < big * 0.46 && Math.abs(shot.y - foe.y) < big * 0.44) {
      shot.gone = true; foe.hp -= 1; foe.hurt = 8; shake = 5; blip(true);
      sparks(shot.x, shot.y, [SUN, '#FF7A00', '#fff'], 10, false);
      pops.push({ x: shot.x, y: shot.y, l: 1 });
      scorePoints(); updateHud();
      if (playing && foe.hp <= 0) {
        sparks(foe.x, foe.y, [SUN, CORAL, MINT, '#fff'], 40, false); shake = 14;
        pops.push({ x: width / 2, y: height / 2, l: 1.4, text: 'Beaten!' });
        foeShots = []; newBigFoe();
      }
    }
  }
  shots = shots.filter(function(s2) { return s2.y > -30 && !s2.gone; });
  squash += (1 - squash) * 0.18;
  if (!(safe > 0 && Math.floor(ticks / 4) % 2)) drawPlayer(playerX, playerY);
}

// ── Goal: kick the ball past the keeper ──
function goalBox() { const w = Math.min(width * 0.86, 440); return { left: (width - w) / 2, w: w, top: 112, h: Math.max(90, Math.min(150, height * 0.2)) }; }
function kick(x) {
  if (!playing || gameKind !== 'goal' || ball) return;
  const g = goalBox();
  const tx = Math.max(g.left - 50, Math.min(g.left + g.w + 50, x));
  ball = { fx: width / 2, fy: height - 150, tx: tx, ty: g.top + g.h * 0.6, t: 0 };
  squash = 1.35; blip(true);
}
function stepGoal() {
  const g = goalBox(), sp = currentSpeed(), line = g.top + g.h;
  pen.fillStyle = '#12A575'; pen.fillRect(-20, line - 6, width + 40, height);
  pen.fillStyle = 'rgba(255,255,255,.07)';
  for (let y = line - 6; y < height; y += 96) pen.fillRect(-20, y, width + 40, 48);
  pen.strokeStyle = 'rgba(255,255,255,.55)'; pen.lineWidth = 4;
  pen.beginPath(); pen.moveTo(0, line); pen.lineTo(width, line); pen.stroke();
  pen.beginPath(); pen.roundRect(g.left - 34, line, g.w + 68, Math.min(150, height * 0.18), 4); pen.stroke();
  pen.strokeStyle = 'rgba(255,255,255,.35)'; pen.lineWidth = 1.5; pen.beginPath();
  for (let x = g.left; x <= g.left + g.w + 1; x += g.w / 12) { pen.moveTo(x, g.top); pen.lineTo(x, line); }
  for (let y = g.top; y <= line; y += g.h / 5) { pen.moveTo(g.left, y); pen.lineTo(g.left + g.w, y); }
  pen.stroke();
  pen.strokeStyle = '#FFFDFA'; pen.lineWidth = 8; pen.lineCap = 'round';
  pen.beginPath(); pen.moveTo(g.left, line); pen.lineTo(g.left, g.top); pen.lineTo(g.left + g.w, g.top); pen.lineTo(g.left + g.w, line); pen.stroke();
  const enemyImg = spriteFor(enemyLook, 'rock'), ballImg = spriteFor(treasure, 'gem');
  const keeperSize = bossCame ? 104 : 78, reach = keeperSize * 0.6;
  if (playing) { keeperT += 0.018 + sp * 0.009; keeperX = g.left + g.w / 2 + Math.sin(keeperT) * (g.w / 2 - 34); }
  drawSprite(enemyImg, keeperX, g.top + g.h * 0.62, keeperSize, Math.sin(keeperT * 2) * 0.12);
  const restX = width / 2, restY = height - 150;
  if (playing && !ball) {
    if (keys.ArrowLeft || keys.a) aimX -= 8;
    if (keys.ArrowRight || keys.d) aimX += 8;
    if (pointerX !== null) aimX = pointerX;
    aimX = Math.max(g.left - 50, Math.min(g.left + g.w + 50, aimX));
    const ay = g.top + g.h * 0.6;
    pen.fillStyle = 'rgba(255,255,255,.7)';
    for (let k = 1; k < 9; k += 1) { pen.beginPath(); pen.arc(restX + (aimX - restX) * k / 9, restY + (ay - restY) * k / 9, 4, 0, 7); pen.fill(); }
    pen.strokeStyle = SUN; pen.lineWidth = 4; pen.beginPath(); pen.arc(aimX, ay, 18 + Math.sin(ticks / 8) * 3, 0, 7); pen.stroke();
  }
  if (ball) {
    if (playing) ball.t += 0.05 + sp * 0.006;
    const e = Math.min(1, ball.t);
    const bx = ball.fx + (ball.tx - ball.fx) * e, by = ball.fy + (ball.ty - ball.fy) * e - Math.sin(e * Math.PI) * 50;
    drawSprite(ballImg, bx, by, 58 - 24 * e, ball.t * 9);
    if (playing && ball.t >= 1) {
      const saved = Math.abs(ball.tx - keeperX) < reach, inside = ball.tx > g.left + 10 && ball.tx < g.left + g.w - 10;
      const at = { x: ball.tx, y: ball.ty };
      ball = null;
      if (inside && !saved) { pops.push({ x: width / 2, y: height / 2, l: 1.2, text: 'GOAL!' }); hit({ bad: false, x: at.x, y: at.y }); }
      else if (saved) { pops.push({ x: width / 2, y: height / 2, l: 1.2, text: 'Saved!' }); hit({ bad: true, x: at.x, y: at.y }); }
      else { pops.push({ x: width / 2, y: height / 2, l: 1.2, text: 'Wide!' }); blip(false); }   // a miss costs nothing: only a save does
    }
  } else drawSprite(ballImg, restX, restY + Math.sin(ticks / 10) * 2, 58, 0);
  squash += (1 - squash) * 0.18;
  pen.save(); pen.translate(restX - 62, restY - 6); pen.scale(2 - squash, squash); pen.translate(-(restX - 62), -(restY - 6));
  drawLook(restX - 62, restY - 6, 88);
  pen.restore();
}

// ── Dig: tap a block. Sparkles hide treasure, wobbles hide trouble ──
function buildGrid() {
  const top = 92, bottom = 96;
  const cols = width < 520 ? 5 : width < 900 ? 7 : 9;
  const cell = Math.max(44, Math.floor(Math.min((width - 20) / cols, 104)));
  const rows = Math.max(3, Math.min(7, Math.floor((height - top - bottom) / cell)));
  const cells = [];
  for (let i = 0; i < cols * rows; i += 1) cells.push({ what: 0, open: false, hp: depth > 1 && Math.random() < 0.2 ? 2 : 1, age: 0, phase: Math.floor(Math.random() * 200) });
  const goods = Math.max(4, Math.round(cols * rows * 0.3));
  const bads = Math.max(2, Math.min(cols * rows - goods - 2, Math.round(cols * rows * 0.1) + Math.round(speed) + depth - 2 + Math.max(0, (waveSize | 0) - 1) + (twist === 'waves' ? 1 : 0) + (bossCame ? 1 : 0)));
  let put = 0;
  while (put < goods + bads) { const c = cells[Math.floor(Math.random() * cells.length)]; if (!c.what) { c.what = put < goods ? 1 : 2; put += 1; } }
  grid = { cols: cols, rows: rows, cell: cell, cells: cells, ox: (width - cols * cell) / 2, oy: top + Math.max(0, (height - top - bottom - rows * cell) / 2), left: goods };
  digCur = Math.min(digCur, cells.length - 1);
}
function digCell(i) {
  if (!playing || gameKind !== 'dig' || !grid || gridWait > 0) return;
  const b = grid.cells[i];
  if (!b || b.open) return;
  const x = grid.ox + (i % grid.cols + 0.5) * grid.cell, y = grid.oy + (Math.floor(i / grid.cols) + 0.5) * grid.cell;
  b.hp -= 1; squash = 1.4;
  sparks(x, y, ['#9A6B3F', '#C89B6A', '#6B4A2B'], 8, false);
  if (b.hp > 0) { blip(true); return; }
  b.open = true; b.age = 0;
  if (b.what === 1) {
    grid.left -= 1; hit({ bad: false, x: x, y: y });
    if (playing && grid.left <= 0) { depth += 1; gridWait = 50; pops.push({ x: width / 2, y: height / 2, l: 1.4, text: 'Deeper!' }); }
  } else if (b.what === 2) hit({ bad: true, x: x, y: y });
  else blip(true);
}
function digAt(x, y) {
  if (!grid) return;
  const c = Math.floor((x - grid.ox) / grid.cell), r = Math.floor((y - grid.oy) / grid.cell);
  if (c < 0 || r < 0 || c >= grid.cols || r >= grid.rows) return;
  digKeys = false; digCell(r * grid.cols + c);
}
function digMove(dc, dr) {
  if (!grid) return;
  const c = Math.max(0, Math.min(grid.cols - 1, digCur % grid.cols + dc)), r = Math.max(0, Math.min(grid.rows - 1, Math.floor(digCur / grid.cols) + dr));
  digCur = r * grid.cols + c; digKeys = true;
}
function stepDig() {
  if (!grid) buildGrid();
  if (gridWait > 0) { gridWait -= 1; if (gridWait === 0 && playing) buildGrid(); }
  const cell = grid.cell, dark = skyLook === 'space' || skyLook === 'night';
  const enemyImg = spriteFor(enemyLook, 'rock'), goodImg = spriteFor(treasure, 'gem');
  const hintEvery = Math.max(120, 230 - currentSpeed() * 22);
  pen.fillStyle = 'rgba(53,34,14,.5)'; pen.beginPath(); pen.roundRect(grid.ox - 6, grid.oy - 6, grid.cols * cell + 12, grid.rows * cell + 12, 14); pen.fill();
  for (let i = 0; i < grid.cells.length; i += 1) {
    const b = grid.cells[i], c = i % grid.cols, r = Math.floor(i / grid.cols);
    const x = grid.ox + c * cell, y = grid.oy + r * cell, cx = x + cell / 2, cy = y + cell / 2;
    if (b.open) {
      b.age += 1;
      if (b.what === 2) drawSprite(enemyImg, cx, cy, cell * 0.66, Math.sin(ticks / 8) * 0.12);
      else if (b.what === 1 && b.age < 34) { pen.globalAlpha = Math.max(0, 1 - b.age / 34); drawSprite(goodImg, cx, cy - b.age * 0.8, cell * 0.66, 0); pen.globalAlpha = 1; }
      continue;
    }
    const beat = (ticks + b.phase) % hintEvery;
    const wobble = playing && b.what === 2 && beat < 26 ? Math.sin(beat * 0.9) * 0.09 : 0;
    pen.save(); pen.translate(cx, cy); pen.rotate(wobble);
    const stone = b.hp > 1;
    pen.fillStyle = stone ? (dark ? '#6C6A8A' : '#8D99AE') : (dark ? '#5A4A7A' : '#9A6B3F');
    pen.beginPath(); pen.roundRect(-cell / 2 + 2, -cell / 2 + 2, cell - 4, cell - 4, 8); pen.fill();
    pen.fillStyle = 'rgba(0,0,0,.18)'; pen.beginPath(); pen.roundRect(-cell / 2 + 2, cell / 2 - 12, cell - 4, 10, 6); pen.fill();
    if (r === 0 && !stone) { pen.fillStyle = dark ? '#7A66B8' : MINT; pen.beginPath(); pen.roundRect(-cell / 2 + 2, -cell / 2 + 2, cell - 4, 12, 6); pen.fill(); }
    pen.fillStyle = 'rgba(255,255,255,.14)';
    for (let k = 0; k < 4; k += 1) pen.fillRect(-cell / 2 + 8 + ((i * 37 + k * 53) % Math.max(1, cell - 22)), -cell / 2 + 16 + ((i * 29 + k * 41) % Math.max(1, cell - 34)), 7, 7);
    pen.restore();
    if (playing && b.what === 1 && beat > hintEvery / 2 && beat < hintEvery / 2 + 30) {
      const tw = Math.sin((beat - hintEvery / 2) / 30 * Math.PI);
      pen.fillStyle = 'rgba(255,255,255,' + (0.9 * tw) + ')';
      const sx = cx + cell * 0.2, sy = cy - cell * 0.2, sz = 9 * tw;
      pen.beginPath(); pen.moveTo(sx, sy - sz); pen.lineTo(sx + sz * 0.3, sy - sz * 0.3); pen.lineTo(sx + sz, sy); pen.lineTo(sx + sz * 0.3, sy + sz * 0.3); pen.lineTo(sx, sy + sz); pen.lineTo(sx - sz * 0.3, sy + sz * 0.3); pen.lineTo(sx - sz, sy); pen.lineTo(sx - sz * 0.3, sy - sz * 0.3); pen.fill();
    }
  }
  if (digKeys) {
    pen.strokeStyle = SUN; pen.lineWidth = 4; pen.beginPath();
    pen.roundRect(grid.ox + (digCur % grid.cols) * cell + 2, grid.oy + Math.floor(digCur / grid.cols) * cell + 2, cell - 4, cell - 4, 8); pen.stroke();
  }
  const hx = digKeys ? grid.ox + (digCur % grid.cols + 0.7) * cell : pointerX, hy = digKeys ? grid.oy + (Math.floor(digCur / grid.cols) + 0.3) * cell : pointerY;
  if (hx !== null && hy !== null) drawSprite(spriteFor(playerLook, 'hero'), hx + 14, hy - 14, 50, -0.5 + (squash - 1) * 1.6);
  squash += (1 - squash) * 0.2;
}

// ── Before the first tap: a big play button, and who is who in pictures ──
// Only when the page asked the game to wait (waiting is true). The game used
// to start the moment it appeared, while a child was still looking for it,
// and three lives could be gone before the first tap.
function drawStart() {
  pen.fillStyle = 'rgba(30,20,10,.55)'; pen.fillRect(-20, -20, width + 40, height + 40);
  const cx = width / 2, cy = height * 0.36, beat = 1 + Math.sin(ticks / 10) * 0.06;
  pen.fillStyle = SUN; pen.beginPath(); pen.arc(cx, cy, 46 * beat, 0, 7); pen.fill();
  pen.strokeStyle = '#35220E'; pen.lineWidth = 4; pen.stroke();
  pen.fillStyle = '#35220E'; pen.beginPath(); pen.moveTo(cx - 14, cy - 22); pen.lineTo(cx + 24, cy); pen.lineTo(cx - 14, cy + 22); pen.closePath(); pen.fill();
  pen.fillStyle = '#fff'; pen.textAlign = 'center'; pen.font = '800 30px "Baloo 2", Nunito, sans-serif'; pen.fillText('Tap to play', cx, cy + 92);
  const row = cy + 176, gap = Math.min(104, width / 3.5);
  const cast = [[playerImg || spriteFor(playerLook, 'hero'), 'You', '#35220E'], [spriteFor(treasure, 'gem'), 'Good', '#0B7A57'], [spriteFor(enemyLook, 'rock'), 'Bad', '#C0392B']];
  for (let i = 0; i < 3; i += 1) {
    const x = cx + (i - 1) * gap;
    pen.fillStyle = 'rgba(255,253,250,.96)'; pen.beginPath(); pen.roundRect(x - 42, row - 46, 84, 100, 16); pen.fill();
    drawSprite(cast[i][0], x, row - 6, 54, 0);
    pen.fillStyle = cast[i][2]; pen.font = '800 16px Nunito, sans-serif'; pen.fillText(cast[i][1], x, row + 42);
  }
}

`;
