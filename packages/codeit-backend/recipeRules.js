'use strict';
// ── A game recipe from a child's sentence, without a model ──────────────────
//
// The instant builder does not ask the model to write a game. It asks for a
// short recipe (what kind of game, who you are, who the enemies are, how
// fast) and a game engine in the page turns the recipe into a game at once.
// These rules are the floor under that: they turn a sentence into a recipe in
// zero milliseconds, so the model is an improvement on the result rather than
// a condition for getting one. When the model is slow, down or out of credit,
// a child still gets their ship game, not a "could not build it" card.

// The sentence is read by gameWords.js, the same file the page uses, so the
// server and the page make the same game from the same words.
const words = require('./gameWords');

const KINDS = words.KINDS;
const SKIES = ['space', 'night', 'ocean', 'candy', 'day', 'sunset'];

/** Is this sentence asking for a game at all? Websites, quizzes and tools go the slow way. */
function looksLikeGame(text) {
  return words.looksLikeGame(text);
}

/** The game's name from the child's own words: "Samosa Dodge", "Pizza Catch". */
function titleFor(text) {
  return words.recipeFromIdea(text).title;
}

/** The rules-only recipe. Always returns a valid recipe for any text. */
function recipeFromRules(text) {
  const r = words.recipeFromIdea(text);
  return { kind: r.kind, fits: r.fits, title: r.title, player: r.player, enemy: r.enemy, treasure: r.treasure, sky: r.sky, speed: r.speed, lives: r.lives, winAt: r.winAt, ...(r.ownRules ? { ownRules: true } : {}), ...(r.lovedKind ? { lovedKind: true } : {}) };
}

/**
 * A model's recipe for this sentence, with the things the child named put back
 * if the model left them out (gameWords.keepNamed), and the rules' name for
 * the game when that happened: a model that wrote about something else does
 * not get to name it either.
 */
function keepTheirThings(recipe, text) {
  if (!recipe) return recipe;
  // Read for the kind of game the model chose, so a name put back says the
  // kind that is on the screen ("Samosa Catch" over a catch game, not "Dodge").
  const rules = words.recipeFromIdea(text, KINDS.includes(recipe.kind) ? recipe.kind : undefined);
  const cast = words.keepNamed(recipe, rules);
  return { ...recipe, player: cast.player, enemy: cast.enemy, treasure: cast.treasure, title: cast.kept ? recipe.title : rules.title };
}

/**
 * One loved word decides the kind of game, whatever the model chose.
 *
 * Asked on the live site on 8 December 2026, the model made "minecraft" a
 * catching game, "soccer" a racing game with a football for a car, and
 * "spiderman" a flappy game. A child who types "soccer" wants to kick a ball
 * at a goal. The rules know that (gameWords.LOVED). So when the rules chose
 * the kind from a loved word and the model chose another, the rules' kind and
 * its three pictures stand; the model keeps the name, the sky and the numbers.
 */
function keepLovedKind(recipe, rules) {
  if (!recipe || !rules || !rules.lovedKind || recipe.kind === rules.kind) return recipe;
  return { ...recipe, kind: rules.kind, player: rules.player, enemy: rules.enemy, treasure: rules.treasure, fits: true };
}

/**
 * In a kicking game you are the kicker, not the ball. Seen live on 8 December
 * 2026: for "soccer" the model made the player a football and the thing you
 * kick a football too, so a ball kicked a ball.
 */
const BALLS = /^(⚽|🏀|⚾|🎾|🏐|🏈|🏒|🥅)/;
function kickerNotBall(recipe) {
  if (!recipe || recipe.kind !== 'goal') return recipe;
  if (!BALLS.test(String(recipe.player)) && recipe.player !== recipe.treasure) return recipe;
  return { ...recipe, player: 'hero' };
}

/** Accept a model's recipe only if every field is sane; otherwise null. */
function validRecipe(r) {
  if (!r || typeof r !== 'object') return null;
  const emoji = (v) => typeof v === 'string' && v.length >= 1 && v.length <= 8 && !/[<>"'&]/.test(v);
  if (!KINDS.includes(r.kind) || !SKIES.includes(r.sky)) return null;
  if (!emoji(r.player) || !emoji(r.enemy) || !emoji(r.treasure)) return null;
  const speed = Number(r.speed), lives = Number(r.lives), winAt = Number(r.winAt);
  if (![1, 2, 3].includes(speed) || !(lives >= 1 && lives <= 5) || !(winAt >= 5 && winAt <= 50)) return null;
  const title = String(r.title || '').replace(/[<>"'&]/g, '').trim().slice(0, 28);
  if (title.length < 2) return null;
  const out = { kind: r.kind, title, player: r.player, enemy: r.enemy, treasure: r.treasure, sky: r.sky, speed, lives: Math.round(lives), winAt: Math.round(winAt) };
  if (typeof r.fits === 'boolean') out.fits = r.fits;
  return out;
}

const RECIPE_PROMPT = `You turn a child's game idea into a short JSON recipe for a small game engine. Reply with ONLY the JSON object, no prose.
Fields:
kind: the one that fits best:
  "catch" (things fall, you catch the good ones), "dodge" (things come at you, avoid them, collect treasure),
  "shooter" (you at the bottom shoot things coming down), "runner" (side-scrolling, jump over things),
  "flyer" (tap to flap through gaps, like a bird), "racer" (three lanes, swap lanes past traffic),
  "maze" (move through a maze collecting things, avoid what roams), "pop" (things pop up, tap the good ones),
  "pet" (look after a pet: feed it and play with it),
  "fight" (one big enemy with a health bar: you throw the treasure at it and dodge what it throws back; for heroes, ninjas, battles, bosses),
  "goal" (kick the treasure, a ball, past the enemy, a keeper, into a goal; for football, basketball and other ball sports),
  "dig" (tap blocks to dig up the treasure and avoid the enemy hiding under some; for block-building, mining and treasure-hunt games).
fits: true if one of those kinds really is the game the child described, false if none of them is (for example a board game or a story).
title: 2 to 4 words, fun, in the child's language.
player: ONE emoji for who the child is. enemy: ONE emoji for the bad thing. treasure: ONE emoji for the good thing.
Use the child's own things: if they say a samosa, the player is 🥟; if they say forks, the enemy is 🍴. Only invent one when they named none.
A young child often types one word, and it is the name of a game, a character, a sport or a toy they love. That is a real idea: never answer that it is not a game. Choose the kind closest to what you do in it, and emoji that look like its things (a pickaxe, blocks and gems for a block-building game; a ball and a goal for football; a spider and a city for a web-slinging hero). Put their word in the title. Set fits to true when your choice is a fair small version of it.
The idea may be in any language. Understand it, and write the title in that language.
sky: one of "space", "night", "ocean", "candy", "day", "sunset".
speed: 1, 2 or 3. lives: 1 to 5. winAt: 5 to 50.
Keep everything kind and age-appropriate for a 10-year-old; no weapons other than the game's "shoot", no gore.`;

module.exports = { KINDS, SKIES, kickerNotBall, keepLovedKind, keepTheirThings, looksLikeGame, recipeFromRules, validRecipe, titleFor, RECIPE_PROMPT };
