#!/usr/bin/env node
/**
 * Project checks that do not need a browser: required files, local asset
 * references, JavaScript syntax, deck integrity and host configuration.
 * Run with `npm run check` (and in CI after `npm test`).
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ALL_DECKS,
  BUILT_IN_DECKS,
  DECK_COLORS,
  DECK_EMOJIS,
  EVERYTHING_DECK,
  TEAM_COLORS,
} from '../public/js/data.js';
import {
  MAX_WORD_LENGTH,
  MAX_WORDS_PER_DECK,
  MIN_WORDS_PER_DECK,
  sanitizeCustomDeck,
} from '../public/js/engine.js';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const publicDir = join(root, 'public');

let passed = 0;
const failures = [];
const notes = [];

function check(condition, message) {
  if (condition) passed += 1;
  else failures.push(message);
}

function read(relativePath) {
  return readFileSync(join(root, relativePath), 'utf8');
}

function existsInPublic(urlPath) {
  const clean = urlPath.split(/[?#]/)[0];
  if (clean === '/' || clean === '') return existsSync(join(publicDir, 'index.html'));
  const target = join(publicDir, ...clean.replace(/^\/+/, '').split('/'));
  return existsSync(target) && statSync(target).isFile();
}

/* 1. Required files ------------------------------------------------------- */
const REQUIRED_FILES = [
  'index.html',
  'styles.css',
  'sw.js',
  '_headers',
  'favicon.svg',
  'manifest.webmanifest',
  'icons/icon.svg',
  'js/app.js',
  'js/data.js',
  'js/engine.js',
  'assets/fonts/bricolage-grotesque-latin.woff2',
  'assets/fonts/dm-sans-latin.woff2',
  'assets/fonts/caveat-latin.woff2',
  'assets/fonts/OFL-BricolageGrotesque.txt',
  'assets/fonts/OFL-DMSans.txt',
  'assets/fonts/OFL-Caveat.txt',
];
for (const file of REQUIRED_FILES) {
  check(existsSync(join(publicDir, file)), `Missing required file: public/${file}`);
}

/* 2. Local references in index.html --------------------------------------- */
const html = read('public/index.html');
for (const match of html.matchAll(/(?:href|src)="(\/[^"#?]*)"/g)) {
  check(existsInPublic(match[1]), `public/index.html points at a missing file: ${match[1]}`);
}
check(/<div id="app"[^>]*><\/div>/.test(html), 'public/index.html is missing the #app mount point.');
check(html.includes('rel="manifest"'), 'public/index.html does not link the web manifest.');

/* 3. Service worker shell -------------------------------------------------- */
const sw = read('public/sw.js');
const shellBlock = sw.match(/const SHELL = \[([\s\S]*?)\];/);
check(Boolean(shellBlock), 'public/sw.js is missing its SHELL list.');
if (shellBlock) {
  const shell = [...shellBlock[1].matchAll(/'([^']+)'/g)].map((match) => match[1]);
  check(shell.length >= 10, 'public/sw.js SHELL list looks empty.');
  for (const entry of shell) {
    check(existsInPublic(entry), `public/sw.js caches a missing file: ${entry}`);
  }
  for (const file of readdirSync(join(publicDir, 'js'))) {
    if (file.endsWith('.js')) {
      check(shell.includes(`/js/${file}`), `public/sw.js SHELL is missing /js/${file} (offline mode would break).`);
    }
  }
}

/* 4. JavaScript syntax ----------------------------------------------------- */
const scriptsToCheck = [
  ...readdirSync(join(publicDir, 'js')).filter((file) => file.endsWith('.js')).map((file) => `public/js/${file}`),
  'public/sw.js',
  'scripts/dev-server.mjs',
  'scripts/check.mjs',
];
for (const script of scriptsToCheck) {
  try {
    execFileSync(process.execPath, ['--check', join(root, script)], { stdio: 'pipe' });
    passed += 1;
  } catch (error) {
    failures.push(`Syntax error in ${script}: ${String(error.stderr || error.message).split('\n')[0]}`);
  }
}

/* 5. Deck data integrity --------------------------------------------------- */
const builtInIds = new Set();
for (const deck of BUILT_IN_DECKS) {
  check(!builtInIds.has(deck.id), `Duplicate built-in deck id: ${deck.id}`);
  builtInIds.add(deck.id);
  for (const field of ['name', 'emoji', 'tag', 'blurb', 'color']) {
    check(typeof deck[field] === 'string' && deck[field].trim() !== '', `Deck "${deck.id}" is missing ${field}.`);
  }
  check(/^#[0-9a-f]{6}$/i.test(deck.color), `Deck "${deck.id}" has an invalid hex colour: ${deck.color}`);
  check(
    deck.words.length >= MIN_WORDS_PER_DECK && deck.words.length <= MAX_WORDS_PER_DECK,
    `Deck "${deck.id}" has ${deck.words.length} prompts (expected ${MIN_WORDS_PER_DECK}–${MAX_WORDS_PER_DECK}).`,
  );
  const seen = new Set();
  for (const word of deck.words) {
    check([1, 2, 3].includes(word.level), `Deck "${deck.id}" has a prompt with an invalid level: ${word.text}`);
    check(
      word.text.length > 0 && word.text.length <= MAX_WORD_LENGTH,
      `Deck "${deck.id}" has a prompt with an invalid length: ${word.text}`,
    );
    const key = word.text.trim().toLowerCase();
    check(!seen.has(key), `Deck "${deck.id}" repeats a prompt: ${word.text}`);
    seen.add(key);
  }
}

check(ALL_DECKS.length === BUILT_IN_DECKS.length + 1, 'ALL_DECKS should contain the built-in decks plus Everything Mix.');
check(EVERYTHING_DECK.id === 'everything', 'Everything Mix has an unexpected id.');
check(BUILT_IN_DECKS.length === 11, `Expected 11 built-in decks, found ${BUILT_IN_DECKS.length}.`);
check(BUILT_IN_DECKS.some((deck) => deck.id === 'first-date'), 'Expected a built-in First Date deck for two.');
const everythingKeys = new Set(EVERYTHING_DECK.words.map((word) => word.text.trim().toLowerCase()));
check(
  everythingKeys.size === EVERYTHING_DECK.words.length,
  'Everything Mix contains duplicate prompts.',
);
notes.push(`${BUILT_IN_DECKS.length} built-in decks · ${BUILT_IN_DECKS.reduce((sum, deck) => sum + deck.words.length, 0)} curated prompts · ${EVERYTHING_DECK.words.length} in Everything Mix`);

check(TEAM_COLORS.length === 4, 'Expected four team colours (2–4 teams).');
check(DECK_EMOJIS.includes('🎭'), 'The studio default emoji 🎭 is missing from DECK_EMOJIS.');
check(DECK_EMOJIS.length >= 12, 'DECK_EMOJIS looks too small for the studio picker.');
check(DECK_COLORS.length >= 4, 'DECK_COLORS looks too small for the studio picker.');

// Every studio colour must survive the engine's storage sanitizer unchanged.
for (const color of DECK_COLORS) {
  const cleaned = sanitizeCustomDeck({
    id: 'custom-check-1',
    name: 'Check deck',
    emoji: '🎭',
    color: color.value,
    words: [
      { text: 'Prompt one', level: 1 },
      { text: 'Prompt two', level: 2 },
      { text: 'Prompt three', level: 3 },
    ],
  });
  check(Boolean(cleaned) && cleaned.color === color.value, `Engine sanitizer rejects studio colour ${color.value}.`);
}

/* 6. Styling sanity -------------------------------------------------------- */
const css = read('public/styles.css');
const openBraces = (css.match(/{/g) || []).length;
const closeBraces = (css.match(/}/g) || []).length;
check(openBraces === closeBraces, `public/styles.css has unbalanced braces (${openBraces} { vs ${closeBraces} }).`);
check(css.includes('prefers-reduced-motion'), 'public/styles.css should respect prefers-reduced-motion.');
check(!/fonts\.googleapis|fonts\.gstatic|cdn\.|unpkg|jsdelivr/i.test(css + html), 'The site should not depend on external CDNs or font hosts.');
check(!/@import\s+url\(\s*['"]?https?:/i.test(css), 'public/styles.css should not @import remote stylesheets.');

/* 7. Manifest -------------------------------------------------------------- */
let manifest = null;
try {
  manifest = JSON.parse(read('public/manifest.webmanifest'));
} catch (error) {
  failures.push('public/manifest.webmanifest is not valid JSON.');
}
if (manifest) {
  check(typeof manifest.name === 'string' && manifest.name.length > 0, 'Manifest is missing a name.');
  check(manifest.display === 'standalone', 'Manifest should use display: "standalone".');
  check(manifest.start_url === '/', 'Manifest start_url should be "/".');
  check(Array.isArray(manifest.icons) && manifest.icons.length > 0, 'Manifest has no icons.');
  for (const icon of manifest.icons || []) {
    check(existsInPublic(icon.src), `Manifest icon is missing: ${icon.src}`);
  }
}

/* 8. Hosting config -------------------------------------------------------- */
let wrangler = null;
try {
  wrangler = JSON.parse(read('wrangler.jsonc'));
} catch (error) {
  failures.push('wrangler.jsonc is not valid JSON (remove comments or fix the syntax).');
}
if (wrangler) {
  check(typeof wrangler.name === 'string' && wrangler.name.length > 0, 'wrangler.jsonc needs a Worker name.');
  check(wrangler.assets?.directory === './public', 'wrangler.jsonc should serve assets from ./public.');
  check(
    wrangler.assets?.not_found_handling === 'single-page-application',
    'wrangler.jsonc should use single-page-application fallback.',
  );
}

const pkg = JSON.parse(read('package.json'));
for (const script of ['dev', 'test', 'check', 'deploy', 'preview']) {
  check(typeof pkg.scripts?.[script] === 'string', `package.json is missing the "${script}" script.`);
}

/* 9. Headers --------------------------------------------------------------- */
const headers = read('public/_headers');
check(headers.includes('Content-Security-Policy'), 'public/_headers is missing a Content-Security-Policy.');
check(headers.includes("script-src 'self'"), 'CSP should only allow same-origin scripts.');
check(headers.includes('X-Content-Type-Options: nosniff'), 'public/_headers should set X-Content-Type-Options: nosniff.');

/* Report ------------------------------------------------------------------- */
for (const note of notes) console.log(`  · ${note}`);
if (failures.length > 0) {
  console.error(`\n✖ ${failures.length} check${failures.length === 1 ? '' : 's'} failed (${passed} passed):`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log(`\n✔ All ${passed} checks passed.`);
