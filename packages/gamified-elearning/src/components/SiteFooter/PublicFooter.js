import React, { useContext } from 'react';
import { useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import SiteFooter from './SiteFooter';

// ── The footer, on every public page ─────────────────────────────────────────
//
// SiteFooter was on seven pages, each of which put it there itself. A search
// engine counts the links it finds once a page has rendered, so the pages
// without it (the lessons, the guides, the blog, the playground, the Python
// pages, the FAQ) linked to almost nothing: Search Console counted 19 links
// inside the site to /learn-python-for-kids and 117 to /lessons
// (27 November 2026).
//
// One place decides now. Pages that already carry the footer keep theirs and
// are not listed here.
//
// Two kinds of page:
//   - Reading pages (guides, blog, FAQ, the Python pages): everyone gets it.
//   - Screens a child works on (the lesson map, a lesson, the playground,
//     Explore, the games): a visitor gets it, because that is who a search
//     engine is. Somebody signed in does not. They are in the app, with its
//     own bar at the bottom, and a page of site links under a lesson (two of
//     them about plans) is not something a child at work needs.

const READING = [
  /^\/learn-python-for-kids\/?$/,
  /^\/python-games-for-kids\/?$/,
  /^\/guide(\/[^/]+)?\/?$/,
  /^\/blog(\/[^/]+)?\/?$/,
  /^\/faq\/?$/,
  /^\/about\/?$/,
  /^\/press\/?$/,
];

const WORKING = [
  /^\/lessons\/?$/,
  /^\/lesson\/\d+\/?$/,
  /^\/playground\/?$/,
  /^\/explore\/?$/,
  /^\/games\/?$/,
  /^\/journey\/?$/,
];

export function footerFor(pathname, signedIn) {
  const path = String(pathname || '');
  if (READING.some((re) => re.test(path))) return 'reading';
  if (!signedIn && WORKING.some((re) => re.test(path))) return 'working';
  return null;
}

export default function PublicFooter() {
  const { pathname } = useLocation();
  const { user } = useContext(AuthContext) || {};
  const kind = footerFor(pathname, Boolean(user));
  if (!kind) return null;
  return <SiteFooter className={kind === 'working' ? 'site-footer--under-app' : ''} />;
}
