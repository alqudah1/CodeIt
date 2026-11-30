import { render } from '@testing-library/react';
import PublicFooter, { footerFor } from './PublicFooter';
import { AuthContext } from '../../context/AuthContext';

let mockPath = '/';
jest.mock('react-router-dom', () => {
  const React = require('react');
  return {
    Link: ({ children, to, ...props }) => React.createElement('a', { href: to, ...props }, children),
    useLocation: () => ({ pathname: mockPath }),
  };
}, { virtual: true });
jest.mock('../../hooks/usePublicPlan', () => ({ usePublicPlan: () => ({ billingEnabled: true }) }));
jest.mock('../BrandLogo/BrandLogo', () => () => null);
jest.mock('../../context/AuthContext', () => {
  const React = require('react');
  return { AuthContext: React.createContext({ user: null }) };
});

const at = (path, user = null) => { mockPath = path; return render(<AuthContext.Provider value={{ user }}><PublicFooter /></AuthContext.Provider>); };

const fs = require('fs');
const path = require('path');

describe('which pages carry the site footer', () => {
  test('reading pages, for everyone', () => {
    for (const p of ['/learn-python-for-kids', '/python-games-for-kids', '/guide', '/guide/python-for-kids', '/blog', '/blog/some-post', '/faq', '/about', '/press']) {
      expect(footerFor(p, false)).toBe('reading');
      expect(footerFor(p, true)).toBe('reading');
    }
  });

  test('screens a child works on, for a visitor and not for somebody signed in', () => {
    for (const p of ['/lessons', '/lesson/1', '/lesson/31', '/playground', '/explore', '/games', '/journey']) {
      expect(footerFor(p, false)).toBe('working');
      expect(footerFor(p, true)).toBeNull();
    }
  });

  test('not on the studio, a game, a quiz, a class, an account page, or a page that brings its own', () => {
    for (const p of ['/builder', '/build', '/game/3', '/quiz/1', '/join', '/teach', '/teach/ROCKET42', '/home', '/profile', '/login', '/register', '/admin', '/project/abc', '/pricing', '/schools', '/terms', '/privacy', '/', '/coding-for-kids', '/ai-website-builder-for-kids', '/first-game-challenge', '/lesson/1/extra', '/nowhere']) {
      expect(footerFor(p, false)).toBeNull();
    }
  });

  test('the pages that bring their own really do', () => {
    const own = ['pages/Pricing/Pricing.js', 'pages/Schools/Schools.js', 'pages/Legal/Terms.js', 'pages/Legal/Privacy.js', 'pages/SEO/AIWebsiteBuilderForKids.js', 'pages/SEO/CodingForKids.js', 'pages/Challenge/FirstGameChallenge.js'];
    for (const file of own) expect(fs.readFileSync(path.join(__dirname, '../..', file), 'utf8')).toMatch(/<SiteFooter\b/);
  });

  test('the footer links both Python pages, and the home page footer does too', () => {
    const footer = fs.readFileSync(path.join(__dirname, 'SiteFooter.js'), 'utf8');
    const home = fs.readFileSync(path.join(__dirname, '../../pages/Home/Home.js'), 'utf8');
    for (const src of [footer, home]) {
      expect(src).toContain('<Link to="/learn-python-for-kids">Learn Python for kids</Link>');
      expect(src).toContain('<Link to="/python-games-for-kids">Python games for kids</Link>');
    }
  });
});

describe('on the page', () => {
  test('a visitor on a lesson gets the footer, with both Python links', () => {
    const { container } = at('/lesson/4');
    expect(container.querySelectorAll('footer.site-footer--under-app')).toHaveLength(1);
    expect(container.querySelector('a[href="/learn-python-for-kids"]')).toHaveTextContent('Learn Python for kids');
    expect(container.querySelector('a[href="/python-games-for-kids"]')).toHaveTextContent('Python games for kids');
  });

  test('a signed-in child on a lesson does not', () => {
    const { container } = at('/lesson/4', { id: 3, role: 'student' });
    expect(container.querySelector('footer')).toBeNull();
  });

  test('a guide has it for everyone, without the app spacing', () => {
    const { container } = at('/guide/python-for-kids', { id: 3, role: 'student' });
    expect(container.querySelectorAll('footer.site-footer')).toHaveLength(1);
    expect(container.querySelector('.site-footer--under-app')).toBeNull();
  });
});

describe('the guides a page points at', () => {
  const { relatedGuides } = require('../../data/relatedGuides');

  test('a lesson shows its own guides, under a heading', () => {
    const { container } = at('/lesson/4');
    const wanted = relatedGuides('/lesson/4');
    expect(wanted.length).toBeGreaterThan(0);
    const shown = [...container.querySelectorAll('.site-footer__guides a')].map((a) => ({ href: a.getAttribute('href'), label: a.textContent }));
    expect(shown).toEqual(wanted);
    expect(container.textContent).toContain('Guides for this page');
  });

  test('a different page shows different guides', () => {
    const { container } = at('/faq');
    const shown = [...container.querySelectorAll('.site-footer__guides a')].map((a) => a.getAttribute('href'));
    expect(shown).toEqual(relatedGuides('/faq').map((g) => g.href));
  });

  test('a page with no guides of its own shows no heading and no empty list', () => {
    expect(relatedGuides('/guide')).toEqual([]);
    const { container } = at('/guide');
    expect(container.querySelector('.site-footer__guides')).toBeNull();
    expect(container.textContent).not.toContain('Guides for this page');
  });
});
