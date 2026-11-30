import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import Join, { nameWithInitial, tidyCode, whenJoined } from './Join';
import Teach, { ago, roomNumbers, spaceCode } from './Teach';

// ── Join and Teach ──────────────────────────────────────────────────────────
//
// A child types the code as read out (any case, with a space) and a first
// name, and lands on Home signed in. A teacher makes a class and gets its
// code; the board shows the room; a site without the tables says so.

const mockNavigate = jest.fn();
let mockParams = {};
let mockSearch = '';
jest.mock('react-router-dom', () => {
  const React = require('react');
  return {
    Link: ({ children, to, state, ...props }) => React.createElement('a', { href: to, ...props }, children),
    useNavigate: () => mockNavigate,
    useParams: () => mockParams,
    useLocation: () => ({ search: mockSearch, pathname: '/join' }),
  };
}, { virtual: true });
jest.mock('../Header/Header', () => () => null);
jest.mock('../../config/api', () => ({ API_BASE_URL: 'http://codeit.test' }));
jest.mock('../../hooks/useSEO', () => ({ useSEO: jest.fn() }));
jest.mock('../../context/AuthContext', () => {
  const React = require('react');
  return { AuthContext: React.createContext({ user: null, token: null, login: () => {} }) };
});
const { AuthContext } = require('../../context/AuthContext');

const login = jest.fn();
const mount = (el, auth = { user: null, token: null, login }) => render(<AuthContext.Provider value={auth}>{el}</AuthContext.Provider>);

beforeEach(() => { mockNavigate.mockClear(); login.mockClear(); mockParams = {}; mockSearch = ''; });

test('the room\'s three numbers: building, with a game, and stuck after ten minutes without one', () => {
  const now = Date.now();
  const m = (name, games, minutesAgo) => ({ name, games, joinedAt: new Date(now - minutesAgo * 60000).toISOString() });
  const n = roomNumbers([m('Maya', 2, 30), m('Leo', 0, 3), m('Sam', 0, 12), m('Noor', 0, 40)], now);
  expect(n.made).toBe(1);
  expect(n.building).toBe(1);
  expect(n.stuck.map((x) => x.name)).toEqual(['Sam', 'Noor']);
});

test('the helpers: codes are tidied and spaced, time reads in classroom words', () => {
  expect(tidyCode(' rocket-42 ')).toBe('ROCKET42');
  expect(spaceCode('ROCKET42')).toBe('ROCKET 42');
  expect(ago(new Date(Date.now() - 5 * 60000).toISOString())).toBe('5 min ago');
  expect(ago(new Date(Date.now() - 3 * 3600000).toISOString())).toBe('3 h ago');
});

test('a child joins with the code and a first name and is signed in on Home', async () => {
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 201, json: () => Promise.resolve({ joined: true, token: 'tok', user: { id: 9, name: 'Maya' }, class: { code: 'ROCKET42', name: 'Year 5' } }) }));
  mount(<Join />);
  const join = screen.getByRole('button', { name: 'Join' });
  expect(join).toBeDisabled();
  fireEvent.change(screen.getByLabelText('Class code'), { target: { value: 'rocket 42' } });
  expect(screen.getByLabelText('Class code')).toHaveValue('ROCKET42');
  fireEvent.change(screen.getByLabelText('Your first name'), { target: { value: 'Maya' } });
  expect(join).not.toBeDisabled();
  fireEvent.click(join);
  await waitFor(() => expect(login).toHaveBeenCalledWith({ user: { id: 9, name: 'Maya' }, token: 'tok' }));
  expect(global.fetch.mock.calls[0][0]).toBe('http://codeit.test/api/class/ROCKET42/join');
  expect(JSON.parse(global.fetch.mock.calls[0][1].body)).toEqual({ first_name: 'Maya' });
  expect(mockNavigate).toHaveBeenCalledWith('/home', expect.objectContaining({ replace: true }));
});

test('a wrong code shows the server\'s words and nobody is signed in', async () => {
  global.fetch = jest.fn(() => Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({ error: 'No class has that code. Check it on the board.' }) }));
  mockSearch = '?code=zzzz22';
  mount(<Join />);
  expect(screen.getByLabelText('Class code')).toHaveValue('ZZZZ22');
  fireEvent.change(screen.getByLabelText('Your first name'), { target: { value: 'Leo' } });
  fireEvent.click(screen.getByRole('button', { name: 'Join' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('No class has that code. Check it on the board.');
  expect(login).not.toHaveBeenCalled();
  expect(mockNavigate).not.toHaveBeenCalled();
});

test('a signed-in child joins as themselves with no name box', async () => {
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ joined: true, existing: true, class: { code: 'ROCKET42', name: 'Year 5' } }) }));
  mount(<Join />, { user: { name: 'Sam' }, token: 't', login });
  expect(screen.queryByLabelText('Your first name')).toBeNull();
  expect(screen.getByText('Sam')).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Class code'), { target: { value: 'ROCKET42' } });
  fireEvent.click(screen.getByRole('button', { name: 'Join' }));
  await waitFor(() => expect(mockNavigate).toHaveBeenCalled());
  expect(global.fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer t');
  expect(login).not.toHaveBeenCalled();
});

test('a teacher makes a class and is taken to its board', async () => {
  global.fetch = jest.fn((url, init) => {
    if (String(url).endsWith('/api/class/mine')) return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ ready: true, classes: [{ code: 'PANDA77', name: 'Room 12', members: 3 }] }) });
    if (init?.method === 'POST') return Promise.resolve({ ok: true, status: 201, json: () => Promise.resolve({ class: { code: 'ROCKET42', name: 'Year 5', members: 0 } }) });
    return Promise.resolve({ ok: false, status: 500, json: () => Promise.resolve({}) });
  });
  mount(<Teach />, { user: { name: 'Mr Q' }, token: 't', login });
  expect(await screen.findByText('PANDA 77')).toBeInTheDocument();
  expect(screen.getByText('3 children')).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Class name'), { target: { value: 'Year 5' } });
  fireEvent.click(screen.getByRole('button', { name: 'Make the class' }));
  await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/teach/ROCKET42'));
});

test('a guest on /teach is asked to sign in and comes back here', () => {
  mount(<Teach />);
  expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
  expect(screen.getByText(/Make a class\. Read out the code\./)).toBeInTheDocument();
  // What a class looks like, before signing in: an example board, the four
  // steps, and the first six real lesson plans.
  expect(screen.getByLabelText('Example of the projector board')).toHaveTextContent('ROCKET 42');
  expect(document.querySelectorAll('.tl__board .ex__card')).toHaveLength(4);
  expect(document.querySelectorAll('.tl__board a')).toHaveLength(0);
  expect(document.querySelectorAll('.tl__step')).toHaveLength(4);
  const plans = screen.getAllByRole('link').filter((a) => /^\/teach\/plans\//.test(a.getAttribute('href')));
  expect(plans).toHaveLength(6);
  expect(screen.getByRole('link', { name: 'All twelve' })).toHaveAttribute('href', '/teach/plans');
});

test('the board shows the code big, every child, and plays a published game on the stage', async () => {
  mockParams = { code: 'rocket42' };
  global.fetch = jest.fn((url) => {
    if (String(url).endsWith('/api/class/ROCKET42')) {
      return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ ready: true, owner: true, class: { code: 'ROCKET42', name: 'Year 5' }, members: [
        { id: 1, name: 'Maya', games: 2, plays: 3, joinedAt: new Date(Date.now() - 20 * 60000).toISOString(), newest: { title: 'Ship Game', publicId: 'pub1', createdAt: new Date().toISOString() } },
        { id: 2, name: 'Leo', games: 0, plays: 0, joinedAt: new Date(Date.now() - 20 * 60000).toISOString(), newest: null },
      ] }) });
    }
    if (String(url).endsWith('/api/builder/pub/pub1')) return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ project: { generated_code: '<!DOCTYPE html><html><body>ship</body></html>' } }) });
    return Promise.resolve({ ok: false, status: 500, json: () => Promise.resolve({}) });
  });
  mount(<Teach />, { user: { name: 'Mr Q' }, token: 't', login });
  // The code is on the board big, and once more in the teacher's line about getting back in.
  expect(await screen.findByLabelText('Class code ROCKET42')).toHaveTextContent('ROCKET 42');
  expect(screen.getByText('Maya')).toBeInTheDocument();
  expect(screen.getByText('2 games')).toBeInTheDocument();
  expect(screen.getByText('Joined')).toBeInTheDocument();
  expect(screen.getByText(/2 children in\. 2 games made\./)).toBeInTheDocument();
  expect(screen.getByText('stuck: Leo')).toBeInTheDocument();
  // At the teacher's desk a tile opens the child's work; on the projector it plays.
  expect(screen.getByRole('link', { name: /Maya/ })).toHaveAttribute('href', '/teach/ROCKET42/1');
  fireEvent.click(screen.getByRole('button', { name: 'Projector' }));
  expect(document.body.classList.contains('cl-projector')).toBe(true);
  expect(screen.getByRole('button', { name: 'Leave projector' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /Maya/ }));
  await waitFor(() => expect(document.querySelector('.cl__stage iframe')).not.toBeNull());
});

test('a teacher opens one child: the sentences they typed, their games, their powers, what is next', async () => {
  mockParams = { code: 'ROCKET42', kid: '1' };
  global.fetch = jest.fn((url) => {
    if (String(url).endsWith('/api/class/ROCKET42/student/1')) {
      return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ ready: true, class: { code: 'ROCKET42', name: 'Year 5' }, student: { id: 1, name: 'Maya', joinedAt: new Date(Date.now() - 30 * 60000).toISOString() },
        games: [{ id: 9, title: 'Ship Game', prompt: 'a ship that shoots asteroids', publicId: 'pub9', plays: 4, createdAt: new Date().toISOString() }, { id: 8, title: 'Catch', prompt: '', publicId: null, plays: 0, createdAt: new Date().toISOString() }],
        newestCode: '<!DOCTYPE html><html><body>ship</body></html>', done: ['numbers'], powers: [{ n: 1, slug: 'numbers', name: 'Numbers', does: 'change how fast', state: 'done' }, { n: 2, slug: 'words', name: 'Words', does: 'name things', state: 'next' }] }) });
    }
    return Promise.resolve({ ok: false, status: 500, json: () => Promise.resolve({}) });
  });
  mount(<Teach />, { user: { name: 'Mr Q' }, token: 't', login });
  expect(await screen.findByText('Maya')).toBeInTheDocument();
  expect(screen.getByText('What Maya typed')).toBeInTheDocument();
  expect(screen.getByText('a ship that shoots asteroids')).toBeInTheDocument();
  expect(screen.getByText('Started from a game, no sentence.')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Play' })).toHaveAttribute('href', '/project/pub9');
  expect(screen.getByText('Not published')).toBeInTheDocument();
  expect(screen.getByText(/Next for Maya:/)).toHaveTextContent('Next for Maya: Words, name things.');
  for (const plan of screen.getAllByRole('link', { name: 'The lesson plan' })) expect(plan).toHaveAttribute('href', '/teach/plans/words');
  expect(screen.getByText('Try next with Maya')).toBeInTheDocument();
  expect(screen.getByText('Ideas to suggest')).toBeInTheDocument();
  expect(document.querySelector('.st__frame iframe').getAttribute('srcdoc')).toContain('ship');
  expect(global.fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer t');
});

test('a child with no game gets a sentence to say together, and a child cannot open the teacher view', async () => {
  mockParams = { code: 'ROCKET42', kid: '2' };
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ ready: true, class: { code: 'ROCKET42', name: 'Year 5' }, student: { id: 2, name: 'Leo', joinedAt: new Date(Date.now() - 15 * 60000).toISOString() }, games: [], done: [], powers: [{ n: 1, slug: 'numbers', name: 'Numbers', does: 'change how fast', state: 'next' }] }) }));
  const first = mount(<Teach />, { user: { name: 'Mr Q' }, token: 't', login });
  expect(await screen.findByText('No game yet')).toBeInTheDocument();
  expect(screen.getAllByText('a rocket that dodges comets and goes really fast').length).toBeGreaterThan(0);
  first.unmount();
  global.fetch = jest.fn(() => Promise.resolve({ ok: false, status: 403, json: () => Promise.resolve({}) }));
  mount(<Teach />, { user: { name: 'Maya', role: 'student' }, token: 'k', login });
  expect(await screen.findByText("This is the teacher's page.")).toBeInTheDocument();
});

test('before the tables exist the board says so instead of breaking', async () => {
  mockParams = { code: 'ROCKET42' };
  global.fetch = jest.fn(() => Promise.resolve({ ok: false, status: 503, json: () => Promise.resolve({ ready: false }) }));
  mount(<Teach />, { user: { name: 'Mr Q' }, token: 't', login });
  expect(await screen.findByText('Not switched on here yet.')).toBeInTheDocument();
});

// ── When the school Wi-Fi drops ─────────────────────────────────────────────
const down = () => Promise.reject(new TypeError('Failed to fetch'));

test('offline, a teacher still sees the class codes this device last saw, and is not told they have none', async () => {
  localStorage.clear();
  const { saveClasses, readSavedClasses } = require('./Teach');
  saveClasses(localStorage, 7, [{ code: 'PANDA77', name: 'Room 12', members: 3 }], new Date(Date.now() - 2 * 3600000).toISOString());
  expect(readSavedClasses(localStorage, 7).classes[0].code).toBe('PANDA77');
  global.fetch = jest.fn(down);
  mount(<Teach />, { user: { user_id: 7, name: 'Mr Q' }, token: 't', login });
  expect(await screen.findByText('Your class codes, saved on this device.')).toBeInTheDocument();
  expect(screen.getByText('PANDA 77')).toBeInTheDocument();
  expect(screen.getByText(/Saved 2 h ago\. Read them out as normal/)).toBeInTheDocument();
  expect(screen.queryByText(/No classes yet/)).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Try again now' })).toBeInTheDocument();
});

test('offline with nothing saved, the teacher hears that the classes are safe, not that there are none', async () => {
  localStorage.clear();
  global.fetch = jest.fn(() => Promise.resolve({ ok: false, status: 502, json: () => Promise.reject(new Error('not json')) }));
  mount(<Teach />, { user: { user_id: 8, name: 'Ms R' }, token: 't', login });
  expect(await screen.findByText('Your classes cannot load right now.')).toBeInTheDocument();
  expect(screen.getByText(/Your classes are safe/)).toBeInTheDocument();
  expect(screen.queryByText(/No classes yet/)).not.toBeInTheDocument();
  expect(screen.queryByText('Not switched on here yet.')).not.toBeInTheDocument();
});

test('a board that cannot load still shows the code big for the room, and comes back by itself', async () => {
  mockParams = { code: 'ROCKET42' };
  global.fetch = jest.fn(down);
  mount(<Teach />, { user: { name: 'Mr Q' }, token: 't', login });
  expect(await screen.findByText('The board is waiting for the connection.')).toBeInTheDocument();
  expect(screen.getByLabelText('Class code ROCKET42')).toHaveTextContent('ROCKET 42');
  expect(screen.queryByText('No class has that code.')).not.toBeInTheDocument();
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ ready: true, owner: true, class: { code: 'ROCKET42', name: 'Year 5' }, members: [] }) }));
  fireEvent.click(screen.getByRole('button', { name: 'Try again now' }));
  expect(await screen.findByText('Year 5')).toBeInTheDocument();
  expect(screen.queryByText('The board is waiting for the connection.')).not.toBeInTheDocument();
});

test('a server error on the board is not mistaken for a wrong code', async () => {
  mockParams = { code: 'ROCKET42' };
  global.fetch = jest.fn(() => Promise.resolve({ ok: false, status: 504, json: () => Promise.resolve({}) }));
  mount(<Teach />, { user: { name: 'Mr Q' }, token: 't', login });
  expect(await screen.findByText('The board is waiting for the connection.')).toBeInTheDocument();
  expect(screen.queryByText('No class has that code.')).not.toBeInTheDocument();
});

test('one child\'s page offline says the work is kept and offers the way back to the board', async () => {
  mockParams = { code: 'ROCKET42', kid: '1' };
  global.fetch = jest.fn(down);
  mount(<Teach />, { user: { name: 'Mr Q' }, token: 't', login });
  expect(await screen.findByText("Cannot reach this child's work right now.")).toBeInTheDocument();
  expect(screen.getByText(/every game and sentence is kept/)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Back to the board/ })).toHaveAttribute('href', '/teach/ROCKET42');
});

test('a child joining while the Wi-Fi is down is not told to check a code that is fine', async () => {
  global.fetch = jest.fn(down);
  mount(<Join />);
  fireEvent.change(screen.getByLabelText('Class code'), { target: { value: 'ROCKET42' } });
  fireEvent.change(screen.getByLabelText('Your first name'), { target: { value: 'Maya' } });
  fireEvent.click(screen.getByRole('button', { name: 'Join' }));
  const said = await screen.findByText(/It is not your code\./);
  expect(said).toHaveTextContent('CodeIt is not answering right now. It is not your code. Wait a moment and press Join again.');
  expect(screen.queryByText(/Check the code/)).not.toBeInTheDocument();
  expect(login).not.toHaveBeenCalled();
});

test('a teacher with no class yet sees how the first lesson goes and the plans, not an empty page', async () => {
  localStorage.clear();
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ ready: true, classes: [] }) }));
  mount(<Teach />, { user: { user_id: 11, name: 'Ms T' }, token: 't', login });
  expect(await screen.findByText('How the first lesson goes')).toBeInTheDocument();
  expect(document.querySelectorAll('.tl__step')).toHaveLength(4);
  expect(screen.getAllByRole('link').filter((a) => /^\/teach\/plans\//.test(a.getAttribute('href')))).toHaveLength(6);
});

// ── A teacher deletes a child ───────────────────────────────────────────────
//
// The teacher is the adult on record for every child who joined with a code.
// When a parent asks for their child's data to be deleted, the teacher is who
// they ask, and until 14 November 2026 no screen let the teacher do it.
describe('a teacher deletes a child', () => {
  const page = { ready: true, class: { code: 'ROCKET42', name: 'Year 5' }, student: { id: 1, name: 'Sam', joinedAt: new Date().toISOString() }, games: [], newestCode: null, done: [], powers: [{ n: 1, slug: 'numbers', name: 'Numbers', does: 'change how fast', state: 'next' }] };
  const server = (answer) => jest.fn((url, init = {}) => {
    if (init.method === 'DELETE') return Promise.resolve(answer);
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(page) });
  });
  const open = async () => {
    mockParams = { code: 'ROCKET42', kid: '1' };
    mount(<Teach />, { user: { name: 'Mr Q' }, token: 't', login });
    await screen.findByText('Sam');
  };

  test('it is on the one child\'s page, and nothing is deleted by one press', async () => {
    global.fetch = server({ ok: true, status: 200, json: () => Promise.resolve({ success: true, removed: 'account', name: 'Sam' }) });
    await open();
    fireEvent.click(screen.getByRole('button', { name: 'Delete Sam from CodeIt' }));
    // The question says, in a teacher's words, what will happen.
    const question = screen.getByRole('alertdialog');
    expect(question).toHaveTextContent('Delete Sam\'s account?');
    expect(question).toHaveTextContent('This removes Sam\'s games, lessons and everything CodeIt holds about them. It cannot be undone.');
    expect(global.fetch.mock.calls.filter((call) => call[1] && call[1].method === 'DELETE')).toHaveLength(0);
    // Changing your mind costs nothing.
    fireEvent.click(screen.getByRole('button', { name: 'Keep Sam' }));
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(global.fetch.mock.calls.filter((call) => call[1] && call[1].method === 'DELETE')).toHaveLength(0);
  });

  test('yes sends the delete as the teacher, and says the account is gone', async () => {
    global.fetch = server({ ok: true, status: 200, json: () => Promise.resolve({ success: true, removed: 'account', name: 'Sam' }) });
    await open();
    fireEvent.click(screen.getByRole('button', { name: 'Delete Sam from CodeIt' }));
    fireEvent.click(screen.getByRole('button', { name: 'Yes, delete Sam' }));
    expect(await screen.findByText('Sam\'s account is deleted.')).toBeInTheDocument();
    expect(screen.getByText(/games, lessons and everything CodeIt held about them are gone/)).toBeInTheDocument();
    const sent = global.fetch.mock.calls.find((call) => call[1] && call[1].method === 'DELETE');
    expect(sent[0]).toBe('http://codeit.test/api/class/ROCKET42/student/1');
    expect(sent[1].headers.Authorization).toBe('Bearer t');
    expect(screen.getByRole('link', { name: 'Back to the board' })).toHaveAttribute('href', '/teach/ROCKET42');
  });

  test('a child with an account of their own keeps it, and the page says so', async () => {
    global.fetch = server({ ok: true, status: 200, json: () => Promise.resolve({ success: true, removed: 'membership', name: 'Sam' }) });
    await open();
    fireEvent.click(screen.getByRole('button', { name: 'Delete Sam from CodeIt' }));
    fireEvent.click(screen.getByRole('button', { name: 'Yes, delete Sam' }));
    expect(await screen.findByText('Sam has their own CodeIt account, so it stays theirs. They have left this class.')).toBeInTheDocument();
    expect(screen.queryByText(/account is deleted/)).toBeNull();
  });

  test('when it does not work, the page says nothing was deleted and the question stays open', async () => {
    global.fetch = server({ ok: false, status: 500, json: () => Promise.resolve({ error: 'Could not remove that child.' }) });
    await open();
    fireEvent.click(screen.getByRole('button', { name: 'Delete Sam from CodeIt' }));
    fireEvent.click(screen.getByRole('button', { name: 'Yes, delete Sam' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('nothing was deleted');
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(screen.queryByText(/account is deleted/)).toBeNull();
  });

  test('somebody who is not the class\'s teacher is told so, and nothing is deleted', async () => {
    global.fetch = server({ ok: false, status: 403, json: () => Promise.resolve({}) });
    await open();
    fireEvent.click(screen.getByRole('button', { name: 'Delete Sam from CodeIt' }));
    fireEvent.click(screen.getByRole('button', { name: 'Yes, delete Sam' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Only the teacher who made this class can do this. Nothing was deleted.');
  });

  test('the board the room sees has no delete on it', async () => {
    mockParams = { code: 'ROCKET42' };
    global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ ready: true, owner: true, class: { code: 'ROCKET42', name: 'Year 5' }, students: [{ id: 1, name: 'Sam', games: 0, joinedAt: new Date().toISOString() }] }) }));
    mount(<Teach />, { user: { name: 'Mr Q' }, token: 't', login });
    await screen.findAllByText(/ROCKET/);
    expect(screen.queryByRole('button', { name: /Delete/ })).toBeNull();
  });
});

// ── Getting back in (a head of computing asked, 22 November 2026) ────────────
// "How do they login to their account again as they don't have a password? It
// seems to use cookies." It does not: the same code and the same first name is
// the way in on any computer. That was true, and said nowhere a teacher or a
// pupil would see it during a lesson.
describe('a pupil getting back in on another computer', () => {
  const boardWith = (extra = {}) => {
    mockParams = { code: 'rocket42' };
    global.fetch = jest.fn((url) => {
      if (String(url).endsWith('/api/class/ROCKET42')) {
        return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ ready: true, owner: true, class: { code: 'ROCKET42', name: 'Year 9' }, members: [
          { id: 1, name: 'Thomas', games: 1, plays: 0, joinedAt: new Date(Date.now() - 4 * 86400000).toISOString(), newest: null },
        ], ...extra }) });
      }
      return Promise.resolve({ ok: false, status: 500, json: () => Promise.resolve({}) });
    });
  };

  test('the join page tells a pupil the same code and name bring their work back, on any computer', () => {
    mount(<Join />);
    expect(screen.getByText(/Been here before\?/)).toBeInTheDocument();
    expect(screen.getByText(/Type the same code and the same first name, on any computer, and your games and lessons are there\./)).toBeInTheDocument();
  });

  test('on a shared computer, "Not you?" signs the last pupil out here and asks for a name', () => {
    const logout = jest.fn();
    mount(<Join />, { user: { name: 'Sam' }, token: 't', login, logout });
    fireEvent.click(screen.getByRole('button', { name: 'Not you? Join as yourself' }));
    expect(logout).toHaveBeenCalledTimes(1);
    expect(mockNavigate).not.toHaveBeenCalledWith('/profile');
  });

  test('the teacher\'s board says how, with the address, the code, and what to do about two pupils with one name', async () => {
    boardWith();
    mount(<Teach />, { user: { name: 'Mr F' }, token: 't', login });
    expect(await screen.findByText('Thomas')).toBeInTheDocument();
    const line = screen.getByText('Getting back in, on any computer:').closest('p');
    expect(line).toHaveTextContent('codeitlearn.com/join');
    expect(line).toHaveTextContent('ROCKET 42');
    expect(line).toHaveTextContent('the same first name as before. No password.');
    expect(line).toHaveTextContent('Two pupils with the same first name need different ones here, like Thomas B and Thomas W.');
  });

  test('it is for the teacher: not on the projector, and not for anyone who did not make the class', async () => {
    boardWith();
    mount(<Teach />, { user: { name: 'Mr F' }, token: 't', login });
    await screen.findByText('Thomas');
    fireEvent.click(screen.getByRole('button', { name: 'Projector' }));
    expect(screen.queryByText('Getting back in, on any computer:')).toBeNull();
    boardWith({ owner: false });
    const other = mount(<Teach />, { user: { name: 'Someone' }, token: 't', login });
    await other.findAllByText('Thomas');
    expect(other.queryByText('Getting back in, on any computer:')).toBeNull();
  });

  test('a step read without its time is shown without one, never as thousands of days ago', async () => {
    mockParams = { code: 'rocket42', kid: '1' };
    global.fetch = jest.fn((url) => {
      if (String(url).endsWith('/api/class/ROCKET42/student/1')) {
        return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ ready: true, class: { code: 'ROCKET42', name: 'Year 9' }, student: { id: 1, name: 'Thomas', joinedAt: new Date().toISOString() }, games: [], newestCode: null, done: [], powers: [],
          lessons: { total: 31, finished: [], now: { id: 2, title: 'Storing Info with Variables', step: 4, at: null }, quizzes: [] } }) });
      }
      return Promise.resolve({ ok: false, status: 500, json: () => Promise.resolve({}) });
    });
    mount(<Teach />, { user: { name: 'Mr F' }, token: 't', login });
    const now = (await screen.findByText(/Working on/)).closest('p');
    expect(now).toHaveTextContent('Up to step 4.');
    expect(now).not.toHaveTextContent(/d ago/);
  });
});

describe('a name the class already has', () => {
  const back = (games = 1) => ({ joined: true, existing: true, token: 'tok', user: { id: 9, name: 'Thomas' }, class: { code: 'ROCKET42', name: 'Year 9' }, returning: { name: 'Thomas', joinedAt: new Date(Date.now() - 4 * 86400000).toISOString(), games } });
  const typeAndJoin = () => {
    fireEvent.change(screen.getByLabelText('Class code'), { target: { value: 'rocket42' } });
    fireEvent.change(screen.getByLabelText('Your first name'), { target: { value: 'thomas' } });
    fireEvent.click(screen.getByRole('button', { name: 'Join' }));
  };

  test('nobody is signed in until the child says it is them', async () => {
    global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(back()) }));
    mount(<Join />);
    typeAndJoin();
    expect(await screen.findByRole('heading', { name: 'Are you this Thomas?' })).toBeInTheDocument();
    expect(screen.getByText(/joined this class 4 days ago and has made 1 game\./)).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Yes, that is me' }));
    expect(login).toHaveBeenCalledWith({ user: { id: 9, name: 'Thomas' }, token: 'tok' });
    expect(mockNavigate).toHaveBeenCalledWith('/home', expect.objectContaining({ replace: true }));
  });

  test('the second Thomas is not put in the first one\'s account, and is told what to type', async () => {
    global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(back(0)) }));
    mount(<Join />);
    typeAndJoin();
    await screen.findByRole('heading', { name: 'Are you this Thomas?' });
    expect(screen.getByText(/has not made a game yet/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'No, that is not me' }));
    expect(login).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('This class already has a Thomas. Type your name with the first letter of your last name, like Thomas B.');
    expect(screen.getByLabelText('Your first name')).toBeInTheDocument();
    expect(screen.getByLabelText('Class code')).toHaveValue('ROCKET42');
  });

  test('a new name goes straight in, with no question', async () => {
    global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 201, json: () => Promise.resolve({ joined: true, existing: false, token: 'tok', user: { id: 10, name: 'Thomas B' }, class: { code: 'ROCKET42', name: 'Year 9' } }) }));
    mount(<Join />);
    typeAndJoin();
    await waitFor(() => expect(login).toHaveBeenCalled());
    expect(screen.queryByRole('heading', { name: /Are you this/ })).not.toBeInTheDocument();
  });

  test('when a name joined, in a child\'s words', () => {
    const now = Date.parse('2026-11-23T12:00:00Z');
    expect(whenJoined('2026-11-23T11:50:00Z', now)).toBe('a few minutes ago');
    expect(whenJoined('2026-11-23T08:00:00Z', now)).toBe('earlier today');
    expect(whenJoined('2026-11-22T10:00:00Z', now)).toBe('yesterday');
    expect(whenJoined('2026-11-19T10:00:00Z', now)).toBe('4 days ago');
    expect(whenJoined('nonsense', now)).toBe('');
    expect(nameWithInitial('Thomas')).toBe('Thomas B');
    expect(nameWithInitial('Thomas W')).toBe('Thomas B');
  });
});

test('a teacher with no account sees "Make a teacher account" first, straight under the opening paragraph', () => {
  mockParams = {};
  mount(<Teach />);
  const make = screen.getByRole('link', { name: 'Make a teacher account' });
  const signIn = screen.getByRole('link', { name: 'Sign in' });
  expect(make).toHaveAttribute('href', '/register?for=class');
  expect(make.className).toMatch(/ci-btn--ink/);
  // In the page before "Sign in", and before the boxes about networks and method.
  expect(make.compareDocumentPosition(signIn) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  const firstBox = document.querySelector('.tl__network');
  expect(make.compareDocumentPosition(firstBox) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});
