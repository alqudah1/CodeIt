import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import Profile from './Profile';
import { trackEvent } from '../../utils/trackEvent';

const mockNavigate = jest.fn();
const mockLogout = jest.fn();
let mockFetchMode = 'unavailable';
let mockProfileUser = { user_id: 8, name: 'Student Builder', username: 'student-builder', role: 'Student' };
let mockFamilyChildren = [];
let mockXP = 20;

jest.mock('react-router-dom', () => {
  const React = require('react');
  return {
    Link: ({ children, to, ...props }) => React.createElement('a', { href: to, ...props }, children),
    useNavigate: () => mockNavigate,
  };
}, { virtual: true });
jest.mock('../Header/Header', () => () => null);
jest.mock('../../components/CharacterAvatar/CharacterAvatar', () => () => <div>Avatar</div>);
jest.mock('../../hooks/useSEO', () => ({ useSEO: jest.fn() }));
jest.mock('../../utils/trackEvent', () => ({ trackEvent: jest.fn() }));
jest.mock('../../config/api', () => ({ API_BASE_URL: 'http://codeit.test' }));
jest.mock('../../context/AuthContext', () => {
  const React = require('react');
  return {
    AuthContext: React.createContext({
      get user() { return mockProfileUser; },
      token: 'student-token',
      logout: (...args) => mockLogout(...args),
    }),
  };
});
jest.mock('../../context/CharacterContext', () => ({
  useCharacterDisplay: () => ({ character: {} }),
  useCharacter: () => ({
    character: {},
    stats: { totalXP: mockXP, currentStreak: 1, longestStreak: 2 },
  }),
}));

const settings = {
  parentEmail: '',
  verified: false,
  enabled: true,
  notifyLessons: true,
  notifyExercises: true,
  notifyProjects: true,
  notifyPublishing: true,
};

describe('parent progress availability', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    mockLogout.mockClear();
    mockProfileUser = { user_id: 8, name: 'Student Builder', username: 'student-builder', role: 'Student' };
    mockFamilyChildren = [];
    mockXP = 20;
    sessionStorage.clear();
    window.location.hash = '';
    // A child's /profile is Me; these tests are about the page behind its Settings chip.
    window.history.pushState({}, '', '/profile?settings=1');
    sessionStorage.setItem('codeit.gate.v1', '1'); // a grown-up already answered the gate
    trackEvent.mockClear();
    global.fetch = jest.fn((url, options = {}) => {
      const requestUrl = String(url);
      if (requestUrl.endsWith('/api/builder/projects')) {
        return Promise.resolve({ ok: true, json: async () => ({ success: true, projects: [] }) });
      }
      if (requestUrl.endsWith('/api/family')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            success: true,
            adultEmail: 'parent@example.com',
            emailVerified: true,
            emailConfigured: true,
            noticeVersion: '2026-07-28',
            ownProjects: [{ id: 51, title: 'Bunny Catch' }],
            children: mockFamilyChildren,
          }),
        });
      }
      if (/\/api\/family\/children\/\d+\/evidence$/.test(requestUrl)) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            success: true,
            projects: [{
              id: 51,
              title: 'Star catcher',
              prompt: 'a game about catching stars',
              projectType: 'game',
              updatedAt: '2026-08-28T12:00:00Z',
              code: '<!doctype html><html><body><h1>Star catcher</h1><script>\nlet score = 0;\nfunction catchStar() { score = score + 1; }\n</'+'script></body></html>',
            }],
            lessonsDone: [{ id: 1, title: 'Hello Python' }, { id: 2, title: 'Storing Info with Variables' }],
          }),
        });
      }
      if (requestUrl.endsWith('/api/family/children') && options.method === 'POST') {
        const sent = JSON.parse(options.body || '{}');
        const child = {
          id: 23,
          username: 'new_coder',
          movedProjects: sent.claimProjects ? 1 : 0,
          totalXP: 0,
          lessons: 0,
          quizzes: 0,
          puzzles: 0,
          projects: 0,
          progressEmailsEnabled: false,
        };
        return Promise.resolve({
          ok: true,
          json: async () => ({
            success: true,
            child,
            status: {
              adultEmail: 'parent@example.com',
              emailVerified: true,
              emailConfigured: true,
              noticeVersion: '2026-07-28',
              children: [child],
            },
          }),
        });
      }
      if (mockFetchMode === 'unavailable') {
        return Promise.resolve({ ok: false, json: async () => ({ error: 'Not found' }) });
      }
      if (requestUrl.endsWith('/settings')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            success: true,
            settings: { ...settings, emailConfigured: mockFetchMode === 'configured' },
          }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({
          success: true,
          counts: { lessons: 1, exercises: 2, projects: 1, published: 0 },
          recent: [],
          eventLabels: {},
        }),
      });
    });
  });

  afterEach(() => {
    delete global.fetch;
    window.location.hash = '';
  });

  test('records a new adult reaching family setup once without personal details', async () => {
    mockProfileUser = { id: 19, name: 'Parent Tester', role: 'Educator' };
    window.location.hash = '#family-controls';

    const { rerender } = render(<Profile />);
    await waitFor(() => expect(trackEvent).toHaveBeenCalledWith(
      'new_account_family_setup_view',
      null,
      'student-token'
    ));

    rerender(<Profile />);
    expect(trackEvent).toHaveBeenCalledTimes(1);
  });

  test('explains when the running server does not provide parent updates', async () => {
    mockFetchMode = 'unavailable';
    render(<Profile />);

    // Kid-readable words, never infrastructure talk: the old copy mentioned
    // "this server" and "the email service" on a child's screen.
    expect(await screen.findByText(/Parent updates aren.t switched on right now/i)).toBeInTheDocument();
    expect(screen.getByText(/Your grown-up can still see everything you make/i)).toBeInTheDocument();
    expect(screen.queryByLabelText('Parent or guardian email')).not.toBeInTheDocument();
  });

  test('does not claim to send confirmation when email delivery is unconfigured', async () => {
    mockFetchMode = 'not-configured';
    render(<Profile />);

    expect(await screen.findByText('Email delivery is not connected yet.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save parent details' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Send parent confirmation' })).not.toBeInTheDocument();
  });

  test('offers confirmation only when the email service is connected', async () => {
    mockFetchMode = 'configured';
    render(<Profile />);

    await waitFor(() => expect(screen.getByRole('button', { name: 'Send parent confirmation' })).toBeInTheDocument());
    expect(screen.queryByText('Email delivery is not connected yet.')).not.toBeInTheDocument();
  });

  test('gives a confirmed adult a private managed-profile form', async () => {
    mockProfileUser = { user_id: 9, name: 'Parent Builder', email: 'parent@example.com', role: 'Educator' };
    render(<Profile />);

    expect(await screen.findByRole('heading', { name: 'Private profiles for ages 5 to 12' })).toBeInTheDocument();
    expect(await screen.findByText('Email confirmed')).toBeInTheDocument();
    expect(screen.getByLabelText('Learner username')).toBeInTheDocument();
    expect(screen.getByText(/public publishing is disabled/i)).toBeInTheDocument();
  });

  test('safely hands an existing managed learner into their first project', async () => {
    mockProfileUser = { user_id: 9, name: 'Parent Builder', email: 'parent@example.com', role: 'Educator' };
    mockFamilyChildren = [{
      id: 22,
      username: 'creative_coder',
      totalXP: 0,
      lessons: 0,
      quizzes: 0,
      puzzles: 0,
      projects: 0,
      progressEmailsEnabled: true,
    }];
    window.confirm = jest.fn(() => true);
    render(<Profile />);

    fireEvent.click(await screen.findByRole('button', { name: 'Switch to learner' }));

    expect(window.confirm).toHaveBeenCalledWith(expect.stringMatching(/signs out the parent account/i));
    expect(mockLogout).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/login', {
      state: { managedUsername: 'creative_coder', from: '/builder' },
    });
  });

  test("shows a parent the evidence: their child's own lines, not a count", async () => {
    // "4 projects · 12 lessons" is a count, and counts are what every learning
    // product shows because counts are cheap. The evidence panel answers the
    // question docs/notes/GOAL.md wrote down — what did my child actually do — with the
    // child's own line, read by the same concept finder the child's code tab
    // uses. If this test fails, the paid product has lost its reason to exist.
    mockProfileUser = { user_id: 9, name: 'Parent Builder', email: 'parent@example.com', role: 'Educator' };
    mockFamilyChildren = [{
      id: 22,
      username: 'creative_coder',
      totalXP: 120,
      lessons: 2,
      quizzes: 1,
      puzzles: 0,
      projects: 1,
      progressEmailsEnabled: true,
    }];
    render(<Profile />);

    // Only what they did, counted right: no "0 puzzles", no "1 projects".
    expect(await screen.findByText('1 project · 2 lessons · 1 quiz · 120 XP')).toBeInTheDocument();

    fireEvent.click(await screen.findByRole('button', { name: /What did they actually do\?/i }));

    // The concept, named; the count; and the line from the child's own file.
    await screen.findByText('Star catcher');
    expect(screen.getByText('Variables')).toBeInTheDocument();
    expect(screen.getByText(/let score = 0/)).toBeInTheDocument();
    expect(screen.getByText(/own file, not an example, not a summary/i)).toBeInTheDocument();
    expect(screen.getByText(/Hello Python, Storing Info with Variables/)).toBeInTheDocument();

    // And it folds away.
    fireEvent.click(screen.getByRole('button', { name: /Hide the evidence/i }));
    expect(screen.queryByText(/let score = 0/)).not.toBeInTheDocument();
  });

  test('attributes a newly created learner profile to the current visitor journey', async () => {
    mockProfileUser = { user_id: 9, name: 'Parent Builder', email: 'parent@example.com', role: 'Educator' };
    render(<Profile />);

    await screen.findByLabelText('Learner username');
    expect(screen.getByLabelText(/Move Bunny Catch, saved on this account, to this learner/i)).toBeChecked();
    fireEvent.change(screen.getByLabelText('Learner username'), { target: { value: 'new_coder' } });
    fireEvent.change(screen.getByLabelText('Learner birthday'), { target: { value: '2016-08-01' } });
    fireEvent.change(screen.getByLabelText('Learner password'), { target: { value: 'strong-password' } });
    fireEvent.click(screen.getByLabelText(/I am this learner’s parent or legal guardian/i));
    fireEvent.click(screen.getByRole('button', { name: 'Create private learner profile' }));

    await screen.findByText(/Use “Switch to learner” below/i);
    // The game saved on the parent's account went with the learner, and the
    // form said so before and after (30 October 2026: it used to stay on the
    // parent, and the child's Home was empty the next day).
    expect(screen.getByText(/their game moved to it/i)).toBeInTheDocument();
    const sent = JSON.parse(global.fetch.mock.calls.find(([url, o]) => String(url).endsWith('/api/family/children') && o?.method === 'POST')[1].body);
    expect(sent.claimProjects).toBe(true);
    expect(global.fetch).toHaveBeenCalledWith(
      'http://codeit.test/api/family/children',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'X-CodeIt-Journey': expect.stringMatching(/^[0-9a-f-]{36}$/i),
        }),
      })
    );
  });

  test('a learner made a minute ago reads as a sentence, not a row of zeros', () => {
    const { childActivityLine } = require('./Profile');
    expect(childActivityLine({ totalXP: 0, lessons: 0, quizzes: 0, puzzles: 0, projects: 0 })).toBe('Nothing yet. Their first game will show here.');
    expect(childActivityLine({ totalXP: 0, lessons: 0, quizzes: 0, puzzles: 0, projects: 1 })).toBe('1 project');
    expect(childActivityLine({ totalXP: 40, lessons: 1, quizzes: 3, puzzles: 2, projects: 4 })).toBe('4 projects · 1 lesson · 2 puzzles · 3 quizzes · 40 XP');
  });

  test('a parent who only came for their child sees the child first, not a level and three zeros', async () => {
    mockXP = 0;
    mockProfileUser = { user_id: 9, name: 'Pat Parent', email: 'parent@example.com', role: 'Educator' };
    mockFamilyChildren = [{ id: 39, username: 'sam_k95c7', totalXP: 0, lessons: 0, quizzes: 0, puzzles: 0, projects: 1, progressEmailsEnabled: false }];
    render(<Profile />);

    expect(await screen.findByText('sam_k95c7')).toBeInTheDocument();
    expect(screen.queryByText('How to earn XP')).toBeNull();
    expect(screen.queryByText('Projects built')).toBeNull();
    expect(screen.queryByText(/XP to Level/)).toBeNull();
    // With a learner already there, the form waits behind one button.
    expect(screen.queryByLabelText('Learner username')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Add another learner' }));
    expect(screen.getByLabelText('Learner username')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Add another learner' })).toBeInTheDocument();
  });

  test('an adult who builds keeps their own numbers', async () => {
    mockXP = 75;
    mockProfileUser = { user_id: 9, name: 'Pat Parent', email: 'parent@example.com', role: 'Educator' };
    render(<Profile />);
    expect(await screen.findByText('How to earn XP')).toBeInTheDocument();
    // No learner yet: the form is open, as it was.
    expect(await screen.findByLabelText('Learner username')).toBeInTheDocument();
  });
});

// ── The first confirmation link ──────────────────────────────────────────────
//
// A parent who has just made an account landed on a button, "Send
// confirmation email", and nothing had been sent. The first link goes by
// itself, once, and only on arriving at the family controls.
describe('a new parent and the confirmation link', () => {
  const family = (extra) => ({ success: true, adultEmail: 'parent@example.com', emailVerified: false, emailConfigured: true, verificationRequested: false, noticeVersion: 'x', ownProjects: [], children: [], ...extra });
  const serve = (status) => {
    global.fetch = jest.fn((url, options = {}) => {
      const u = String(url);
      if (u.endsWith('/api/family/verification') && options.method === 'POST') {
        return Promise.resolve({ ok: true, json: async () => ({ success: true, alreadyVerified: false, status: { ...status, verificationRequested: true } }) });
      }
      if (u.endsWith('/api/family')) return Promise.resolve({ ok: true, json: async () => status });
      return Promise.resolve({ ok: true, json: async () => ({ success: true, projects: [] }) });
    });
  };
  const sends = () => global.fetch.mock.calls.filter(([url, o]) => String(url).endsWith('/api/family/verification') && o?.method === 'POST').length;

  beforeEach(() => {
    mockProfileUser = { id: 19, name: 'Parent Tester', role: 'Educator' };
    window.history.pushState({}, '', '/profile');
    sessionStorage.setItem('codeit.gate.v1', '1');
  });
  afterEach(() => { delete global.fetch; window.location.hash = ''; });

  test('arriving at the family controls, the link is sent for them and the page says where', async () => {
    serve(family());
    window.location.hash = '#family-controls';
    const { rerender } = render(<Profile />);
    expect(await screen.findByText('We have sent a confirmation link to parent@example.com. Open it, then come back here to set up your child.')).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Send the link again' })).toBeInTheDocument();
    rerender(<Profile />);
    expect(sends()).toBe(1);
  });

  test('one that was already asked for is not sent again by opening the page', async () => {
    serve(family({ verificationRequested: true }));
    window.location.hash = '#family-controls';
    render(<Profile />);
    expect(await screen.findByRole('button', { name: 'Send the link again' })).toBeInTheDocument();
    expect(sends()).toBe(0);
  });

  test('an adult looking at their profile some other way is not sent an email they did not ask for', async () => {
    serve(family());
    render(<Profile />);
    expect(await screen.findByRole('button', { name: 'Send confirmation email' })).toBeInTheDocument();
    expect(sends()).toBe(0);
  });

  test('with no email service nothing is tried', async () => {
    serve(family({ emailConfigured: false }));
    window.location.hash = '#family-controls';
    render(<Profile />);
    expect(await screen.findByRole('button', { name: 'Email service unavailable' })).toBeDisabled();
    expect(sends()).toBe(0);
  });
});

test('good news on the family controls is not in the colour of a fault', () => {
  const { isGoodNews } = require('./Profile');
  expect(isGoodNews('Adult email confirmed. You can now create a private learner profile.')).toBe(true);
  expect(isGoodNews('We have sent a confirmation link to parent@example.com. Open it, then come back here to set up your child.')).toBe(true);
  expect(isGoodNews('Private learner profile “maya” created. Use “Switch to learner” below to open their first project.')).toBe(true);
  expect(isGoodNews('That confirmation link is invalid or expired. Send a new one below.')).toBe(false);
  expect(isGoodNews('That did not go through. Please try again.')).toBe(false);
  expect(isGoodNews('We could not load your family controls just now.')).toBe(false);
  expect(isGoodNews('')).toBe(false);
});
