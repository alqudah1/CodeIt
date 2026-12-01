// ── Which guides each page points at ────────────────────────────────────────
//
// Moved here from scripts/generate-static-seo.js on 30 November 2026, so the
// app can show the same links the crawlable copy carries.
//
// Search Console counts the links on a page after the app has loaded, and the
// app was not showing these. On 27 November it counted 5 internal links to
// /guide/best-coding-platforms-for-kids (2,044 impressions in 28 days) and 1
// or none to most other guides, against 117 to /lessons. The static copy had
// carried these links since August; Google reads the version without them.
//
// GUIDE_LABELS is each guide's h1, written out so a page can show its links
// without loading every guide (about 200 KB). scripts/internal-links.test.js
// fails if a label stops matching its guide.

/**
 * Which guides each page should point at.
 *
 * The guides were orphaned: twelve pages, zero inbound links between them. The
 * /guide index lists them all, but an index is one hop from nothing. These are
 * links from the pages that already rank to the guides that do not, chosen for
 * genuine topical relevance rather than to spread link equity around — a reader
 * on /coding-for-kids really is the reader asking what comes after Scratch.
 */
export const GUIDES_BY_ROUTE = {
  '/': ['after-scratch', 'best-coding-platforms-for-kids', 'ai-built-it-now-edit-it', 'free-coding-for-kids'],
  '/coding-for-kids': ['after-scratch', 'best-coding-platforms-for-kids', 'what-did-my-kid-learn', 'coding-for-kids-by-age'],
  '/learn-python-for-kids': ['python-courses-for-kids', 'after-scratch'],
  '/lessons': ['after-scratch', 'free-coding-for-kids', 'python-courses-for-kids'],
  '/build': ['first-browser-game', 'publish-first-project'],
  '/builder': ['ai-builder-you-can-edit', 'publish-first-project', 'website-builders-for-kids'],
  '/ai-website-builder-for-kids': ['website-builders-for-kids', 'ai-builder-you-can-edit', 'ai-built-it-now-edit-it'],
  '/games': ['first-browser-game'],
  '/python-games-for-kids': ['first-browser-game'],
  '/first-game-challenge': ['first-browser-game'],
  '/explore': ['publish-first-project'],
  '/playground': ['after-scratch'],
  '/journey': ['what-did-my-kid-learn', 'coding-for-kids-by-age'],
  '/blog': ['what-did-my-kid-learn'],

  // The seven blog posts were written in March and point at nothing but the
  // site nav. Every one of them is the older, weaker answer to a question a
  // guide now answers better and more recently — the category moved underneath
  // them, Code.org rebranded in June and Common Sense paused in February — and
  // a reader who lands on one from search deserves the current page, not a
  // dead end. Measured before assuming: the worst text overlap between any two
  // of these pages is 4.3%, so this is not duplication, it is age.
  '/blog/learn-python-for-kids': ['after-scratch', 'coding-for-kids-by-age'],
  '/blog/python-coding-games': ['first-browser-game', 'free-coding-for-kids'],
  '/blog/how-to-start-coding-for-beginners': ['after-scratch', 'free-coding-for-kids'],
  '/blog/best-coding-games-for-kids': ['first-browser-game', 'best-coding-platforms-for-kids'],
  '/blog/python-basics-for-beginners': ['after-scratch', 'coding-for-kids-by-age'],
  '/blog/is-python-good-for-kids': ['coding-for-kids-by-age', 'best-coding-platforms-for-kids'],
  '/blog/coding-for-kids-beginner-guide': ['best-coding-platforms-for-kids', 'what-did-my-kid-learn'],
  '/faq': ['what-did-my-kid-learn', 'coding-for-kids-by-age'],
  '/pricing': ['tynker-alternative', 'best-coding-platforms-for-kids', 'free-coding-for-kids'],
  '/about': ['ai-built-it-now-edit-it'],

  // A journalist who reaches the press page is the one reader most likely to
  // follow a link and most likely to cite what is behind it. It pointed at no
  // guide at all. These three are the ones with dated, sourced, checkable
  // claims about things that actually happened in the category.
  '/press': [
    'code-org-is-now-codeai',
    'common-sense-education-paused-edtech-reviews',
    'free-coding-for-kids',
  ],
};

/**
 * Which guides a lesson page points at.
 *
 * Measured on 30 August 2026: all thirty-one lesson pages linked to zero
 * guides. That matters more than the count suggests, because the lesson pages
 * are the ones Google has actually indexed — a site: search that day returned
 * the homepage, one blog post, and lessons 4, 11, 13 and 15, and no guide at
 * all. So the crawler's whole live frontier on this site was pages with no
 * route to the thing the guides exist to do. The guides' only inbound links
 * came from pages Google had not indexed yet.
 *
 * These are chosen by what the reader of that lesson is actually in the middle
 * of, not to spread links evenly. A child on lesson 1 has just made the jump
 * from blocks; a parent watching lesson 6 is asking whether any of it stuck; a
 * child finishing the capstone wants the thing they built to exist somewhere
 * other than a tab. Two per lesson, because a third would be filler.
 */
export function guidesForLesson(number) {
  if (number <= 3)  return ['after-scratch', 'coding-for-kids-by-age'];
  if (number <= 10) return ['what-did-my-kid-learn', 'after-scratch'];
  if (number <= 16) return ['what-did-my-kid-learn', 'free-coding-for-kids'];
  if (number <= 24) return ['first-browser-game', 'what-did-my-kid-learn'];
  if (number <= 30) return ['first-browser-game', 'ai-built-it-now-edit-it'];
  return ['first-browser-game', 'publish-first-project'];
}


export const GUIDE_LABELS = {
  "glitch-for-classrooms": "My class used Glitch. What do we use now?",
  "after-scratch": "What to use after Scratch, before Python",
  "cs-education-week-coding-hour": "A coding hour for CS Education Week, with no student logins",
  "ai-built-it-now-edit-it": "Your kid used AI to write their code. Now what?",
  "what-did-my-kid-learn": "Did my kid learn anything, or did AI do it?",
  "glitch-shutdown": "Glitch shut down. Where do beginner web projects live now?",
  "publish-first-project": "How to actually publish a first website for free",
  "first-browser-game": "Make a small browser game you can actually read",
  "ai-builder-you-can-edit": "AI built your website. Can you change it?",
  "what-happened-to-juni-learning": "What Happened to Juni Learning",
  "code-org-is-now-codeai": "Code.org Is Now CodeAI: What Changed",
  "common-sense-education-paused-edtech-reviews": "Common Sense Paused Edtech Reviews",
  "replit-teams-for-education-shut-down": "Replit Teams for Education Shut Down",
  "tynker-alternative": "Is Tynker worth it, and what else is there?",
  "free-coding-for-kids": "What is actually free, and which one should we use?",
  "coding-for-kids-by-age": "Which coding tool suits my child's age?",
  "best-coding-platforms-for-kids": "Which coding platform should my child use?",
  "website-builders-for-kids": "Which website builder can my child use?",
  "python-courses-for-kids": "Which Python course should my child take?",
};

/** The guides a route links to, as { href, label }. */
export function relatedGuides(route) {
  const lesson = /^\/lesson\/(\d+)$/.exec(route || '');
  const slugs = lesson ? guidesForLesson(Number(lesson[1])) : GUIDES_BY_ROUTE[route || '/'] || [];
  return slugs
    .filter((slug) => GUIDE_LABELS[slug])
    .map((slug) => ({ href: `/guide/${slug}`, label: GUIDE_LABELS[slug] }));
}
