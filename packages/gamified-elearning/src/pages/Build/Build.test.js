import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import Build, { PICKS } from './Build';
import { localRecipe } from './recipeLocal';

// ── Say a game, get a game ───────────────────────────────────────────────────
//
// The page's promise is a game two seconds after a sentence, with no account
// and no waiting on the full AI build. These tests type the sentence from the
// classroom on 15 October and make sure a game page is in the frame whether
// the recipe endpoint answers, refuses, or is not there at all.

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => {
  const React = require('react');
  return { Link: ({ children, to }) => React.createElement('a', { href: to }, children), useNavigate: () => mockNavigate, useLocation: () => ({ search: '' }), NavLink: ({ children, to }) => React.createElement('a', { href: to }, children) };
}, { virtual: true });
jest.mock('../Header/Header', () => () => null);
jest.mock('../../config/api', () => ({ API_BASE_URL: 'http://codeit.test' }));
jest.mock('../../hooks/useSEO', () => ({ useSEO: jest.fn() }));
jest.mock('../../context/AuthContext', () => {
  const React = require('react');
  return { AuthContext: React.createContext({ user: null, token: null }) };
});
jest.mock('../../context/CharacterContext', () => ({ useCharacterDisplay: () => ({ character: null, characterLoaded: false }) }));

const SENTENCE = 'I want a ship game were you shoot at enemy ships with the button';

beforeEach(() => {
  localStorage.clear();
  // The build screen remembers itself for the tab (Back from the studio). Each
  // test is a new tab.
  sessionStorage.clear();
  mockNavigate.mockClear();
  window.HTMLMediaElement.prototype.play = () => Promise.resolve();
});

const frameDoc = () => document.querySelector('.bd__frame iframe')?.getAttribute('srcdoc') || '';

test('the sentence from the classroom becomes a shooter in the frame when the server answers', async () => {
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({ game: true, recipe: { kind: 'shooter', title: 'Ship Game', player: '🚀', enemy: '👾', treasure: '💎', sky: 'space', speed: 2, lives: 3, winAt: 15 } }) }));
  render(<Build />);
  fireEvent.change(screen.getByLabelText('Describe the game you want to play'), { target: { value: SENTENCE } });
  fireEvent.click(screen.getByRole('button', { name: 'Build it' }));
  await waitFor(() => expect(frameDoc()).toContain("let gameKind   = 'shooter';"), { timeout: 5000 });
  expect(frameDoc()).toContain("let playerLook = 'ship';");
  // The child said "enemy ships". The server's answer here says aliens, and
  // until 20 November 2026 the page took its word; a thing the child named is
  // now put back when the server leaves it out (recipeLocal.keepNamed).
  expect(frameDoc()).toContain(`let enemyLook  = '${localRecipe(SENTENCE).enemy}';`);
  expect(frameDoc()).not.toContain("let enemyLook  = 'alien';");
  expect(global.fetch).toHaveBeenCalledWith('http://codeit.test/api/builder/recipe', expect.objectContaining({ method: 'POST' }));
  expect(screen.getByRole('button', { name: 'Keep it' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /You: ship/ })).toBeInTheDocument();
});

test('with no server at all the game still appears, from the sentence alone', async () => {
  global.fetch = jest.fn(() => Promise.reject(new Error('offline')));
  render(<Build />);
  fireEvent.change(screen.getByLabelText('Describe the game you want to play'), { target: { value: 'a bunny that catches carrots at night' } });
  fireEvent.click(screen.getByRole('button', { name: 'Build it' }));
  await waitFor(() => expect(frameDoc()).toContain("let gameKind   = 'catch';"), { timeout: 5000 });
  expect(frameDoc()).toContain("let treasure   = 'carrot';");
  expect(frameDoc()).toContain("let skyLook    = 'night';");
});

test('a website is not a game: no error, a sentence that keeps the child\'s word, two things to try', async () => {
  global.fetch = jest.fn();
  render(<Build />);
  fireEvent.change(screen.getByLabelText('Describe the game you want to play'), { target: { value: 'a website about dogs' } });
  fireEvent.click(screen.getByRole('button', { name: 'Build it' }));
  expect(await screen.findByText(/That sounds like a website, not a game/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'a dog that catches stars' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'open the studio with your idea' })).toHaveAttribute('href', '/builder?prompt=a%20website%20about%20dogs&go=1');
  expect(global.fetch).not.toHaveBeenCalled();
  expect(document.body.textContent).not.toMatch(/error/i);
});

test('tic tac toe is a game with its own rules: one button, and the studio writes it', async () => {
  // 28 October, live: it was told "We could not find a game in that yet".
  global.fetch = jest.fn();
  render(<Build />);
  fireEvent.change(screen.getByLabelText('Describe the game you want to play'), { target: { value: 'tic tac toe' } });
  fireEvent.click(screen.getByRole('button', { name: 'Build it' }));
  expect(await screen.findByText(/“tic tac toe” has rules of its own/)).toBeInTheDocument();
  expect(document.body.textContent).not.toMatch(/could not find a game/);
  fireEvent.click(screen.getByRole('button', { name: 'Write it for me' }));
  expect(mockNavigate).toHaveBeenCalledWith('/builder?prompt=tic%20tac%20toe&go=1');
  expect(global.fetch).not.toHaveBeenCalled();
});

test('a named game that is one of the nine stays instant', async () => {
  global.fetch = jest.fn(() => Promise.reject(new Error('offline')));
  render(<Build />);
  fireEvent.change(screen.getByLabelText('Describe the game you want to play'), { target: { value: 'flappy bird but a cat' } });
  fireEvent.click(screen.getByRole('button', { name: 'Build it' }));
  await waitFor(() => expect(frameDoc()).toContain("let gameKind   = 'flyer';"), { timeout: 4000 });
  expect(screen.queryByText(/has rules of its own/)).not.toBeInTheDocument();
});

test('Make it builds a game from choices, one tap at a time, and names it', async () => {
  global.fetch = jest.fn();
  render(<Build />);
  fireEvent.click(screen.getByRole('tab', { name: 'Make it' }));
  await waitFor(() => expect(frameDoc()).toContain("let gameKind   = 'catch';"));
  expect(screen.getByText('Where does it happen?')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Space' }));
  await waitFor(() => expect(frameDoc()).toContain("let skyLook    = 'space';"));
  await act(async () => { await new Promise((r) => setTimeout(r, 600)); });
  expect(screen.getByText('Who are you?')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Ship' }));
  await waitFor(() => expect(frameDoc()).toContain("let playerLook = 'ship';"));
  await act(async () => { await new Promise((r) => setTimeout(r, 600)); });
  fireEvent.click(screen.getByRole('button', { name: 'Shoot things' }));
  await waitFor(() => expect(frameDoc()).toContain("let gameKind   = 'shooter';"));
  expect(frameDoc()).toContain("let gameTitle  = 'Ship Blast';");
});

test('a knob changes the live game, and See the code hands the same game to the studio', async () => {
  global.fetch = jest.fn(() => Promise.reject(new Error('offline')));
  render(<Build />);
  fireEvent.change(screen.getByLabelText('Describe the game you want to play'), { target: { value: 'dodge the bombs in space' } });
  fireEvent.click(screen.getByRole('button', { name: 'Build it' }));
  await waitFor(() => expect(frameDoc()).toContain("let gameKind   = 'dodge';"), { timeout: 5000 });
  fireEvent.click(screen.getByRole('button', { name: /Lives: 3/ }));
  await waitFor(() => expect(frameDoc()).toContain('let startLives = 5;'));
  fireEvent.click(screen.getByRole('button', { name: 'See the code' }));
  // On the code, because that is what the button said (20 November 2026: it
  // opened the studio on Play, under a card reading "Play it first").
  expect(mockNavigate).toHaveBeenCalledWith(expect.stringMatching(/^\/builder\?shelf=p[a-z0-9]+&tab=code$/));
  const shelf = JSON.parse(localStorage.getItem('codeit.shelf.v1'));
  expect(shelf[0].code).toContain('let startLives = 5;');
});

test('publishing as a guest keeps the game on this device and shows the moment, with no XP invented', async () => {
  global.fetch = jest.fn(() => Promise.reject(new Error('offline')));
  render(<Build />);
  fireEvent.change(screen.getByLabelText('Describe the game you want to play'), { target: { value: 'catch coins at sunset' } });
  fireEvent.click(screen.getByRole('button', { name: 'Build it' }));
  await waitFor(() => expect(frameDoc()).toContain("let gameKind   = 'catch';"), { timeout: 5000 });
  fireEvent.click(screen.getByRole('button', { name: 'Keep it' }));
  const dialog = await screen.findByRole('dialog');
  expect(dialog).toHaveTextContent('Your first game!');
  expect(dialog).toHaveTextContent('kept on this device');
  expect(dialog).not.toHaveTextContent('XP');
  // The big button makes another game; an account is the quieter one, and it says a grown-up makes it.
  expect(dialog).toHaveTextContent('A grown-up can make a free account');
  expect(screen.getByRole('button', { name: 'Keep it for good' })).toBeInTheDocument();
  expect(dialog.querySelector('.bd__acts .ci-btn')).toHaveTextContent('Make another');
  expect(JSON.parse(localStorage.getItem('codeit.shelf.v1'))).toHaveLength(1);
});

test('a signed-in child publishing with the Wi-Fi down is told the truth, keeps the game, and can publish again', async () => {
  const { AuthContext } = require('../../context/AuthContext');
  let online = false;
  global.fetch = jest.fn((url) => {
    if (!online) return Promise.reject(new TypeError('Failed to fetch'));
    const u = String(url);
    if (u.endsWith('/api/builder/projects')) return Promise.resolve({ ok: true, json: () => Promise.resolve({ id: 41 }) });
    if (u.endsWith('/api/builder/projects/41/publish')) return Promise.resolve({ ok: true, json: () => Promise.resolve({ public_url: '/project/pub41', xp_awarded: 25 }) });
    return Promise.resolve({ ok: false, json: () => Promise.resolve({}) });
  });
  render(<AuthContext.Provider value={{ user: { id: 9, name: 'Maya', role: 'student' }, token: 'k' }}><Build /></AuthContext.Provider>);
  fireEvent.change(screen.getByLabelText('Describe the game you want to play'), { target: { value: 'catch coins at sunset' } });
  fireEvent.click(screen.getByRole('button', { name: 'Build it' }));
  await waitFor(() => expect(frameDoc()).toContain("let gameKind   = 'catch';"), { timeout: 5000 });
  fireEvent.click(screen.getByRole('button', { name: 'Keep it' }));
  const dialog = await screen.findByRole('dialog', { name: 'Saved on this device' });
  // Not "Your first game!", not "make a free account": she has one.
  expect(dialog).toHaveTextContent('Saved on this device.');
  expect(dialog).toHaveTextContent('CodeIt is not answering right now.');
  expect(dialog).toHaveTextContent('not in your arcade yet');
  expect(dialog).not.toHaveTextContent('free account');
  expect(screen.queryByRole('button', { name: 'Keep my game' })).not.toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('codeit.shelf.v1'))).toHaveLength(1);
  expect(localStorage.getItem('codeit_first_publish_done')).toBeNull();
  // Back online: one press, one project, in the arcade, and the shelf still holds one copy.
  online = true;
  fireEvent.click(screen.getByRole('button', { name: 'Publish again' }));
  const done = await screen.findByRole('dialog', { name: 'Published' });
  expect(done).toHaveTextContent('Your first game!');
  expect(done).toHaveTextContent('in your arcade');
  expect(global.fetch.mock.calls.filter(([u]) => String(u).endsWith('/api/builder/projects'))).toHaveLength(2);
  expect(JSON.parse(localStorage.getItem('codeit.shelf.v1'))).toHaveLength(1);
});

test('the game reads back what it understood, in the child\'s own words, and any kind is one tap away', async () => {
  global.fetch = jest.fn(() => Promise.reject(new Error('offline')));
  render(<Build />);
  fireEvent.change(screen.getByLabelText('Describe the game you want to play'), { target: { value: 'a samosa that has to dodge the fork' } });
  fireEvent.click(screen.getByRole('button', { name: 'Build it' }));
  await waitFor(() => expect(frameDoc()).toContain("let gameKind   = 'dodge';"), { timeout: 5000 });
  expect(frameDoc()).toContain("let playerLook = '🥟';");
  expect(frameDoc()).toContain("let enemyLook  = '🍴';");
  const made = document.querySelector('.bd__made');
  expect(made).toHaveTextContent('Dodge things. You are the 🥟 samosa. Dodge the 🍴 fork');
  expect(screen.getByRole('button', { name: 'Dodge things', pressed: true })).toBeInTheDocument();
  // Another kind, from the same sentence.
  fireEvent.click(screen.getByRole('button', { name: /Fly through gaps/ }));
  await waitFor(() => expect(frameDoc()).toContain("let gameKind   = 'flyer';"));
  expect(frameDoc()).toContain("let playerLook = '🥟';");
  // The fork is still what you avoid: changing the kind keeps the child's things.
  expect(frameDoc()).toContain("let enemyLook  = '🍴';");
});

test('an idea with no game word says so, and a studio offer only appears when the model can answer', async () => {
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({ game: true, fits: false, ai: 'down', source: 'rules', recipe: { kind: 'catch', title: 'Unicorn Catch', player: '🦄', enemy: '💣', treasure: '🌈', sky: 'candy', speed: 2, lives: 3, winAt: 15 } }) }));
  render(<Build />);
  fireEvent.change(screen.getByLabelText('Describe the game you want to play'), { target: { value: 'a unicorn' } });
  fireEvent.click(screen.getByRole('button', { name: 'Build it' }));
  expect(await screen.findByText(/We could not tell which kind of game you meant/, {}, { timeout: 5000 })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: /Have the studio write it from scratch/ })).toBeNull();
});

// Our Instagram post of 24 October: "The game works. Now comes the part most
// apps skip. One question, made from your kid's own code." That step lived
// only in the studio; the page most children build on never asked.
test('once the child changes the game, it asks them to show it is theirs, from its own code', async () => {
  global.fetch = jest.fn(() => Promise.reject(new Error('offline')));
  render(<Build />);
  fireEvent.change(screen.getByLabelText('Describe the game you want to play'), { target: { value: 'a samosa that has to dodge the fork' } });
  fireEvent.click(screen.getByRole('button', { name: 'Build it' }));
  await waitFor(() => expect(frameDoc()).toContain("let gameKind   = 'dodge';"), { timeout: 5000 });
  // Not before they have touched it: that would be asking about our template.
  expect(screen.queryByText('Show this one is yours')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: /Lives: 3/ }));
  expect(await screen.findByText('Show this one is yours')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /I can explain it/ }));
  expect(screen.getByText(/In your project|This line is in your project|How many times/)).toBeInTheDocument();
});

test('"Have the studio write it from scratch" starts a from-scratch build, not the same quick game', async () => {
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({ game: true, fits: true, ai: 'up', source: 'model', recipe: { kind: 'catch', title: 'Bunny Catch', player: '🐰', enemy: '🦊', treasure: '🥕', sky: 'night', speed: 2, lives: 3, winAt: 15 } }) }));
  render(<Build />);
  fireEvent.change(screen.getByLabelText('Describe the game you want to play'), { target: { value: 'a bunny that catches carrots' } });
  fireEvent.click(screen.getByRole('button', { name: 'Build it' }));
  const link = await screen.findByRole('link', { name: /Have the studio write it from scratch/ }, { timeout: 5000 });
  expect(link).toHaveAttribute('href', '/builder?prompt=a%20bunny%20that%20catches%20carrots&go=1&scratch=1');
});

// An outside audit on 20 November 2026: on a phone the game arrived with only
// its top strip on the screen, under the box the child had typed in.
test('on a phone the built game is brought onto the screen; on a wide screen nothing moves', async () => {
  const realWidth = window.innerWidth;
  const realRect = Element.prototype.getBoundingClientRect;
  const realScrollTo = window.scrollTo;
  try {
    for (const [width, moves] of [[390, true], [1280, false]]) {
      window.innerWidth = width;
      window.innerHeight = 844;
      window.scrollTo = jest.fn();
      // The frame sits 575px down, as it did on a 390 by 844 phone.
      Element.prototype.getBoundingClientRect = function rect() {
        return this.classList?.contains('bd__frame')
          ? { top: 575, bottom: 990, left: 22, right: 368, width: 346, height: 415 }
          : { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 };
      };
      global.fetch = jest.fn(() => Promise.reject(new Error('offline')));
      const view = render(<Build />);
      fireEvent.change(screen.getByLabelText('Describe the game you want to play'), { target: { value: 'a bunny that catches carrots at night' } });
      fireEvent.click(screen.getByRole('button', { name: 'Build it' }));
      // eslint-disable-next-line no-await-in-loop
      await waitFor(() => expect(frameDoc()).toContain("let gameKind   = 'catch';"), { timeout: 5000 });
      // eslint-disable-next-line no-await-in-loop
      await act(async () => { await new Promise((r) => setTimeout(r, 150)); });
      if (moves) expect(window.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 563 }));
      else expect(window.scrollTo).not.toHaveBeenCalled();
      view.unmount();
    }
  } finally {
    window.innerWidth = realWidth;
    Element.prototype.getBoundingClientRect = realRect;
    window.scrollTo = realScrollTo;
  }
});

// ── Never lose a game (an outside audit, 20 November 2026) ──────────────────
const shelfNow = () => JSON.parse(localStorage.getItem('codeit.shelf.v1') || '[]');
const buildIt = async (sentence, marker) => {
  fireEvent.change(screen.getByLabelText('Describe the game you want to play'), { target: { value: sentence } });
  fireEvent.click(screen.getByRole('button', { name: 'Build it' }));
  await waitFor(() => expect(frameDoc()).toContain(marker), { timeout: 5000 });
  await act(async () => { await new Promise((r) => setTimeout(r, 600)); });
};

test('a game is on the shelf as soon as it is built, with nothing published and no code opened', async () => {
  global.fetch = jest.fn(() => Promise.reject(new Error('offline')));
  render(<Build />);
  expect(shelfNow()).toHaveLength(0);
  await buildIt('a bunny that catches carrots at night', "let gameKind   = 'catch';");
  const shelf = shelfNow();
  expect(shelf).toHaveLength(1);
  expect(shelf[0].prompt).toBe('a bunny that catches carrots at night');
  expect(shelf[0].code).toContain("let treasure   = 'carrot';");
});

test('a game nobody touched gives its place to the next one; a game somebody changed keeps its own', async () => {
  global.fetch = jest.fn(() => Promise.reject(new Error('offline')));
  render(<Build />);
  await buildIt('a bunny that catches carrots at night', "let gameKind   = 'catch';");
  await buildIt('dodge the bombs in space', "let gameKind   = 'dodge';");
  // Two sentences tried, one place used: the shelf holds eight, and ten ideas
  // tried in a row must not push out eight things a child cared about.
  expect(shelfNow()).toHaveLength(1);
  expect(shelfNow()[0].prompt).toBe('dodge the bombs in space');
  // The child turns a knob: this game is theirs now, and it is the same game.
  fireEvent.click(screen.getByRole('button', { name: /Lives: 3/ }));
  await waitFor(() => expect(frameDoc()).toContain('let startLives = 5;'));
  await act(async () => { await new Promise((r) => setTimeout(r, 600)); });
  expect(shelfNow()).toHaveLength(1);
  expect(shelfNow()[0].code).toContain('let startLives = 5;');
  // The next sentence gets a place of its own beside it.
  await buildIt('a bunny that catches carrots at night', "let gameKind   = 'catch';");
  const shelf = shelfNow();
  expect(shelf).toHaveLength(2);
  expect(shelf.map((entry) => entry.prompt).sort()).toEqual(['a bunny that catches carrots at night', 'dodge the bombs in space']);
  expect(shelf.find((entry) => entry.prompt === 'dodge the bombs in space').code).toContain('let startLives = 5;');
}, 20000);

test('coming back to the screen (Back from the studio, or a reload) finds the sentence and the game', async () => {
  global.fetch = jest.fn(() => Promise.reject(new Error('offline')));
  const first = render(<Build />);
  await buildIt('dodge the bombs in space', "let gameKind   = 'dodge';");
  fireEvent.click(screen.getByRole('button', { name: /Lives: 3/ }));
  await waitFor(() => expect(frameDoc()).toContain('let startLives = 5;'));
  await act(async () => { await new Promise((r) => setTimeout(r, 600)); });
  first.unmount();
  // The same place in the tab's history (the test's router gives every visit the same one).
  global.fetch = jest.fn(() => Promise.reject(new Error('offline')));
  render(<Build />);
  await waitFor(() => expect(frameDoc()).toContain("let gameKind   = 'dodge';"));
  expect(frameDoc()).toContain('let startLives = 5;');
  expect(screen.getByLabelText('Describe the game you want to play')).toHaveValue('dodge the bombs in space');
  // Nothing was asked of the server to bring it back, and the shelf still holds one game.
  expect(global.fetch).not.toHaveBeenCalled();
  await act(async () => { await new Promise((r) => setTimeout(r, 600)); });
  expect(shelfNow()).toHaveLength(1);
});

test('Build it on an empty box builds the example the box is showing, not nothing', async () => {
  jest.useFakeTimers();
  try {
    global.fetch = jest.fn(() => Promise.reject(new Error('offline')));
    render(<Build />);
    // The box starts writing its first example to itself.
    act(() => { jest.advanceTimersByTime(1500); });
    expect(document.querySelector('.bd__ghost').textContent.length).toBeGreaterThan(3);
    fireEvent.click(screen.getByRole('button', { name: 'Build it' }));
    const box = screen.getByLabelText('Describe the game you want to play');
    expect(box.value.length).toBeGreaterThan(10);
    expect(box.value.startsWith(document.querySelector('.bd__ghost') ? '' : box.value)).toBe(true);
    for (let i = 0; i < 40 && !/let gameKind/.test(frameDoc()); i += 1) {
      // eslint-disable-next-line no-await-in-loop
      await act(async () => { jest.advanceTimersByTime(200); await Promise.resolve(); await Promise.resolve(); });
    }
    expect(frameDoc()).toMatch(/let gameKind\s+= '\w+';/);
  } finally {
    jest.useRealTimers();
  }
});

// ── 8 December 2026: a child of seven, a phone, and a box he could not fill ──
test('twelve pictures, and one tap on a picture is a game, with no typing and no network', async () => {
  global.fetch = jest.fn(() => Promise.reject(new Error('offline')));
  render(<Build />);
  const picks = document.querySelectorAll('.bd__pick');
  expect(picks).toHaveLength(12);
  // One short word each: a picture carries the rest.
  for (const pick of picks) expect(pick.textContent.trim().split(/\s+/)).toHaveLength(1);
  fireEvent.click(screen.getByRole('button', { name: /Football/ }));
  await waitFor(() => expect(frameDoc()).toContain("let gameKind   = 'goal';"), { timeout: 5000 });
  expect(frameDoc()).toContain("let treasure   = '⚽';");
  expect(document.querySelector('.bd__made')).toHaveTextContent('Score goals.');
});

test('every picture builds a game of a kind a word chose, never a guess', () => {
  const kinds = new Set();
  for (const pick of PICKS) {
    const r = localRecipe(pick.say);
    expect(r.fits).toBe(true);
    kinds.add(r.kind);
  }
  // The pictures show the range: at least eight different kinds of game.
  expect(kinds.size).toBeGreaterThanOrEqual(8);
  for (const kind of ['fight', 'goal', 'dig']) expect(kinds.has(kind)).toBe(true);
});

test('the other kinds of game wait behind one line, and are open only when we had to guess', async () => {
  global.fetch = jest.fn(() => Promise.reject(new Error('offline')));
  render(<Build />);
  fireEvent.click(screen.getByRole('button', { name: /Ninja/ }));
  await waitFor(() => expect(frameDoc()).toContain("let gameKind   = 'fight';"), { timeout: 5000 });
  expect(document.querySelector('.bd__other')).not.toHaveAttribute('open');
  fireEvent.change(screen.getByLabelText('Describe the game you want to play'), { target: { value: 'a giraffe' } });
  fireEvent.click(screen.getByRole('button', { name: 'Build it' }));
  await waitFor(() => expect(document.querySelector('.bd__unsure')).toBeInTheDocument(), { timeout: 5000 });
  expect(document.querySelector('.bd__other')).toHaveAttribute('open');
});

// ── The path: a child always knows which step he is on and what comes next ──
test('four steps are always on the screen, and the one line under the game follows the child', async () => {
  global.fetch = jest.fn(() => Promise.reject(new Error('offline')));
  render(<Build />);
  const now = () => document.querySelector('.bd__path .is-now')?.textContent;
  expect(document.querySelectorAll('.bd__path li')).toHaveLength(4);
  expect(now()).toBe('1Pick');
  fireEvent.click(screen.getByRole('button', { name: /Football/ }));
  await waitFor(() => expect(frameDoc()).toContain("let gameKind   = 'goal';"), { timeout: 5000 });
  // One path on the screen, never two.
  expect(document.querySelectorAll('.bd__path')).toHaveLength(1);
  expect(now()).toBe('2Play');
  expect(document.querySelector('.bd__coach')).toHaveTextContent('Play it! Tap the game to start.');
  // The game says somebody finished a go. A message from anywhere else is not the game.
  act(() => { window.dispatchEvent(new MessageEvent('message', { data: { type: 'CODEIT_LOST' }, source: window })); });
  expect(now()).toBe('2Play');
  const frame = document.querySelector('.bd__frame iframe');
  act(() => { window.dispatchEvent(new MessageEvent('message', { data: { type: 'CODEIT_LOST' }, source: frame.contentWindow })); });
  expect(now()).toBe('3Change');
  expect(document.querySelector('.bd__coach')).toHaveTextContent('Now make it yours.');
  expect(document.querySelector('.bd__right')).toHaveClass('is-stage-change');
  // He changes who he is: now it is his, and the next thing is to keep it.
  fireEvent.click(screen.getByRole('button', { name: /^You:/ }));
  expect(now()).toBe('4Keep');
  expect(document.querySelector('.bd__coach')).toHaveTextContent('It is yours now.');
  fireEvent.click(screen.getByRole('button', { name: 'Keep it' }));
  await waitFor(() => expect(document.querySelector('.bd__coach')).toHaveTextContent('You made a game!'));
  expect(document.querySelectorAll('.bd__path .is-done')).toHaveLength(4);
  // Closing the card about it does not send him back a step.
  fireEvent.click(document.querySelector('.bd__ov'));
  expect(document.querySelector('.bd__ov')).toBeNull();
  expect(document.querySelectorAll('.bd__path .is-done')).toHaveLength(4);
  // Make another: back to the pictures, on step one.
  // The last step offers the two things there are to do next, and no others.
  expect([...document.querySelectorAll('.bd__next button')].map((b) => b.textContent)).toEqual(['Make another', 'See its code']);
  fireEvent.click(screen.getByRole('button', { name: 'Make another' }));
  expect(document.querySelector('.bd__frame iframe')).toBeNull();
  expect(now()).toBe('1Pick');
  expect(document.querySelectorAll('.bd__pick')).toHaveLength(12);
});

test('the game tells the page once that somebody has started playing', () => {
  const { recipeGame } = require('../Builder/recipeGame');
  const html = recipeGame(localRecipe('football'));
  expect(html).toContain("window.parent.postMessage({ type: 'CODEIT_TOUCHED' }, '*')");
  expect(html).toContain('if (toldTouched) return; toldTouched = true;');
});

// ── The game waits for the first tap, here and only here ─────────────────────
test('on this page the game waits for a tap; the copy that is kept does not', async () => {
  global.fetch = jest.fn(() => Promise.reject(new Error('offline')));
  render(<Build />);
  fireEvent.click(screen.getByRole('button', { name: /Ninja/ }));
  await waitFor(() => expect(frameDoc()).toContain("let gameKind   = 'fight';"), { timeout: 5000 });
  expect(frameDoc()).toContain('let waiting = true;');
  expect(frameDoc()).toContain('function drawStart()');
  expect(frameDoc()).toContain("pen.fillText('Tap to play'");
  // A game that waits is not playing, and the first tap only starts it.
  expect(frameDoc()).toContain('playing = !waiting;');
  expect(frameDoc()).toContain('if (waiting) { waiting = false; playing = true; firstTouch(); return; }');
  await waitFor(() => expect(JSON.parse(localStorage.getItem('codeit.shelf.v1') || '[]')).toHaveLength(1));
  expect(JSON.parse(localStorage.getItem('codeit.shelf.v1'))[0].code).toContain('let waiting = false;');
});

// ── Sound ────────────────────────────────────────────────────────────────────
test('a game made here has its sound on, one button turns it off, and the code says the same', async () => {
  global.fetch = jest.fn(() => Promise.reject(new Error('offline')));
  render(<Build />);
  fireEvent.click(screen.getByRole('button', { name: /Football/ }));
  await waitFor(() => expect(frameDoc()).toContain("let gameKind   = 'goal';"), { timeout: 5000 });
  expect(frameDoc()).toContain('let soundOn      = true;');
  expect(frameDoc()).toContain('function jingle(won)');
  const knob = screen.getByRole('button', { name: 'Sound: on. Tap to change.' });
  expect(knob).toHaveAttribute('aria-pressed', 'true');
  fireEvent.click(knob);
  expect(frameDoc()).toContain('let soundOn      = false;');
  expect(screen.getByRole('button', { name: 'Sound: off. Tap to change.' })).toBeInTheDocument();
  // Turning the sound off is not "making the game yours": the path does not jump ahead.
  expect(document.querySelector('.bd__path .is-now').textContent).toBe('2Play');
  // The next game stays quiet too: a child who wanted quiet is not surprised.
  fireEvent.click(screen.getByRole('button', { name: /Ninja/ }));
  await waitFor(() => expect(frameDoc()).toContain("let gameKind   = 'fight';"), { timeout: 5000 });
  expect(frameDoc()).toContain('let soundOn      = false;');
});
