// ── Five kinds of game: fly, race, maze, pop, pet ──
//
// Part of the instant game (recipeGame.js), kept in a file of its own. It is
// game code as text: recipeGame.js drops it into the page it writes. It lives
// here because a school web filter stops any one script over 68 KB, the build
// refuses a small-files script over 59 KB, and scripts are cut at file
// boundaries: one file holding twelve kinds of game was too big to cut.
// No backticks, no dollar-brace and no backslashes in here, so the text is
// exactly the code.

export const KINDS_MORE = `// ── A big enemy that drifts across: the boss in the newer kinds ──
function stepDrifter(t, img) {
  if (playing) { t.x += t.vx; t.y = height * 0.42 + Math.sin(ticks / 24) * height * 0.18; }
  drawSprite(img, t.x, t.y, 120, Math.sin(ticks / 15) * 0.1);
  if (playing && !t.gone && gameKind !== 'pop' && Math.abs(t.x - playerX) < 66 && Math.abs(t.y - playerY) < 66) hit({ bad: true, x: playerX, y: playerY });
  if (t.x < -150) t.gone = true;
}

// ── Fly: tap to flap through the gaps ──
function flap() {
  if (!playing || gameKind !== 'flyer') return;
  flyV = -7.2 - speed * 0.3; squash = 1.25; blip(true);
}
function addGate() {
  const ground = height - 60;
  const gap = Math.max(150, 240 - currentSpeed() * 14);
  const middle = 110 + Math.random() * Math.max(40, ground - 220);
  things.push({ gate: true, x: width + 40, top: middle - gap / 2, bottom: middle + gap / 2 });
  const burst = Math.max(twist === 'waves' ? 2 : 1, Math.min(4, waveSize | 0));
  for (let k = 0; k < burst; k += 1) things.push({ x: width + 40 + k * 56, y: middle, bad: false });
}
function stepFlyer() {
  const ground = height - 60;
  playerX = Math.min(180, width * 0.28);
  if (playing) {
    flyV += 0.42; flyY += flyV;
    if (flyY < 30) { flyY = 30; flyV = 0; }
    if (flyY > ground - 34) { flyY = ground - 34; flyV = -6; hit({ bad: true, x: playerX, y: flyY }); }
    spawnClock += 1;
    if (spawnClock > Math.max(64, 128 - currentSpeed() * 12)) { spawnClock = 0; addGate(); }
  }
  playerY = flyY;
  const enemyImg = spriteFor(enemyLook, 'rock'), goodImg = spriteFor(treasure, 'gem');
  for (const t of things) {
    if (t.boss) { stepDrifter(t, enemyImg); continue; }
    if (playing) t.x -= 3 + currentSpeed() * 1.1;
    if (t.gate) {
      for (let y = t.top - 26; y > -30; y -= 50) drawSprite(enemyImg, t.x, y, 50, 0);
      for (let y = t.bottom + 26; y < ground + 10; y += 50) drawSprite(enemyImg, t.x, y, 50, 0);
      if (playing && !t.hurt && Math.abs(t.x - playerX) < 40 && (flyY < t.top + 10 || flyY > t.bottom - 10)) { t.hurt = true; hit({ bad: true, x: playerX, y: flyY }); }
      if (playing && !t.passed && t.x < playerX - 44) { t.passed = true; if (!t.hurt) { scorePoints(); updateHud(); } }
    } else {
      drawSprite(goodImg, t.x, t.y + Math.sin((ticks + t.x) / 14) * 6, 44, 0);
      if (playing && !t.gone && Math.abs(t.x - playerX) < 34 && Math.abs(t.y - flyY) < 34) hit(t);
    }
  }
  things = things.filter(function(t) { return !t.gone && t.x > -90; });
  squash += (1 - squash) * 0.18;
  pen.save(); pen.translate(playerX, flyY); pen.rotate(Math.max(-0.5, Math.min(0.7, flyV / 14))); pen.translate(-playerX, -flyY);
  if (!(safe > 0 && Math.floor(ticks / 4) % 2)) drawLook(playerX, flyY, 68);
  pen.restore();
}

// ── Race: three lanes, swap to pass the traffic ──
function road() { const w = Math.min(width * 0.86, 460); return { left: (width - w) / 2, w: w }; }
function laneCenter(i) { const r = road(); return r.left + r.w * (i + 0.5) / 3; }
function steer(dir) {
  if (!playing || gameKind !== 'racer') return;
  lane = Math.max(0, Math.min(2, lane + dir)); squash = 1.15; blip(true);
}
function stepRacer() {
  const r = road();
  const grass = skyLook === 'space' || skyLook === 'night' ? '#241A4A' : MINT;
  pen.fillStyle = grass; pen.fillRect(-20, -20, width + 40, height + 40);
  pen.fillStyle = 'rgba(53,34,14,.82)'; pen.fillRect(r.left, -20, r.w, height + 40);
  pen.fillStyle = '#FFFDFA'; pen.fillRect(r.left - 6, -20, 6, height + 40); pen.fillRect(r.left + r.w, -20, 6, height + 40);
  const run = playing ? (ticks * (4 + currentSpeed() * 1.6)) % 60 : 0;
  pen.fillStyle = 'rgba(255,201,60,.9)';
  for (let i = 1; i < 3; i += 1) for (let y = -60 + run; y < height; y += 60) pen.fillRect(r.left + r.w * i / 3 - 3, y, 6, 30);
  playerY = height - 110;
  if (playing) {
    playerX += (laneCenter(lane) - playerX) * 0.25;
    spawnClock += 1;
    if (spawnClock > Math.max(26, 66 - currentSpeed() * 8)) {
      spawnClock = 0;
      const lanes = [0, 1, 2].sort(function() { return Math.random() - 0.5; });
      const cars = Math.min(2, Math.max(twist === 'waves' ? 2 : 1, waveSize | 0));
      for (let k = 0; k < cars; k += 1) things.push({ lane: lanes[k], x: laneCenter(lanes[k]), y: -60, bad: true, vy: 4 + currentSpeed() * 1.4 });
      if (Math.random() < 0.45) things.push({ lane: lanes[2], x: laneCenter(lanes[2]), y: -60, bad: false, vy: 4 + currentSpeed() * 1.4 });
    }
  }
  const enemyImg = spriteFor(enemyLook, 'rock'), goodImg = spriteFor(treasure, 'gem');
  for (const t of things) {
    if (t.boss) { stepDrifter(t, enemyImg); continue; }
    if (playing) t.y += t.vy;
    t.x = laneCenter(t.lane);
    drawSprite(t.bad ? enemyImg : goodImg, t.x, t.y, t.bad ? 64 : 46, 0);
    if (playing && !t.gone && Math.abs(t.x - playerX) < 36 && Math.abs(t.y - playerY) < 48) hit(t);
    if (playing && t.bad && !t.gone && !t.passed && t.y > playerY + 50) { t.passed = true; scorePoints(); updateHud(); }
  }
  things = things.filter(function(t) { return !t.gone && t.y < height + 80 && t.x > -160; });
  squash += (1 - squash) * 0.18;
  if (!(safe > 0 && Math.floor(ticks / 4) % 2)) drawLook(playerX, playerY, 70);
}

// ── Maze: find the way, collect everything ──
const STEP = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];   // dx, dy, this wall, the wall opposite
function buildMaze() {
  const top = 72, bottom = 58;
  const cell = Math.max(34, Math.min(64, Math.floor(Math.min((width - 24) / 9, (height - top - bottom) / 11))));
  const cols = Math.max(5, Math.floor((width - 24) / cell)), rows = Math.max(5, Math.floor((height - top - bottom) / cell));
  const walls = []; const seen = [];
  for (let i = 0; i < cols * rows; i += 1) { walls.push(15); seen.push(false); }
  const stack = [0]; seen[0] = true;
  while (stack.length) {
    const at = stack[stack.length - 1], c = at % cols, r = Math.floor(at / cols);
    const open = STEP.filter(function(d) { const nc = c + d[0], nr = r + d[1]; return nc >= 0 && nr >= 0 && nc < cols && nr < rows && !seen[nr * cols + nc]; });
    if (!open.length) { stack.pop(); continue; }
    const d = open[Math.floor(Math.random() * open.length)], next = (r + d[1]) * cols + c + d[0];
    walls[at] &= ~d[2]; walls[next] &= ~d[3]; seen[next] = true; stack.push(next);
  }
  // A few extra openings, so there is more than one way round a monster.
  for (let k = 0; k < Math.floor(cols * rows / 7); k += 1) {
    const at = Math.floor(Math.random() * cols * rows), c = at % cols, r = Math.floor(at / cols);
    const d = STEP[1 + Math.floor(Math.random() * 2)], nc = c + d[0], nr = r + d[1];
    if (nc < cols && nr < rows) { walls[at] &= ~d[2]; walls[nr * cols + nc] &= ~d[3]; }
  }
  maze = { cols: cols, rows: rows, cell: cell, walls: walls, ox: (width - cols * cell) / 2, oy: top + (height - top - bottom - rows * cell) / 2 };
  mazeMe = { c: 0, r: 0, fc: 0, fr: 0, t: 1 };
  mazeGoods = [];
  const want = Math.min(10, 4 + level + Math.max(0, (waveSize | 0) - 1));
  while (mazeGoods.length < want) {
    const c = Math.floor(Math.random() * cols), r = Math.floor(Math.random() * rows);
    if ((c + r > 2) && !mazeGoods.some(function(g) { return g.c === c && g.r === r; })) mazeGoods.push({ c: c, r: r });
  }
  mazeFoes = [];
  const foes = Math.max(1, Math.min(5, Math.round(speed) + Math.max(0, (waveSize | 0) - 1) + (twist === 'waves' ? 1 : 0)));
  for (let k = 0; k < foes; k += 1) mazeFoes.push(newFoe(false));
}
function newFoe(boss) {
  const c = maze.cols - 1 - Math.floor(Math.random() * Math.ceil(maze.cols / 2)), r = maze.rows - 1 - Math.floor(Math.random() * Math.ceil(maze.rows / 2));
  return { c: c, r: r, fc: c, fr: r, t: 1, dir: 0, boss: boss };
}
function cellX(c) { return maze.ox + (c + 0.5) * maze.cell; }
function cellY(r) { return maze.oy + (r + 0.5) * maze.cell; }
function canGo(c, r, d) { return !(maze.walls[r * maze.cols + c] & STEP[d][2]); }
function moveMaker(m, d) { m.fc = m.c; m.fr = m.r; m.c += STEP[d][0]; m.r += STEP[d][1]; m.t = 0; }
function stepMaze() {
  if (!maze) buildMaze();
  const cell = maze.cell, dark = skyLook === 'space' || skyLook === 'night';
  pen.fillStyle = dark ? 'rgba(255,255,255,.06)' : 'rgba(255,253,250,.55)';
  pen.beginPath(); pen.roundRect(maze.ox - 8, maze.oy - 8, maze.cols * cell + 16, maze.rows * cell + 16, 16); pen.fill();
  pen.strokeStyle = dark ? 'rgba(255,255,255,.8)' : 'rgba(53,34,14,.75)'; pen.lineWidth = Math.max(4, cell * 0.12); pen.lineCap = 'round';
  pen.beginPath();
  for (let r = 0; r < maze.rows; r += 1) for (let c = 0; c < maze.cols; c += 1) {
    const w = maze.walls[r * maze.cols + c], x = maze.ox + c * cell, y = maze.oy + r * cell;
    if (w & 1) { pen.moveTo(x, y); pen.lineTo(x + cell, y); }
    if (w & 8) { pen.moveTo(x, y); pen.lineTo(x, y + cell); }
    if (r === maze.rows - 1 && (w & 4)) { pen.moveTo(x, y + cell); pen.lineTo(x + cell, y + cell); }
    if (c === maze.cols - 1 && (w & 2)) { pen.moveTo(x + cell, y); pen.lineTo(x + cell, y + cell); }
  }
  pen.stroke();
  const goodImg = spriteFor(treasure, 'gem'), enemyImg = spriteFor(enemyLook, 'rock');
  for (const g of mazeGoods) drawSprite(goodImg, cellX(g.c), cellY(g.r) + Math.sin((ticks + g.c * 7) / 12) * 3, cell * 0.56, 0);
  const frames = Math.max(5, 12 - speed * 2);
  if (playing) {
    if (mazeMe.t >= 1) {
      const held = keys.ArrowUp || keys.w ? 0 : keys.ArrowRight || keys.d ? 1 : keys.ArrowDown || keys.s ? 2 : keys.ArrowLeft || keys.a ? 3 : null;
      const d = held !== null ? held : wantDir;
      if (d !== null && canGo(mazeMe.c, mazeMe.r, d)) { moveMaker(mazeMe, d); if (held === null) wantDir = null; }
      else if (held === null && d !== null && !canGo(mazeMe.c, mazeMe.r, d)) wantDir = null;
    } else {
      mazeMe.t = Math.min(1, mazeMe.t + 1 / frames);
      if (mazeMe.t >= 1) {
        const at = mazeGoods.findIndex(function(g) { return g.c === mazeMe.c && g.r === mazeMe.r; });
        if (at >= 0) { mazeGoods.splice(at, 1); hit({ bad: false, x: cellX(mazeMe.c), y: cellY(mazeMe.r) }); }
        if (playing && !mazeGoods.length) { pops.push({ x: width / 2, y: height / 2, l: 1.4, text: 'New maze!' }); buildMaze(); }
      }
    }
    for (const f of mazeFoes) {
      if (f.t >= 1) {
        const ways = [0, 1, 2, 3].filter(function(d) { return canGo(f.c, f.r, d); });
        const back = (f.dir + 2) % 4;
        let choice = ways.filter(function(d) { return d !== back; });
        if (!choice.length) choice = ways;
        if (Math.random() < 0.35) {
          const toward = choice.filter(function(d) { return Math.sign(mazeMe.c - f.c) === STEP[d][0] && STEP[d][0] !== 0 || Math.sign(mazeMe.r - f.r) === STEP[d][1] && STEP[d][1] !== 0; });
          if (toward.length) choice = toward;
        }
        f.dir = choice[Math.floor(Math.random() * choice.length)];
        moveMaker(f, f.dir);
      } else f.t = Math.min(1, f.t + 1 / Math.max(8, (f.boss ? 14 : 22) - speed * 2 - level));
    }
  }
  const me = { x: cellX(mazeMe.fc) + (cellX(mazeMe.c) - cellX(mazeMe.fc)) * mazeMe.t, y: cellY(mazeMe.fr) + (cellY(mazeMe.r) - cellY(mazeMe.fr)) * mazeMe.t };
  playerX = me.x; playerY = me.y;
  for (const f of mazeFoes) {
    const fx = cellX(f.fc) + (cellX(f.c) - cellX(f.fc)) * f.t, fy = cellY(f.fr) + (cellY(f.r) - cellY(f.fr)) * f.t;
    drawSprite(enemyImg, fx, fy, cell * (f.boss ? 1.1 : 0.72), 0);
    if (playing && Math.abs(fx - me.x) < cell * 0.55 && Math.abs(fy - me.y) < cell * 0.55 && safe <= 0) {
      hit({ bad: true, x: me.x, y: me.y });
      mazeMe = { c: 0, r: 0, fc: 0, fr: 0, t: 1 }; wantDir = null;
    }
  }
  squash += (1 - squash) * 0.18;
  if (!(safe > 0 && Math.floor(ticks / 4) % 2)) drawLook(me.x, me.y, cell * 0.82);
}

// ── Pop: tap the good things before they go ──
function addPops() {
  const n = Math.max(twist === 'waves' ? 2 : 1, Math.min(4, waveSize | 0));
  for (let k = 0; k < n; k += 1) things.push({ x: 50 + Math.random() * (width - 100), y: 110 + Math.random() * Math.max(60, height - 240), bad: Math.random() < 0.25, age: 0, life: Math.max(55, 150 - currentSpeed() * 22) });
}
function tapAt(x, y) {
  if (!playing || gameKind !== 'pop') return;
  for (let i = things.length - 1; i >= 0; i -= 1) {
    const t = things[i], reach = t.boss ? 70 : 42;
    if (t.gone || Math.abs(t.x - x) > reach || Math.abs(t.y - y) > reach) continue;
    if (t.boss) { t.hp -= 1; shake = 6; sparks(t.x, t.y, [SUN], 10, false); blip(true); if (t.hp <= 0) { t.gone = true; sparks(t.x, t.y, [SUN, '#FF7A00', '#fff'], 30, false); pops.push({ x: t.x, y: t.y, l: 1 }); scorePoints(); updateHud(); } return; }
    hit(t); return;
  }
  sparks(x, y, ['rgba(255,255,255,.7)'], 4, false);
}
function popOldest() {
  const t = things.find(function(x) { return !x.gone && !x.bad && !x.boss; });
  if (t) tapAt(t.x, t.y);
}
function stepPop() {
  if (playing) { spawnClock += 1; if (spawnClock > Math.max(16, 54 - currentSpeed() * 8)) { spawnClock = 0; addPops(); } }
  const enemyImg = spriteFor(enemyLook, 'rock'), goodImg = spriteFor(treasure, 'gem');
  for (const t of things) {
    if (t.boss) { stepDrifter(t, enemyImg); continue; }
    if (playing) t.age += 1;
    const grow = Math.min(1, t.age / 8), fade = t.age > t.life - 12 ? Math.max(0, (t.life - t.age) / 12) : 1;
    drawSprite(t.bad ? enemyImg : goodImg, t.x, t.y, 66 * grow * (0.55 + 0.45 * fade), Math.sin((ticks + t.x) / 12) * 0.15);
    if (t.age > t.life) t.gone = true;
  }
  things = things.filter(function(t) { return !t.gone; });
  if (pointerX !== null && pointerY !== null) { pen.save(); pen.globalAlpha = 0.9; drawSprite(spriteFor(playerLook, 'hero'), pointerX + 18, pointerY + 18, 44, -0.3 + squash - 1); pen.restore(); }
  squash += (1 - squash) * 0.2;
}

// ── Pet: feed it, play with it, shoo the pests ──
function feedPet() { if (!playing || gameKind !== 'pet') return; things.push({ food: true, x: width / 2 + (Math.random() - 0.5) * 60, y: -30, vy: 3 + speed }); blip(true); }
function playPet() { if (!playing || gameKind !== 'pet' || petHop > 0) return; petHop = 40; fun = Math.min(100, fun + 24); scorePoints(); updateHud(); blip(true); sparks(width / 2, height - 210, [SUN, MINT, '#fff'], 14, true); }
function tapPet(x, y) {
  if (!playing || gameKind !== 'pet') return false;
  for (const b of buttons) if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) { b.go(); return true; }
  for (const t of things) {
    const reach = t.boss ? 70 : 44;
    if ((t.pest || t.boss) && !t.gone && Math.abs(t.x - x) < reach && Math.abs(t.y - y) < reach) {
      if (t.boss && t.hp > 1) { t.hp -= 1; shake = 6; sparks(t.x, t.y, [SUN], 8, false); return true; }
      t.gone = true; sparks(t.x, t.y, [SUN, '#fff'], 10, false); pops.push({ x: t.x, y: t.y, l: 1 }); scorePoints(); updateHud(); return true;
    }
  }
  return false;
}
function bar(x, y, w, value, colour, label) {
  pen.fillStyle = 'rgba(53,34,14,.35)'; pen.beginPath(); pen.roundRect(x, y, w, 14, 7); pen.fill();
  pen.fillStyle = value < 25 ? CORAL : colour; pen.beginPath(); pen.roundRect(x, y, Math.max(8, w * value / 100), 14, 7); pen.fill();
  pen.fillStyle = '#fff'; pen.font = '800 13px Nunito, sans-serif'; pen.textAlign = 'left'; pen.fillText(label, x, y - 5);
}
function stepPet() {
  const cx = width / 2, cy = height - 210;
  playerX = cx; playerY = cy;
  if (playing) {
    const drain = 0.6 + currentSpeed() * 0.35;
    food -= 0.045 * drain; fun -= 0.035 * drain;
    if (food <= 0 || fun <= 0) { hit({ bad: true, x: cx, y: cy }); if (food <= 0) food = 50; if (fun <= 0) fun = 50; }
    spawnClock += 1;
    if (spawnClock > Math.max(140, 420 - currentSpeed() * 70)) {
      spawnClock = 0;
      const n = Math.max(1, Math.min(3, waveSize | 0));
      for (let k = 0; k < n; k += 1) { const left = Math.random() < 0.5; things.push({ pest: true, bad: true, x: left ? -30 : width + 30, y: cy - 60 - Math.random() * 120, age: 0 }); }
    }
  }
  const enemyImg = spriteFor(enemyLook, 'rock'), goodImg = spriteFor(treasure, 'gem');
  for (const t of things) {
    if (t.boss) { stepDrifter(t, enemyImg); continue; }
    if (t.food) {
      if (playing) t.y += t.vy;
      drawSprite(goodImg, t.x, t.y, 46, t.y / 40);
      if (!t.gone && t.y > cy - 34) { t.gone = true; food = Math.min(100, food + 26); squash = 1.3; sparks(cx, cy - 30, [SUN, MINT], 10, true); scorePoints(); updateHud(); }
    } else if (t.pest) {
      if (playing) { t.age += 1; t.x += (cx - t.x) * 0.012 + Math.sin(ticks / 6 + t.y) * 1.5; t.y += Math.cos(ticks / 9 + t.x) * 1.2; }
      drawSprite(enemyImg, t.x, t.y, 42, Math.sin(ticks / 5) * 0.2);
      if (playing && !t.gone && t.age > 330) { t.gone = true; hit({ bad: true, x: cx, y: cy }); }
    }
  }
  things = things.filter(function(t) { return !t.gone && t.y < height + 60; });
  bar(16, 82, Math.min(160, width * 0.34), food, MINT, 'Food');
  bar(width - 16 - Math.min(160, width * 0.34), 82, Math.min(160, width * 0.34), fun, SUN, 'Fun');
  if (petHop > 0) petHop -= 1;
  const hop = petHop > 0 ? Math.abs(Math.sin(petHop / 40 * Math.PI * 2)) * 70 : Math.abs(Math.sin(ticks / 30)) * 6;
  squash += (1 - squash) * 0.15;
  pen.fillStyle = 'rgba(0,0,0,.18)'; pen.beginPath(); pen.ellipse(cx, cy + 58, 44 - hop * 0.2, 10, 0, 0, 7); pen.fill();
  pen.save(); pen.translate(cx, cy - hop); pen.rotate(petHop > 0 ? (40 - petHop) / 40 * Math.PI * 2 : 0); pen.scale(2 - squash, squash); pen.translate(-cx, -(cy - hop));
  drawLook(cx, cy - hop, 120);
  pen.restore();
  const bw = Math.min(150, (width - 60) / 2), by = height - 124, bh = 46;
  buttons = [
    { x: width / 2 - bw - 8, y: by, w: bw, h: bh, label: 'Feed', go: feedPet },
    { x: width / 2 + 8, y: by, w: bw, h: bh, label: 'Play', go: playPet },
  ];
  for (const b of buttons) {
    pen.fillStyle = '#FFFDFA'; pen.beginPath(); pen.roundRect(b.x, b.y, b.w, b.h, 22); pen.fill();
    pen.fillStyle = '#35220E'; pen.font = '800 17px Nunito, sans-serif'; pen.textAlign = 'center'; pen.fillText(b.label, b.x + b.w / 2, b.y + 28);
  }
}

`;
