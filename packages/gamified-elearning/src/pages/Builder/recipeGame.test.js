import { recipeGame, recipePowers, recipeSettings, POWER_DEFAULTS, RECIPE_KINDS, RECIPE_TWISTS } from './recipeGame';

// ── A recipe becomes a game in the shape the studio already understands ──────

const SHIP = { kind: 'shooter', title: 'Ship Game', player: '🚀', enemy: '👾', treasure: '💎', sky: 'space', speed: 2, lives: 3, winAt: 15 };

test('the settings block is plain, readable and first: the first code a child changes', () => {
  const html = recipeGame(SHIP);
  const settings = recipeSettings(SHIP);
  expect(html).toContain('// ── Change these and watch what happens ──\n' + settings);
  expect(settings.split('\n')).toHaveLength(10);
  expect(settings).toContain("let twist      = 'none';");
  expect(settings).toContain("let gameKind   = 'shooter';");
  expect(settings).toContain("let playerLook = '🚀';");
  expect(settings).toContain('let speed      = 2;');
  expect(settings).toContain('let winAt      = 15;');
});

test('it is a whole game page like the starters: HUD, canvas, loop, play again, score, a way to lose', () => {
  const html = recipeGame(SHIP);
  expect(html).toMatch(/<!DOCTYPE html>/);
  expect(html).toMatch(/<\/html>\s*$/);
  expect(html).toContain('id="scoreLabel"');
  expect(html).toContain('<canvas id="screen">');
  expect(html).toContain('requestAnimationFrame(draw)');
  expect(html).toContain('onclick="startGame()"');
  expect(html).toContain('addEventListener');
  expect(html).toContain('lives -= 1');
  expect(html).toContain('endGame(true)');
  expect(html).toContain('<title>Ship Game</title>');
  expect(html.length).toBeGreaterThan(200);
});

test('every kind of game and sky renders, and quotes in a title cannot break the code', () => {
  for (const kind of RECIPE_KINDS) for (const sky of ['space', 'night', 'ocean', 'candy', 'day']) {
    const html = recipeGame({ ...SHIP, kind, sky, title: "Bob's 'Cat' Game" });
    expect(html).toContain(`let gameKind   = '${kind}';`);
    expect(html).toContain("let gameTitle  = 'Bobs Cat Game';");
  }
  expect(RECIPE_KINDS).toEqual(['shooter', 'dodge', 'catch', 'runner', 'flyer', 'racer', 'maze', 'pop', 'pet', 'fight', 'goal', 'dig']);
});

test('the player can be the child\'s own avatar when the studio provides one', () => {
  expect(recipeGame(SHIP)).toContain('window.CODEIT_PLAYER_SPRITE');
});

test('the avatar only stands in for a player the idea did not name', () => {
  // 28 October, live: "a bunny that catches carrots" drew the child's avatar
  // with headphones, because the studio hands every game the avatar.
  const draws = (player) => {
    const html = recipeGame({ ...SHIP, player });
    const script = html.split('<script>')[1].split('</' + 'script>')[0];
    const images = [];
    const fakeImage = function Image() { images.push(this); };
    const run = new Function('window', 'Image', `${script.slice(0, script.indexOf('// ── The drawn things'))}; return playerImg;`);
    run({ CODEIT_PLAYER_SPRITE: 'data:image/svg+xml;utf8,me' }, fakeImage);
    return images.map((img) => img.src);
  };
  expect(draws('hero')).toEqual(['data:image/svg+xml;utf8,me']);
  expect(draws('🐰')).toEqual([]);
});

test('a twist is one of three words and anything else becomes none', () => {
  expect(RECIPE_TWISTS).toEqual(['none', 'faster', 'waves']);
  expect(recipeSettings({ ...SHIP, twist: 'Waves' })).toContain("let twist      = 'waves';");
  expect(recipeSettings({ ...SHIP, twist: 'banana' })).toContain("let twist      = 'none';");
});

test('generic things are our own sprites; anything a child names is drawn as itself', () => {
  const html = recipeGame(SHIP);
  expect(html).toContain('const SPRITES = {');
  expect(html).toContain('"ship":"data:image/svg+xml');
  expect(html).toContain('"🚀":"ship"');
  // A cat is no longer redrawn as one of our blobs.
  expect(html).not.toContain('"🐱":');
  expect(html).toContain('function emojiImage(look)');
  expect(html).toContain('devicePixelRatio');
  // The test for "is this a picture" survives the template: no raw control characters.
  expect(html).toContain('/[^\\x00-\\x7F]/');
  expect(html).not.toMatch(/[\u0000\uFFFD]/);
});

test('each new kind has its own loop, its own controls and its own way to score', () => {
  const html = recipeGame({ ...SHIP, kind: 'maze' });
  for (const fn of ['function stepFlyer()', 'function stepRacer()', 'function stepMaze()', 'function stepPop()', 'function stepPet()', 'function buildMaze()', 'function steer(dir)', 'function flap()', 'function tapAt(x, y)', 'function feedPet()']) expect(html).toContain(fn);
  expect(html).toContain("if (gameKind === 'flyer') stepFlyer();");
  expect(html).toContain('else stepClassic();');
  expect(html).toContain("'Tap or press space to flap. Fly through the gaps.'");
  expect(recipeSettings({ ...SHIP, kind: 'banana' })).toContain("let gameKind   = 'catch';");
});

// ── The powers block ─────────────────────────────────────────────────────────
//
// Six lines after the settings, one per power learned on /powers. A fresh
// game has them all off, so nothing changes for a child who has not learned
// them; a power page turns one on in the child's own game, and the engine
// honours every one of them.
test('every game carries the six power lines, off by default, and the engine reads each one', () => {
  const html = recipeGame(SHIP);
  const powers = recipePowers({});
  expect(html).toContain('// ── Powers: each line wakes up when you learn it ──\n' + powers);
  expect(powers.split('\n')).toHaveLength(6);
  expect(powers).toContain('let waveSize     = 1;');
  expect(powers).toContain('let pointsPer    = 1;');
  expect(powers).toContain('let speedUpEvery = 0;');
  expect(powers).toContain('let soundOn      = false;');
  expect(powers).toContain('let levelEvery   = 0;');
  expect(powers).toContain('let bossAt       = 0;');
  for (const key of Object.keys(POWER_DEFAULTS)) expect(html).toMatch(new RegExp(`\\b${key}\\b[^\\n]*\\n[\\s\\S]*\\b${key}\\b`)); // declared, then used
  expect(html).toContain('function blip(good)');
  expect(html).toContain('function scorePoints()');
  expect(html).toContain('boss: true, hp: 3');
});

test('power values are bounded and the on values come through', () => {
  const on = recipePowers({ waveSize: 99, pointsPer: 3, speedUpEvery: 10, soundOn: 'true', levelEvery: 5, bossAt: 12 });
  expect(on).toContain('let waveSize     = 6;');
  expect(on).toContain('let pointsPer    = 3;');
  expect(on).toContain('let speedUpEvery = 10;');
  expect(on).toContain('let soundOn      = true;');
  expect(on).toContain('let levelEvery   = 5;');
  expect(on).toContain('let bossAt       = 12;');
  expect(recipePowers({ waveSize: 0, pointsPer: -4 })).toContain('let waveSize     = 1;');
  expect(recipePowers({ waveSize: 0, pointsPer: -4 })).toContain('let pointsPer    = 1;');
});

// ── 8 December 2026: a child of seven asked for the things he loves ──────────
test('a fight, a kick and a dig are kinds of their own, each with its own way to play', () => {
  const html = recipeGame({ ...SHIP, kind: 'fight' });
  for (const part of ['function stepFight()', 'function stepGoal()', 'function stepDig()', 'function throwIt()', 'function kick(x)', 'function digCell(i)']) expect(html).toContain(part);
  expect(html).toContain("else if (gameKind === 'fight') stepFight();");
  expect(html).toContain("if (gameKind === 'goal') kick(e.clientX);");
  expect(html).toContain("if (gameKind === 'dig') digAt(e.clientX, e.clientY);");
  // Each one tells the child how to play it, in one line.
  expect(html).toContain('Tap where you want to kick.');
  expect(html).toContain('Sparkles hide treasure.');
  expect(html).toContain('Empty the red bar.');
});

test('winning is not the end: the next round is the same game, faster', () => {
  const html = recipeGame(SHIP);
  expect(html).toContain('<button class="next" id="nextBtn" onclick="nextRound()">Next round</button>');
  expect(html).toContain('function nextRound() { round += 1; startGame(); }');
  expect(html).toContain('s += (round - 1) * 0.45;');
  // Losing starts again from round one, and Play again is still there.
  expect(html).toContain('else round = 1;');
  expect(html).toContain('onclick="startGame()"');
});

test('the script of every kind is JavaScript that parses', () => {
  for (const kind of RECIPE_KINDS) {
    const html = recipeGame({ ...SHIP, kind });
    const script = html.split('<script>')[1].split('</' + 'script>')[0];
    expect(() => new Function(script)).not.toThrow();
  }
});

// ── A child can see how far there is to go, and a good run is rewarded ───────
test('the game shows how far to winning: the number to reach and a bar along the top', () => {
  const html = recipeGame(SHIP);
  expect(html).toContain('<div class="goal"><i id="goalBar"></i></div>');
  expect(html).toContain('<span class="of" id="goalLabel"></span>');
  expect(html).toContain("if (of) of.textContent = '/ ' + winAt;");
  // The score itself stays a bare number in its own element: the page reads it.
  expect(html).toContain('<span class="score" id="scoreLabel">0</span>');
});

test('ten points in a row without being hit earns a heart back, and a hit ends the run', () => {
  const html = recipeGame(SHIP);
  expect(html).toContain('if (streak % 10 === 0 && lives < 5) { lives += 1;');
  expect(html).toContain('lives -= 1; streak = 0;');
  expect(html).toContain('playing = !waiting; streak = 0;');
});
