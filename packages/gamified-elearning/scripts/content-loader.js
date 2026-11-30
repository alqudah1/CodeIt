'use strict';

/**
 * content-loader.js
 * -----------------
 * Reads the app's ESM content modules (blog posts, lesson data) from a plain
 * CommonJS build script, without adding a bundler step.
 *
 * Why this exists: the static SEO generator runs as `postbuild` in Node. The
 * content it needs to inline lives in `src/data/blogPosts.js` and
 * `src/pages/Lessons/lessonData/*.js`, which are ES modules and contain regex
 * literals (so they cannot simply be JSON.parse'd). We evaluate them in a vm
 * sandbox after rewriting `export default X` to `module.exports = X`.
 *
 * Single source of truth is preserved: the React app and the crawlable static
 * HTML are generated from the same files. Edit the content once.
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SRC = path.resolve(__dirname, '../src');

function loadEsmDefault(filePath, provided = null) {
  let source = fs.readFileSync(filePath, 'utf8');

  // A module that imports another content module (the lesson plans import
  // the powers) is loaded with what it imports handed in, so the import line
  // goes and the names are already in scope. Anything else still throws.
  if (provided) {
    source = source.replace(/^import\s*\{([^}]*)\}\s*from\s*['"][^'"]+['"];?\s*$/gm, (line, names) => {
      const wanted = names.split(',').map((n) => n.trim()).filter(Boolean);
      const missing = wanted.filter((n) => !(n in provided));
      if (missing.length) throw new Error(`content-loader: ${path.basename(filePath)} imports ${missing.join(', ')}, which was not provided`);
      return '';
    });
  }
  // `export const X` and `export function f` are collected so they reach
  // module.exports like the names in an export block do.
  const named = [...source.matchAll(/export\s+(?:const|let|function|class)\s+([A-Za-z_$][\w$]*)/g)].map((m) => m[1]);

  // `export default foo;`      -> `module.exports = foo;`
  // `export { A, B };`          -> `module.exports = { A, B };`
  // `export const X = ...;`     -> `const X = ...;` (collected by the block above)
  const cjs = source
    .replace(/export\s+default\s+/g, 'module.exports = ')
    .replace(/export\s*\{([^}]*)\}\s*;/g, (_, names) => `module.exports = {${names}};`)
    .replace(/export\s+(const|let|function|class)\s/g, '$1 ')
    + (named.length ? `\n;Object.assign(module.exports, { ${named.join(', ')} });\n` : '');

  const sandboxModule = { exports: {} };
  const context = vm.createContext({
    ...(provided || {}),
    module: sandboxModule,
    exports: sandboxModule.exports,
    require: () => {
      throw new Error(
        `content-loader: ${path.basename(filePath)} must not import other modules`
      );
    },
    console,
  });

  try {
    vm.runInContext(cjs, context, { filename: filePath, timeout: 5000 });
  } catch (error) {
    throw new Error(`content-loader: failed to evaluate ${filePath}\n${error.message}`);
  }

  return sandboxModule.exports;
}

/** The starter games, including the short list the front page shows. */
function loadStarterGames() {
  // Each game is a file of its own under starterGames/, so that no script the
  // site ships is large. They are read first and handed to the list.
  const dir = path.join(SRC, 'pages/Builder/starterGames');
  const shared = loadEsmDefault(path.join(dir, 'shared.js'));
  const games = {};
  for (const file of fs.readdirSync(dir).filter((name) => name.endsWith('.js') && name !== 'shared.js').sort()) {
    Object.assign(games, loadEsmDefault(path.join(dir, file), shared));
  }
  const module_ = loadEsmDefault(path.join(SRC, 'pages/Builder/starterGames.js'), games);
  if (!Array.isArray(module_.HOME_PICKS) || !Array.isArray(module_.STARTER_GAMES)) {
    throw new Error('content-loader: starterGames.js did not export HOME_PICKS and STARTER_GAMES');
  }
  return module_;
}

/** The /press content, as a function of the values that change. */
function loadPressFacts() {
  const build = loadEsmDefault(path.join(SRC, 'data/pressFacts.js'));
  if (typeof build !== 'function') {
    throw new Error('content-loader: pressFacts.js did not export a function');
  }
  return build;
}

/** The /schools content, as a function of the values that change. */
function loadSchoolFacts() {
  const build = loadEsmDefault(path.join(SRC, 'data/schoolFacts.js'));
  if (typeof build !== 'function') {
    throw new Error('content-loader: schoolFacts.js did not export a function');
  }
  return build;
}

/** /ai-website-builder-for-kids, as a function of the values that change. */
function loadWebsiteBuilderPage() {
  const build = loadEsmDefault(path.join(SRC, 'data/websiteBuilderPage.js'));
  if (typeof build !== 'function') {
    throw new Error('content-loader: websiteBuilderPage.js did not export a function');
  }
  return build;
}

/** The /learn-python-for-kids questions, as a function of age and price. */
function loadLearnPythonFaqs() {
  const build = loadEsmDefault(path.join(SRC, 'data/learnPythonFaqs.js'));
  if (typeof build !== 'function') {
    throw new Error('content-loader: learnPythonFaqs.js did not export a function');
  }
  return build;
}

/** Which guides each route links to, shared with the app. */
function loadRelatedGuides() {
  const mod = loadEsmDefault(path.join(SRC, 'data/relatedGuides.js'));
  if (!mod || !mod.GUIDES_BY_ROUTE || typeof mod.relatedGuides !== 'function') {
    throw new Error('content-loader: relatedGuides.js did not export the expected names');
  }
  return mod;
}

/** The journey puzzles for lessons 1 to 10, as the app defines them. */
function loadPuzzleConfigs() {
  const mod = loadEsmDefault(path.join(SRC, 'pages/Journey/puzzleConfigs.js'));
  const configs = mod && mod.PUZZLE_CONFIGS;
  if (!configs || typeof configs !== 'object') {
    throw new Error('content-loader: puzzleConfigs.js did not export PUZZLE_CONFIGS');
  }
  return configs;
}

/** The playground's starter templates, as the playground shows them. */
function loadPlaygroundPresets() {
  const mod = loadEsmDefault(path.join(SRC, 'pages/Playground/presets.js'));
  const presets = mod && mod.PRESETS;
  if (!Array.isArray(presets) || presets.length === 0) {
    throw new Error('content-loader: presets.js did not export PRESETS');
  }
  return presets;
}

/** All blog posts, in file order. */
function loadBlogPosts() {
  const posts = loadEsmDefault(path.join(SRC, 'data/blogPosts.js'));
  if (!Array.isArray(posts) || posts.length === 0) {
    throw new Error('content-loader: blogPosts.js did not export a non-empty array');
  }
  return posts;
}

/** Lessons 1..16 keyed by lesson number. Missing files are skipped, not fatal. */
function loadLessons() {
  const dir = path.join(SRC, 'pages/Lessons/lessonData');
  const lessons = new Map();

  for (const file of fs.readdirSync(dir)) {
    const match = /^lesson(\d+)\.js$/.exec(file);
    if (!match) continue;
    const number = Number(match[1]);
    try {
      lessons.set(number, loadEsmDefault(path.join(dir, file)));
    } catch (error) {
      console.warn(`content-loader: skipping ${file} — ${error.message}`);
    }
  }

  if (lessons.size === 0) {
    throw new Error('content-loader: no lesson data files could be loaded');
  }
  return lessons;
}

/** Long-form guide pages, shared with the React GuidePage component. */
function loadGuidePages() {
  // The articles are in files of about 40 KB under data/guides/, so that no
  // script the site ships is large. They are read first and handed to the list.
  const dir = path.join(SRC, 'data/guides');
  const parts = {};
  for (const file of fs.readdirSync(dir).filter((name) => name.endsWith('.js')).sort()) {
    Object.assign(parts, loadEsmDefault(path.join(dir, file)));
  }
  const guides = loadEsmDefault(path.join(SRC, 'data/guidePages.js'), parts);
  if (!Array.isArray(guides) || guides.length === 0) {
    throw new Error('content-loader: guidePages.js did not export a non-empty array');
  }
  return guides;
}

/** The same Markdown renderer the React app uses, so both agree exactly. */
function loadMarkdownRenderer() {
  const render = loadEsmDefault(path.join(SRC, 'utils/markdown.js'));
  if (typeof render !== 'function') {
    throw new Error('content-loader: markdown.js did not export a function');
  }
  return render;
}

/** The single FAQ list shared with the /faq page and the parent guide. */
function loadFaqs() {
  const faqs = loadEsmDefault(path.join(SRC, 'data/faqs.js'));
  if (!Array.isArray(faqs) || faqs.length === 0) {
    throw new Error('content-loader: faqs.js did not export a non-empty array');
  }
  return faqs;
}

/** Company identity, so the Organization schema has exactly one source. */
function loadCompany() {
  const company = loadEsmDefault(path.join(SRC, 'config/company.js'));
  if (!company || typeof company.organizationSchema !== 'function') {
    throw new Error('content-loader: company.js did not export the expected object');
  }
  return company;
}

/** Price constants, shared with the pricing page so there is one source. */
function loadPricing() {
  const pricing = loadEsmDefault(path.join(SRC, 'config/pricing.js'));
  if (!pricing || !pricing.PRICE_PER_INTERVAL) {
    throw new Error('content-loader: pricing.js did not export the expected constants');
  }
  return pricing;
}

/**
 * Title and description per route, shared with the React app's useSEO hook.
 * Both sides reading one object is what stops a page telling a person one
 * thing and a crawler another.
 */
function loadPageMeta() {
  const meta = loadEsmDefault(path.join(SRC, 'data/pageMeta.js'));
  if (!meta || typeof meta !== 'object' || !Object.keys(meta).length) {
    throw new Error('content-loader: pageMeta.js did not export a non-empty object');
  }
  return meta;
}

/**
 * Every price this site states about a competitor, with the source it came
 * from and the date it was read. See src/data/competitorPrices.js for why one
 * file rather than each guide holding its own copy.
 */
function loadCompetitorPrices() {
  const ledger = loadEsmDefault(path.join(SRC, 'data/competitorPrices.js'));
  if (!ledger || typeof ledger !== 'object' || !Object.keys(ledger).length) {
    throw new Error('content-loader: competitorPrices.js did not export a non-empty object');
  }
  return ledger;
}

/** The twelve lesson plans, built from the twelve powers exactly as the app builds them. */
function loadLessonPlans() {
  const powers = loadEsmDefault(path.join(SRC, 'pages/Powers/powers.js'));
  if (!Array.isArray(powers.POWERS) || powers.POWERS.length !== 12) {
    throw new Error('content-loader: powers.js did not export twelve POWERS');
  }
  const plans = loadEsmDefault(path.join(SRC, 'pages/Class/lessonPlans.js'), { POWERS: powers.POWERS });
  if (!Array.isArray(plans.PLANS) || plans.PLANS.length !== powers.POWERS.length) {
    throw new Error('content-loader: lessonPlans.js did not export one plan per power');
  }
  // The powers ride along so a plan page can show what the children change.
  return { ...plans, POWERS: powers.POWERS };
}

module.exports = {
  loadLessonPlans,
  loadCompetitorPrices,
  loadStarterGames,
  loadPressFacts,
  loadSchoolFacts,
  loadPuzzleConfigs,
  loadPlaygroundPresets,
  loadWebsiteBuilderPage,
  loadLearnPythonFaqs,
  loadRelatedGuides,
  loadPageMeta,
  loadPricing,
  loadBlogPosts,
  loadLessons,
  loadGuidePages,
  loadMarkdownRenderer,
  loadFaqs,
  loadCompany,
  loadEsmDefault,
};
