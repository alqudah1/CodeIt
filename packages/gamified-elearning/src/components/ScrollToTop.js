import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

// ── A new page starts at its top ─────────────────────────────────────────────
//
// Nothing did this. A link pressed at the bottom of one page opened the next
// page at the same distance down: every link in the footer landed a visitor
// in the footer of the page they had asked for, with the heading thousands of
// pixels above them. Found 28 November 2026 by walking the site as a parent
// who presses "Pricing" at the foot of the Python page, the day after the
// footer went onto every public page.
//
//   - A link to a new address: the top.
//   - Back and Forward: left alone. The browser puts the reader back where
//     they were, which is what Back is for.
//   - The same page with a different question (?tab=, ?step=): left alone.
//   - An address with a #section: left alone. The page that owns the section
//     scrolls to it.

export function shouldGoToTop(navigationType, previousPath, nextPath, hash) {
  if (navigationType === 'POP') return false;
  if (hash) return false;
  if (previousPath === null) return false;
  return previousPath !== nextPath;
}

export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();
  const previous = useRef(null);

  useEffect(() => {
    const from = previous.current;
    previous.current = pathname;
    if (!shouldGoToTop(navigationType, from, pathname, hash)) return;
    try { window.scrollTo(0, 0); } catch (e) { /* a browser that cannot is left where it was */ }
  }, [pathname, hash, navigationType]);

  return null;
}
