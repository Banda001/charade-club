import {
  ALL_DECKS,
  BUILT_IN_DECKS,
  DECK_COLORS,
  DECK_EMOJIS,
  TEAM_COLORS,
  getBuiltInDeck,
} from './data.js';
import {
  LEVEL_NAMES,
  MAX_WORDS_PER_DECK,
  MIN_WORDS_PER_DECK,
  WordBag,
  buildSchedule,
  countByLevel,
  formatTime,
  getResults,
  isDifficulty,
  parseDeckWords,
  resolveWordPool,
  sanitizeCustomDeck,
} from './engine.js';

/* ==========================================================================
   Constants + small helpers
   ========================================================================== */

const STORAGE_KEYS = {
  settings: 'charade-club:settings:v1',
  decks: 'charade-club:decks:v1',
};

const TIMER_OPTIONS = [30, 45, 60, 90, 120];
const ROUND_OPTIONS = [1, 2, 3, 4];
const SKIP_OPTIONS = [0, 2, 3, 5, 'unlimited'];
const DIFFICULTY_OPTIONS = [
  { value: 'mix', label: 'Mix' },
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];
const DEFAULT_SETTINGS = {
  timer: 60,
  rounds: 2,
  skips: 3,
  difficulty: 'mix',
  teams: [{ name: '' }, { name: '' }],
  sound: true,
  lastDeckId: 'couples',
};
const CUSTOM_BLURB = 'A custom deck made by you.';
const TICKER_ITEMS = [
  'First date',
  'Date night',
  'The group chat',
  'Youth fellowship',
  'Bible stories',
  'Family game night',
  "Kids' corner",
  'Office party',
  'Chisanyama & chill',
  'Match day',
  'Movie night',
  'Surprise me',
];
const SAID = 'data-action="open-how"';
const REDUCED_MOTION =
  typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => {
    switch (char) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      default:
        return '&#39;';
    }
  });
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function plural(count, singular, pluralForm = `${singular}s`) {
  return count === 1 ? singular : pluralForm;
}

function formatList(items) {
  if (items.length <= 1) return items[0] ?? '';
  if (items.length === 2) return `${items[0]} & ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} & ${items[items.length - 1]}`;
}

function skipLimitToNumber(limit) {
  return limit === 'unlimited' || limit === Infinity ? Infinity : Number(limit);
}

function skipCountText(limit) {
  const n = skipLimitToNumber(limit);
  return Number.isFinite(n) ? String(n) : '∞';
}

function skipSummary(limit) {
  const n = skipLimitToNumber(limit);
  if (!Number.isFinite(n)) return 'Unlimited skips';
  if (n === 0) return 'No skips';
  return `${n} ${plural(n, 'skip')}`;
}

function difficultySummary(difficulty) {
  if (difficulty === 'mix') return 'Mixed difficulty';
  return `${difficulty[0].toUpperCase()}${difficulty.slice(1)} difficulty`;
}

function optionValue(value) {
  return String(value);
}

/* ==========================================================================
   Icons + shared markup
   ========================================================================== */

const ICONS = {
  arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  arrowLeft: '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>',
  play: '<path d="M7 4.5v15l13-7.5-13-7.5Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  pause: '<rect x="6" y="4" width="4.2" height="16" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.8" y="4" width="4.2" height="16" rx="1.2" fill="currentColor" stroke="none"/>',
  check: '<path d="m4.5 12.5 4.8 4.8L19.5 7"/>',
  skip: '<path d="M5 5.2v13.6l10-6.8-10-6.8Z" fill="currentColor" stroke="currentColor" stroke-linejoin="round"/><path d="M19 5v14"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  clock: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.2V12l3.2 2"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  sparkles: '<path d="m11 3 1.9 5.6L18.5 10l-5.6 1.9L11 17.5l-1.9-5.6L3.5 10l5.6-1.4L11 3Z"/><path d="m18.5 14 .8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z"/>',
  star: '<path d="m12 3 2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6-4.5-4.2 6.1-.8L12 3Z" fill="currentColor" stroke="currentColor" stroke-linejoin="round"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="M6.5 7l1 12.5h9l1-12.5"/><path d="M10 11v5M14 11v5"/>',
  pencil: '<path d="M4 20h4l11-11a2.1 2.1 0 0 0-3-3L5 17v3Z"/><path d="m13.5 7.5 3 3"/>',
  volume: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  volumeX: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',
  home: '<path d="m3 11 9-7.5 9 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M9.8 20v-6h4.4v6"/>',
  refresh: '<path d="M20 5v5h-5"/><path d="M4.6 9.2A8 8 0 0 1 19.5 10"/><path d="M4 19v-5h5"/><path d="M19.4 14.8A8 8 0 0 1 4.5 14"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.6h.01"/>',
  crown: '<path d="m3.5 8 4.6 4L12 5l3.9 7 4.6-4-1.8 10.5H5.3L3.5 8Z" fill="currentColor" stroke="currentColor" stroke-linejoin="round"/>',
  shuffle: '<path d="M3 7h3.2c4.6 0 6.4 10 11 10H21"/><path d="m18 14 3 3-3 3"/><path d="M3 17h3.2c1.5 0 2.7-1.1 3.8-2.6"/><path d="M13.8 9.6C14.7 8.2 15.8 7 17.2 7H21"/><path d="m18 4 3 3-3 3"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.2"/><circle cx="8" cy="17" r="2.2"/>',
  lightbulb: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M8.2 14.2A6 6 0 1 1 15.8 14.2c-.8.6-1.2 1.3-1.3 2.3h-5c-.1-1-.5-1.7-1.3-2.3Z"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H4.5v1.5a3 3 0 0 0 3 3"/><path d="M16 6h3.5v1.5a3 3 0 0 1-3 3"/><path d="M12 13v4"/><path d="M8.5 20.5h7"/><path d="M9.5 17h5v3.5h-5z"/>',
};

function icon(name, size = 20) {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] ?? ''}</svg>`;
}

const BRAND_SVG = `<svg class="brand-mark" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
  <rect x="2.5" y="2.5" width="59" height="59" rx="17" fill="#FF5B35" stroke="#171512" stroke-width="4"/>
  <path d="M17 23.5c0-2.5 2-4.5 4.5-4.5h21c2.5 0 4.5 2 4.5 4.5V34c0 10.6-6.7 18.7-15 22-8.3-3.3-15-11.4-15-22v-10.5Z" fill="#FFFDF7" stroke="#171512" stroke-width="3.6" stroke-linejoin="round"/>
  <path d="M24 28.5c1-1.7 3-1.7 4 0M36 28.5c1-1.7 3-1.7 4 0" fill="none" stroke="#171512" stroke-width="3.6" stroke-linecap="round"/>
  <path d="M24 37c2.4 3.2 5.2 4.8 8 4.8s5.6-1.6 8-4.8" fill="none" stroke="#171512" stroke-width="4" stroke-linecap="round"/>
</svg>`;

function brandMarkup(action = 'go-home', small = false) {
  return `<button type="button" class="brand${small ? ' brand--small' : ''}" data-action="${action}" aria-label="Charade Club — home">
    ${BRAND_SVG}
    <span>Charade Club<span class="brand-dot">.</span></span>
  </button>`;
}

function soundButton(extraClass = '') {
  const isOn = state.settings.sound;
  return `<button type="button" class="icon-btn ${extraClass}" data-action="toggle-sound" aria-label="${isOn ? 'Mute sound' : 'Turn sound on'}" aria-pressed="${isOn}" title="${isOn ? 'Sound on' : 'Sound off'}">${icon(isOn ? 'volume' : 'volumeX', 20)}</button>`;
}

function syncSoundButtons() {
  const isOn = state.settings.sound;
  document.querySelectorAll('[data-action="toggle-sound"]').forEach((button) => {
    button.innerHTML = icon(isOn ? 'volume' : 'volumeX', 20);
    button.setAttribute('aria-label', isOn ? 'Mute sound' : 'Turn sound on');
    button.setAttribute('aria-pressed', String(isOn));
    button.setAttribute('title', isOn ? 'Sound on' : 'Sound off');
  });
}

function homeHeader() {
  return `<header class="site-header">
    ${brandMarkup('go-home')}
    <div class="header-actions">
      <button type="button" class="nav-link nav-how" ${SAID}>${icon('info', 18)} How to play</button>
      ${soundButton()}
    </div>
  </header>`;
}

function simpleHeader({ brandAction = 'go-home', soundClass = '' } = {}) {
  return `<header class="site-header">
    ${brandMarkup(brandAction)}
    <div class="header-actions">
      <button type="button" class="nav-link nav-how" ${SAID}>${icon('info', 18)} How to play</button>
      ${soundButton(soundClass)}
    </div>
  </header>`;
}

function siteFooter() {
  return `<footer class="site-footer">
    <div class="container footer-inner">
      <span class="brand" aria-label="Charade Club">
        ${BRAND_SVG}
        <span>Charade Club<span class="brand-dot">.</span></span>
      </span>
      <p class="footer-note">© ${new Date().getFullYear()} Charade Club. Made for game nights, youth camps and loud rooms across Zambia.</p>
      <div class="footer-links">
        <button type="button" class="nav-link" ${SAID}>How to play</button>
        <a class="nav-link" href="https://github.com/Banda001/charade-club" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
      </div>
    </div>
  </footer>`;
}

function miniScoreboard(currentIndex = -1) {
  const game = state.game;
  if (!game) return '';
  return `<div class="mini-scoreboard" aria-label="Scoreboard">
    ${game.teams
      .map(
        (team, index) => `<span class="score-pill${index === currentIndex ? ' is-current' : ''}" style="--team:${team.color}">
          <span class="score-dot"></span>
          <span>${esc(team.name)}</span>
          <b>${team.score}</b>
        </span>`,
      )
      .join('')}
  </div>`;
}

/* ==========================================================================
   Sound (tiny Web Audio synth — no audio files)
   ========================================================================== */

const sound = (() => {
  let ctx = null;

  function ensure() {
    if (!state.settings.sound) return null;
    try {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      if (!ctx) ctx = new AudioCtor();
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    } catch (error) {
      return null;
    }
  }

  function tone(freq, duration, { type = 'sine', gain = 0.06, when = 0, slideTo = null } = {}) {
    const audio = ensure();
    if (!audio) return;
    try {
      const start = audio.currentTime + when;
      const osc = audio.createOscillator();
      const gainNode = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), start + duration);
      }
      gainNode.gain.setValueAtTime(0.0001, start);
      gainNode.gain.exponentialRampToValueAtTime(gain, start + 0.014);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gainNode);
      gainNode.connect(audio.destination);
      osc.start(start);
      osc.stop(start + duration + 0.04);
    } catch (error) {
      // Sound is a nice-to-have; never let audio break the game.
    }
  }

  return {
    unlock() {
      ensure();
    },
    tick() {
      tone(540, 0.09, { type: 'triangle', gain: 0.07 });
    },
    correct() {
      tone(659.25, 0.12, { type: 'triangle', gain: 0.085 });
      tone(880, 0.2, { type: 'triangle', gain: 0.085, when: 0.07 });
    },
    skip() {
      tone(320, 0.14, { type: 'sine', gain: 0.065, slideTo: 190 });
    },
    urgent() {
      tone(880, 0.06, { type: 'square', gain: 0.028 });
    },
    timeUp() {
      tone(392, 0.2, { type: 'sawtooth', gain: 0.045 });
      tone(293.66, 0.4, { type: 'sawtooth', gain: 0.045, when: 0.17 });
    },
    win() {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => {
        tone(freq, 0.3, { type: 'triangle', gain: 0.075, when: index * 0.12 });
      });
      tone(1318.5, 0.55, { type: 'triangle', gain: 0.065, when: 0.48 });
    },
    pause() {
      tone(440, 0.1, { type: 'sine', gain: 0.05 });
      tone(349.23, 0.13, { type: 'sine', gain: 0.045, when: 0.08 });
    },
  };
})();

/* ==========================================================================
   Persistent state
   ========================================================================== */

function defaultSettings() {
  return clone(DEFAULT_SETTINGS);
}

function normalizeSettings(raw) {
  const base = defaultSettings();
  if (!raw || typeof raw !== 'object') return base;

  if (TIMER_OPTIONS.includes(raw.timer)) base.timer = raw.timer;
  if (ROUND_OPTIONS.includes(raw.rounds)) base.rounds = raw.rounds;
  if (SKIP_OPTIONS.includes(raw.skips)) base.skips = raw.skips;
  if (isDifficulty(raw.difficulty)) base.difficulty = raw.difficulty;
  if (typeof raw.sound === 'boolean') base.sound = raw.sound;
  if (typeof raw.lastDeckId === 'string') base.lastDeckId = raw.lastDeckId;

  if (Array.isArray(raw.teams)) {
    const teams = raw.teams
      .slice(0, TEAM_COLORS.length)
      .filter((team) => team && typeof team === 'object')
      .map((team) => ({ name: typeof team.name === 'string' ? team.name.slice(0, 22) : '' }));
    if (teams.length >= 2) base.teams = teams;
  }
  return base;
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.settings);
    return normalizeSettings(raw ? JSON.parse(raw) : null);
  } catch (error) {
    return defaultSettings();
  }
}

function saveSettings() {
  try {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(state.settings));
  } catch (error) {
    // Private browsing or a full quota: the game still works for this session.
  }
}

function loadCustomDecks() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.decks) || '[]');
    if (!Array.isArray(raw)) return [];
    const seen = new Set();
    const decks = [];
    for (const item of raw) {
      const deck = sanitizeCustomDeck(item);
      if (!deck || seen.has(deck.id)) continue;
      if (deck.words.length < MIN_WORDS_PER_DECK) continue;
      seen.add(deck.id);
      decks.push(deck);
    }
    return decks;
  } catch (error) {
    return [];
  }
}

function saveCustomDecks() {
  try {
    localStorage.setItem(STORAGE_KEYS.decks, JSON.stringify(state.customDecks));
    return true;
  } catch (error) {
    return false;
  }
}

const state = {
  settings: loadSettings(),
  customDecks: loadCustomDecks(),
  route: { name: 'home' },
  studio: null,
  game: null,
  clock: null,
  runtime: {
    countdownTimer: null,
    rafId: null,
    plusTimers: new Set(),
    wakeLock: null,
  },
  ui: {
    peekOffset: 0,
    scrollAfter: null,
    highlightDeckId: null,
    toastTimer: null,
  },
};

function getDeck(id) {
  return state.customDecks.find((deck) => deck.id === id) ?? getBuiltInDeck(id);
}

function sortedCustomDecks() {
  return [...state.customDecks].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

let app;

/* ==========================================================================
   Toasts + confirm dialog
   ========================================================================== */

function showToast(message, duration = 3400) {
  const region = document.getElementById('toast-region');
  if (!region) return;
  if (state.ui.toastTimer) {
    clearTimeout(state.ui.toastTimer);
    state.ui.toastTimer = null;
  }
  region.innerHTML = '';
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  region.appendChild(toast);
  state.ui.toastTimer = setTimeout(() => {
    toast.classList.add('is-leaving');
    state.ui.toastTimer = setTimeout(() => {
      if (toast.parentNode === region) region.removeChild(toast);
    }, 240);
  }, duration);
}

function confirmDialog({ title, body, confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger = false }) {
  return new Promise((resolve) => {
    const dialog = document.getElementById('confirm-dialog');
    if (!dialog || dialog.open) {
      resolve(false);
      return;
    }
    dialog.querySelector('#confirm-title').textContent = title;
    dialog.querySelector('#confirm-body').textContent = body;
    const cancelBtn = dialog.querySelector('[data-confirm="cancel"]');
    const okBtn = dialog.querySelector('[data-confirm="ok"]');
    cancelBtn.textContent = cancelLabel;
    okBtn.textContent = confirmLabel;
    okBtn.classList.toggle('btn-danger', danger);
    okBtn.classList.toggle('btn-primary', !danger);

    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      cancelBtn.removeEventListener('click', onCancel);
      okBtn.removeEventListener('click', onOk);
      dialog.removeEventListener('cancel', onCancelEvent);
      dialog.removeEventListener('click', onBackdrop);
      if (dialog.open) dialog.close();
      resolve(result);
    };
    const onCancel = () => finish(false);
    const onOk = () => finish(true);
    const onCancelEvent = (event) => {
      event.preventDefault();
      finish(false);
    };
    const onBackdrop = (event) => {
      if (event.target === dialog) finish(false);
    };
    cancelBtn.addEventListener('click', onCancel);
    okBtn.addEventListener('click', onOk);
    dialog.addEventListener('cancel', onCancelEvent);
    dialog.addEventListener('click', onBackdrop);
    dialog.showModal();
    cancelBtn.focus();
  });
}

/* ==========================================================================
   Home view
   ========================================================================== */

function deckCardTemplate(deck) {
  const isCustom = Boolean(deck.custom);
  const highlight = state.ui.highlightDeckId === deck.id ? ' is-highlight' : '';
  return `<article class="deck-card${isCustom ? ' deck-card--custom' : ''}${highlight}" data-deck-id="${esc(deck.id)}">
    <button type="button" class="deck-main" data-action="open-deck" data-deck-id="${esc(deck.id)}" aria-label="Play ${esc(deck.name)} — ${deck.words.length} prompts">
      <div class="deck-art" style="--deck-color:${esc(deck.color)}">
        <div class="deck-art-top">
          <span class="deck-tag">${esc(deck.tag)}</span>
          <span class="deck-count">${deck.words.length} prompts</span>
        </div>
        <div class="deck-emoji-wrap"><span class="deck-emoji" aria-hidden="true">${esc(deck.emoji)}</span></div>
      </div>
      <div class="deck-body">
        <div class="deck-title-row">
          <h3>${esc(deck.name)}</h3>
          ${isCustom ? '<span class="deck-own-badge">Yours</span>' : ''}
        </div>
        <p class="deck-blurb">${esc(deck.blurb)}</p>
        <span class="deck-play">Play this deck ${icon('arrowRight', 18)}</span>
      </div>
    </button>
    ${
      isCustom
        ? `<button type="button" class="deck-edit" data-action="edit-deck" data-deck-id="${esc(deck.id)}" aria-label="Edit ${esc(deck.name)}">${icon('pencil', 16)}</button>`
        : ''
    }
  </article>`;
}

function createDeckCardTemplate() {
  return `<article class="deck-card deck-card--create">
    <button type="button" class="deck-main" data-action="new-deck" aria-label="Build your own deck in the Deck Studio">
      <div class="create-art">
        <span class="create-spark" aria-hidden="true">${icon('sparkles', 24)}</span>
        <span class="create-plus" aria-hidden="true">${icon('plus', 32)}</span>
      </div>
      <div class="deck-body">
        <div class="deck-title-row"><h3>Build your own deck</h3></div>
        <p class="deck-blurb">Inside jokes, niche obsessions, youth group classics — your words, your rules.</p>
        <span class="deck-play">Open Deck Studio ${icon('arrowRight', 18)}</span>
      </div>
    </button>
  </article>`;
}

function tickerTemplate() {
  const group = `<div class="ticker-group">${TICKER_ITEMS.map(
    (item) => `<span class="ticker-item">${esc(item)} <span class="ticker-star" aria-hidden="true">✦</span></span>`,
  ).join('')}</div>`;
  return `<div class="ticker" aria-hidden="true"><div class="ticker-track">${group}${group}</div></div>`;
}

function heroTemplate() {
  return `<div class="hero-wrap">
    ${homeHeader()}
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero-copy">
        <div class="eyebrow"><span class="eyebrow-star">${icon('star', 14)}</span> The act-it-out party game · Made for Zambia</div>
        <h1 id="hero-title">Stop talking.<br /><span class="hero-hl">Start acting.<svg class="hero-underline" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path d="M5 15C48 3 84 20 128 11 172 2 225 8 295 13" fill="none" stroke="#FF5B35" stroke-width="8" stroke-linecap="round"/></svg></span></h1>
        <p class="hero-lede">Charade Club turns any room in Zambia into a stage. <strong>Pick a deck built for your people</strong> — first dates, the group chat, youth camp or a Sunday chisanyama — then act out ridiculous prompts before the clock runs out.</p>
        <div class="hero-cta">
          <button type="button" class="btn btn-primary btn-lg" data-action="scroll-decks">Pick your vibe ${icon('arrowRight', 20)}</button>
          <button type="button" class="btn btn-ghost btn-lg" ${SAID}>${icon('play', 18)} How to play</button>
        </div>
        <div class="hero-stats" aria-label="Game facts">
          <div class="stat"><strong>440</strong><span>prompts</span></div>
          <div class="stat"><strong>11</strong><span>curated vibes</span></div>
          <div class="stat"><strong>2–4</strong><span>teams</span></div>
        </div>
      </div>

      <div class="hero-art" role="img" aria-label="A stack of colourful Charade Club prompt cards: Left on read for The Group Chat, Slow dance for Date Night, and Roasting maize at camp for Youth Night.">
        <div class="hero-sun" aria-hidden="true"></div>
        <div class="hand-note" aria-hidden="true">no talking!<svg width="48" height="34" viewBox="0 0 48 34" fill="none"><path d="M44 4C31 7 17 11 9 24" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="m5 17 4 8 8-4" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>

        <div class="hero-card hero-card--a" aria-hidden="true">
          <div class="hero-card-inner">
            <div class="hero-mini-top"><span class="hero-pill">💬 The Group Chat</span></div>
            <div class="hero-word">Left on read</div>
            <div class="hero-mini-foot"><span>Friends</span><span class="hero-dots"><i class="is-on"></i><i class="is-on"></i><i></i></span></div>
          </div>
        </div>

        <div class="hero-card hero-card--b" aria-hidden="true">
          <div class="hero-card-inner">
            <div class="hero-mini-top"><span class="hero-tag">💘 Date night</span><span class="hero-timer">0:47</span></div>
            <div class="hero-word"><span>Slow</span><span>dance</span></div>
            <div class="hero-mini-foot"><span>Act it out!</span><span class="hero-dots"><i class="is-on"></i><i class="is-on"></i><i></i></span></div>
          </div>
        </div>

        <div class="hero-card hero-card--c" aria-hidden="true">
          <div class="hero-card-inner">
            <div class="hero-mini-top"><span class="hero-pill">🔥 Youth night</span></div>
            <div class="hero-word">Roasting maize at camp</div>
            <div class="hero-mini-foot"><span>+1 point</span>${icon('sparkles', 15)}</div>
          </div>
        </div>

        <div class="sticker-burst" aria-hidden="true"><div><span>No words!</span><small>Act it out</small></div></div>
        <div class="sticker-time" aria-hidden="true">${icon('clock', 16)} 60 sec on the clock</div>
      </div>
    </section>
    ${tickerTemplate()}
  </div>`;
}

function howTemplate() {
  return `<section class="how-section" id="how" aria-labelledby="how-heading">
    <div class="container">
      <div class="how-panel">
        <div class="how-head">
          <div>
            <span class="kicker kicker--light">Zero talent required</span>
            <h2 id="how-heading">Three steps.<br />One very loud room.</h2>
          </div>
          <p>No downloads, no sign-ups, no app-store situation. Just one phone, a handful of show-offs and a timer.</p>
        </div>
        <div class="how-grid">
          <article class="how-card">
            <div class="how-card-top"><span class="how-index">01</span><span class="how-icon">${icon('star', 20)}</span></div>
            <h3>Grab a deck</h3>
            <p>Pick a vibe for the crowd — or build your own from inside jokes and niche obsessions.</p>
          </article>
          <article class="how-card">
            <div class="how-card-top"><span class="how-index">02</span><span class="how-icon">${icon('users', 20)}</span></div>
            <h3>Split into teams</h3>
            <p>Two to four teams, one phone, a timer and a skip limit. The actor holds the phone, everyone else guesses.</p>
          </article>
          <article class="how-card">
            <div class="how-card-top"><span class="how-index">03</span><span class="how-icon">${icon('sparkles', 20)}</span></div>
            <h3>Act it out</h3>
            <p>No words, spelling or mouthing. Tap <strong>Got it!</strong> to score, skip when you're stuck, and let chaos reign.</p>
          </article>
        </div>
        <div class="how-cta">
          <div>
            <h3>Ready to make a scene?</h3>
            <p>Grab the group chat and settle this properly.</p>
          </div>
          <button type="button" class="btn btn-lg" data-action="scroll-decks">Pick your vibe ${icon('arrowRight', 20)}</button>
        </div>
      </div>
    </div>
  </section>`;
}

function homeTemplate() {
  const customCards = sortedCustomDecks().map(deckCardTemplate).join('');
  const builtInCards = ALL_DECKS.map(deckCardTemplate).join('');
  return `<div class="home-page">
    ${heroTemplate()}
    <main>
      <section class="section decks-section" id="decks" aria-labelledby="decks-heading">
        <div class="container">
          <div class="section-head">
            <div>
              <span class="kicker">Pick your vibe</span>
              <h2 id="decks-heading">What's the occasion?</h2>
            </div>
            <p>Eleven handcrafted decks for every kind of Zed crowd, one giant mix — plus a studio to build your own.</p>
          </div>
          <div class="deck-grid">
            ${customCards}
            ${builtInCards}
            ${createDeckCardTemplate()}
          </div>
        </div>
      </section>
      ${howTemplate()}
    </main>
    ${siteFooter()}
  </div>`;
}

function renderHome() {
  app.innerHTML = homeTemplate();
  state.ui.highlightDeckId = null;
  if (state.ui.scrollAfter === 'decks') {
    state.ui.scrollAfter = null;
    requestAnimationFrame(() => {
      const section = document.getElementById('decks');
      if (section) section.scrollIntoView({ behavior: REDUCED_MOTION.matches ? 'auto' : 'smooth', block: 'start' });
    });
  } else {
    window.scrollTo(0, 0);
  }
}

/* ==========================================================================
   Setup view
   ========================================================================== */

function samplePrompts(deck, count = 6) {
  const total = deck.words.length;
  const picks = Math.min(count, total);
  const step = Math.max(1, Math.floor(total / count));
  const offset = ((state.ui.peekOffset % total) + total) % total;
  const out = [];
  for (let i = 0; i < picks; i += 1) {
    out.push(deck.words[(offset + i * step) % total]);
  }
  return out;
}

function optionGroup(field, options, selected, ariaLabel) {
  return `<div class="option-row" role="group" aria-label="${esc(ariaLabel)}">
    ${options
      .map((option) => {
        const value = optionValue(option.value);
        const isSelected = value === optionValue(selected);
        return `<button type="button" class="option-btn${isSelected ? ' is-selected' : ''}" data-action="set-option" data-field="${field}" data-value="${esc(value)}" aria-pressed="${isSelected}">${esc(option.label)}</button>`;
      })
      .join('')}
  </div>`;
}

function setupSummaryText(settings) {
  return `${settings.teams.length} teams · ${settings.rounds} ${plural(settings.rounds, 'turn')} each · ${settings.timer} sec turns · ${skipSummary(settings.skips)}`;
}

function setupTemplate(deck) {
  const s = state.settings;
  const counts = countByLevel(deck.words);
  const samples = samplePrompts(deck);
  const pool = resolveWordPool(deck.words, s.difficulty);
  const levelWord = plural(pool.count, 'prompt');
  const diffHint =
    s.difficulty === 'mix'
      ? `All ${deck.words.length} prompts in the deck are in play.`
      : pool.usedFallback
        ? `No ${s.difficulty} prompts in this deck yet, so we'll use all ${deck.words.length} instead.`
        : `${pool.count} ${s.difficulty} ${levelWord} in play. Switch to Mix anytime.`;

  const timerOptions = TIMER_OPTIONS.map((value) => ({
    value,
    label: value === 120 ? '2 min' : `${value} sec`,
  }));
  const roundOptions = ROUND_OPTIONS.map((value) => ({
    value,
    label: `${value} ${plural(value, 'turn')}`,
  }));
  const skipOptions = SKIP_OPTIONS.map((value) => ({
    value,
    label: value === 'unlimited' ? 'Unlimited' : value === 0 ? 'None' : String(value),
  }));

  const teams = s.teams
    .map(
      (team, index) => `<div class="team-row" style="--team-color:${TEAM_COLORS[index].value}">
        <span class="team-swatch" aria-hidden="true"></span>
        <label class="sr-only" for="team-name-${index}">Team ${index + 1} name</label>
        <input class="team-input" id="team-name-${index}" data-team-index="${index}" type="text" maxlength="22" value="${esc(team.name)}" placeholder="Team ${index + 1}" autocomplete="off" spellcheck="false" />
        ${
          s.teams.length > 2
            ? `<button type="button" class="team-remove" data-action="remove-team" data-team-index="${index}" aria-label="Remove team ${index + 1}">${icon('x', 18)}</button>`
            : ''
        }
      </div>`,
    )
    .join('');

  const customActions = deck.custom
    ? `<div class="custom-actions">
        <button type="button" class="btn btn-outline" data-action="edit-current-deck">${icon('pencil', 16)} Edit deck</button>
        <button type="button" class="btn btn-danger" data-action="delete-current-deck">${icon('trash', 16)} Delete</button>
      </div>`
    : '';

  return `<div class="page setup-page">
    ${simpleHeader({ brandAction: 'go-home' })}
    <main class="container setup-wrap">
      <button type="button" class="back-link" data-action="go-home">${icon('arrowLeft', 18)} All decks</button>
      <div class="setup-heading">
        <div>
          <span class="kicker">Set the scene</span>
          <h1>Game setup</h1>
        </div>
        <p>Pick your crew, set the rules and pass the phone. You can tweak everything right up to showtime.</p>
      </div>

      <div class="setup-grid">
        <aside class="setup-preview" aria-label="Selected deck">
          <div class="setup-poster" style="--deck-color:${esc(deck.color)}">
            <div class="setup-poster-top">
              <span class="deck-tag">${esc(deck.tag)}</span>
              <span class="deck-count">${deck.words.length} prompts</span>
            </div>
            <div class="setup-poster-emoji" aria-hidden="true">${esc(deck.emoji)}</div>
            <div class="setup-poster-title">
              <h2>${esc(deck.name)}</h2>
              <p>${esc(deck.blurb)}</p>
            </div>
          </div>
          <div class="setup-preview-body">
            <div class="peek-head">
              <span>Peek inside</span>
              <button type="button" class="peek-reroll" data-action="reroll-peek">${icon('shuffle', 15)} Shuffle</button>
            </div>
            <div class="peek-chips">
              ${samples.map((word) => `<span class="peek-chip">${esc(word.text)}</span>`).join('')}
            </div>
            <div class="diff-bars" aria-label="Difficulty breakdown">
              ${[
                ['easy', counts.easy],
                ['medium', counts.medium],
                ['hard', counts.hard],
              ]
                .map(
                  ([level, count]) => `<div class="diff-row">
                    <span class="diff-name">${level}</span>
                    <span class="diff-track" aria-hidden="true"><span class="diff-fill diff-fill--${level}" style="width:${Math.round((count / deck.words.length) * 100)}%"></span></span>
                    <span class="diff-num">${count}</span>
                  </div>`,
                )
                .join('')}
            </div>
            ${customActions}
          </div>
        </aside>

        <form class="setup-form" id="setup-form" novalidate>
          <section class="form-card" aria-labelledby="teams-heading">
            <div class="form-card-head">
              <span class="step-chip" aria-hidden="true">01</span>
              <div>
                <h2 id="teams-heading">Who's playing?</h2>
                <p>Two to four teams. Names are editable; the banter is mandatory.</p>
              </div>
            </div>
            <div class="team-list">${teams}</div>
            ${
              s.teams.length < TEAM_COLORS.length
                ? `<button type="button" class="add-team-btn" data-action="add-team">${icon('plus', 18)} Add another team</button>`
                : ''
            }
            <p class="field-hint team-pair-hint">Just the two of you? Use two teams of one — one acts, the other guesses, then swap.</p>
          </section>

          <section class="form-card" aria-labelledby="rules-heading">
            <div class="form-card-head">
              <span class="step-chip" aria-hidden="true">02</span>
              <div>
                <h2 id="rules-heading">Set the rules</h2>
                <p>How long is a turn, how many turns, and how generous is the skip jar?</p>
              </div>
            </div>
            <div class="rules-grid">
              <div class="field">
                <div class="field-label">${icon('clock', 17)} Turn timer</div>
                ${optionGroup('timer', timerOptions, s.timer, 'Turn timer')}
                <p class="field-hint">Short and frantic, or long and dramatic?</p>
              </div>
              <div class="field">
                <div class="field-label">${icon('refresh', 17)} Turns per team</div>
                ${optionGroup('rounds', roundOptions, s.rounds, 'Turns per team')}
                <p class="field-hint">Every team acts once per turn. Highest total wins.</p>
              </div>
              <div class="field">
                <div class="field-label">${icon('sparkles', 17)} Difficulty</div>
                ${optionGroup('difficulty', DIFFICULTY_OPTIONS, s.difficulty, 'Difficulty')}
                <p class="field-hint">${esc(diffHint)}</p>
              </div>
              <div class="field">
                <div class="field-label">${icon('skip', 17)} Skips per turn</div>
                ${optionGroup('skips', skipOptions, s.skips, 'Skips per turn')}
                <p class="field-hint">Stuck? Burn a skip for a fresh prompt. Skipped words score nothing.</p>
              </div>
            </div>
          </section>
        </form>
      </div>

      <div class="start-bar">
        <div class="start-bar-info">
          <span class="start-bar-label">Ready when you are</span>
          <p class="start-bar-text">${esc(setupSummaryText(s))}</p>
        </div>
        <button type="submit" form="setup-form" class="btn btn-lg">Start the show ${icon('arrowRight', 20)}</button>
      </div>
    </main>
  </div>`;
}

function renderSetup(focusSelector = null) {
  const deck = getDeck(state.route.deckId);
  if (!deck) {
    navigate('/', { replace: true });
    return;
  }
  app.innerHTML = setupTemplate(deck);
  if (!focusSelector) window.scrollTo(0, 0);
  if (focusSelector) {
    const target = app.querySelector(focusSelector);
    if (target) target.focus({ preventScroll: true });
  }
}

/* ==========================================================================
   Deck Studio view
   ========================================================================== */

function initStudio(editId) {
  if (editId) {
    const deck = state.customDecks.find((item) => item.id === editId);
    if (!deck) return false;
    state.studio = {
      editId,
      name: deck.name,
      emoji: deck.emoji,
      color: deck.color,
      description: deck.blurb === CUSTOM_BLURB ? '' : deck.blurb,
      wordsText: deck.words
        .map((word) => (word.level === 2 ? word.text : `${word.text} | ${LEVEL_NAMES[word.level]}`))
        .join('\n'),
      returnTo: `/setup/${deck.id}`,
      createdAt: deck.createdAt || Date.now(),
    };
  } else {
    state.studio = {
      editId: null,
      name: '',
      emoji: '🎭',
      color: DECK_COLORS[2].value,
      description: '',
      wordsText: '',
      returnTo: '/',
      createdAt: null,
    };
  }
  state.studio.baseline = studioBaseline();
  return true;
}

function studioBaseline() {
  const { name, emoji, color, description, wordsText } = state.studio;
  return JSON.stringify({ name, emoji, color, description, wordsText });
}

function studioIsDirty() {
  return Boolean(state.studio) && studioBaseline() !== state.studio.baseline;
}

function getStudioParsed() {
  return parseDeckWords(state.studio?.wordsText ?? '');
}

function wordsFeedbackHTML(parsed) {
  if (!state.studio.wordsText.trim()) {
    return `Type or paste at least ${MIN_WORDS_PER_DECK} prompts. Add <strong>| easy</strong>, <strong>| medium</strong> or <strong>| hard</strong> to any line to set its level.`;
  }
  const counts = countByLevel(parsed.words);
  const parts = [
    `<strong>${parsed.words.length} ${plural(parsed.words.length, 'prompt')}</strong> ready`,
    `${counts.easy} easy`,
    `${counts.medium} medium`,
    `${counts.hard} hard`,
  ];
  if (parsed.duplicates > 0) {
    parts.push(`${parsed.duplicates} duplicate${parsed.duplicates === 1 ? '' : 's'} skipped`);
  }
  let html = parts.join(' · ');
  if (parsed.words.length < MIN_WORDS_PER_DECK) {
    const missing = MIN_WORDS_PER_DECK - parsed.words.length;
    html += `<br />Add ${missing} more ${plural(missing, 'prompt')} to save this deck.`;
  }
  if (parsed.errors.length > 0) {
    const shown = parsed.errors.slice(0, 4);
    html += `<ul>${shown.map((error) => `<li>${esc(error.message)}</li>`).join('')}</ul>`;
    if (parsed.errors.length > shown.length) {
      html += `<div>+ ${parsed.errors.length - shown.length} more to fix</div>`;
    }
  }
  return html;
}

function wordsFeedbackClass(parsed) {
  if (parsed.errors.length > 0) return 'is-error';
  if (parsed.words.length >= MIN_WORDS_PER_DECK) return 'is-ok';
  return '';
}

function studioPreviewHTML() {
  const st = state.studio;
  const parsed = parseDeckWords(st.wordsText);
  const counts = countByLevel(parsed.words);
  const name = st.name.trim() || 'Untitled deck';
  const blurb = st.description.trim() || 'Your description will show up here.';
  const previewWords = parsed.words.slice(0, 4);
  const more = parsed.words.length - previewWords.length;
  return `<div class="studio-preview-card">
    <div class="studio-preview-art" style="--preview-color:${esc(st.color)}">
      <div class="setup-poster-top">
        <span class="deck-tag">Your deck</span>
        <span class="deck-count">${parsed.words.length} prompts</span>
      </div>
      <div class="studio-preview-emoji" aria-hidden="true">${esc(st.emoji)}</div>
    </div>
    <div class="studio-preview-body">
      <h3>${esc(name)}</h3>
      <p class="studio-preview-blurb">${esc(blurb)}</p>
      <div class="preview-words">
        ${
          previewWords.length > 0
            ? previewWords.map((word) => `<span class="preview-word">${esc(word.text)}</span>`).join('') +
              (more > 0 ? `<span class="preview-word">+${more} more</span>` : '')
            : '<p class="preview-empty">Your prompts will appear here as you type.</p>'
        }
      </div>
      <p class="preview-count">${parsed.words.length} prompts · ${counts.easy} easy · ${counts.medium} medium · ${counts.hard} hard</p>
    </div>
  </div>`;
}

function studioTemplate() {
  const st = state.studio;
  const editing = Boolean(st.editId);
  const parsed = getStudioParsed();
  return `<div class="page studio-page">
    ${simpleHeader({ brandAction: 'studio-cancel' })}
    <main class="container studio-wrap">
      <button type="button" class="back-link" data-action="studio-cancel">${icon('arrowLeft', 18)} ${editing ? 'Back to setup' : 'All decks'}</button>
      <div class="studio-heading">
        <span class="kicker">Deck studio</span>
        <h1>${editing ? 'Edit your deck' : 'Build your own deck'}</h1>
        <p>Inside jokes, youth group classics, family legends — if your people will laugh at it, it belongs in a deck.</p>
      </div>

      <div class="studio-layout">
        <form class="studio-form" id="studio-form" novalidate>
          <section class="form-card" aria-labelledby="studio-look-heading">
            <div class="form-card-head">
              <span class="step-chip" aria-hidden="true">01</span>
              <div>
                <h2 id="studio-look-heading">Give it a personality</h2>
                <p>Name it, pick a look and tell people what kind of chaos to expect.</p>
              </div>
            </div>
            <div class="studio-fields">
              <div class="field field--full">
                <label class="field-label" for="deck-name">Deck name</label>
                <input class="text-input" id="deck-name" name="deck-name" type="text" maxlength="32" placeholder="e.g. Kitchen Party" autocomplete="off" value="${esc(st.name)}" aria-describedby="name-error" />
                <span class="name-error" id="name-error" hidden></span>
              </div>
              <div class="field field--full">
                <span class="field-label" id="emoji-label">Pick an emoji</span>
                <div class="emoji-grid" role="group" aria-labelledby="emoji-label">
                  ${DECK_EMOJIS.map(
                    (emoji) => `<button type="button" class="emoji-btn${st.emoji === emoji ? ' is-selected' : ''}" data-action="studio-emoji" data-emoji="${esc(emoji)}" aria-label="Use ${esc(emoji)} as the deck emoji" aria-pressed="${st.emoji === emoji}">${esc(emoji)}</button>`,
                  ).join('')}
                </div>
              </div>
              <div class="field field--full">
                <span class="field-label" id="color-label">Pick a colour</span>
                <div class="swatch-row" role="group" aria-labelledby="color-label">
                  ${DECK_COLORS.map(
                    (color) => `<button type="button" class="swatch-btn${st.color === color.value ? ' is-selected' : ''}" data-action="studio-color" data-color="${esc(color.value)}" style="--swatch:${esc(color.value)}" aria-label="${esc(color.name)}" aria-pressed="${st.color === color.value}">${icon('check', 16)}</button>`,
                  ).join('')}
                </div>
              </div>
              <div class="field field--full">
                <label class="field-label" for="deck-desc">Short description <span class="optional">optional</span></label>
                <input class="text-input" id="deck-desc" name="deck-desc" type="text" maxlength="90" placeholder="What's this deck for?" autocomplete="off" value="${esc(st.description)}" />
              </div>
            </div>
          </section>

          <section class="form-card" aria-labelledby="studio-words-heading">
            <div class="form-card-head">
              <span class="step-chip" aria-hidden="true">02</span>
              <div>
                <h2 id="studio-words-heading">Add your prompts</h2>
                <p>One prompt per line. Add <code>| easy</code>, <code>| medium</code> or <code>| hard</code> to set the difficulty — otherwise it's medium. ${MIN_WORDS_PER_DECK} minimum, ${MAX_WORDS_PER_DECK} maximum.</p>
              </div>
            </div>
            <label class="sr-only" for="deck-words">Prompts, one per line</label>
            <textarea class="words-input" id="deck-words" name="deck-words" rows="12" spellcheck="false" placeholder="Komboni inside joke that needs context&#10;Kitchen party dance | easy&#10;Lobola negotiation | hard">${esc(st.wordsText)}</textarea>
            <div class="words-feedback ${wordsFeedbackClass(parsed)}" id="words-feedback" aria-live="polite">${wordsFeedbackHTML(parsed)}</div>
          </section>

          <div class="studio-actions">
            <button type="submit" class="btn btn-primary btn-lg">${icon('check', 20)} ${editing ? 'Save changes' : 'Save deck'}</button>
            <button type="button" class="btn btn-outline btn-lg" data-action="studio-cancel">Cancel</button>
            ${
              editing
                ? `<button type="button" class="btn btn-danger btn-lg" data-action="studio-delete">${icon('trash', 18)} Delete deck</button>`
                : ''
            }
          </div>
        </form>

        <aside class="studio-side" aria-label="Live deck preview">
          <span class="studio-side-label">${icon('sparkles', 14)} Live preview</span>
          <div id="studio-preview">${studioPreviewHTML()}</div>
          <div class="studio-tip">
            ${icon('lightbulb', 20)}
            <div><strong>Make it actable.</strong> The best charades prompts are things you can show without saying a word — actions, characters, animals, films, Bible stories, Zed moments. Save the abstract stuff for the hard lines.</div>
          </div>
        </aside>
      </div>
    </main>
  </div>`;
}

function renderStudio() {
  app.innerHTML = studioTemplate();
  window.scrollTo(0, 0);
}

function updateStudioWordsUI() {
  const parsed = getStudioParsed();
  const feedback = document.getElementById('words-feedback');
  if (feedback) {
    feedback.className = `words-feedback ${wordsFeedbackClass(parsed)}`;
    feedback.innerHTML = wordsFeedbackHTML(parsed);
  }
  updateStudioPreview();
}

function updateStudioPreview() {
  const preview = document.getElementById('studio-preview');
  if (preview) preview.innerHTML = studioPreviewHTML();
}

/* ==========================================================================
   Game views
   ========================================================================== */

function gameHeader(brandAction = 'quit-game') {
  return `<header class="site-header site-header--game">
    ${brandMarkup(brandAction, true)}
    <div class="header-actions">
      <button type="button" class="nav-link nav-how" ${SAID}>${icon('info', 18)} How to play</button>
      ${soundButton()}
    </div>
  </header>`;
}

function scorePillsHTML(currentIndex = -1) {
  const game = state.game;
  return game.teams
    .map(
      (team, index) => `<span class="score-pill${index === currentIndex ? ' is-current' : ''}" style="--team:${team.color}">
        <span class="score-dot"></span>
        <span>${esc(team.name)}</span>
        <b>${team.score}</b>
      </span>`,
    )
    .join('');
}

function levelName(level) {
  return LEVEL_NAMES[level] || 'medium';
}

function levelLabel(level) {
  return { 1: 'Easy', 2: 'Medium', 3: 'Hard' }[level] || 'Medium';
}

function wordSizeClass(text) {
  const length = [...text].length;
  if (length <= 9) return 'word--xl';
  if (length <= 15) return 'word--lg';
  if (length <= 24) return 'word--md';
  if (length <= 38) return 'word--sm';
  return 'word--xs';
}

function skipAria(skipsLeft) {
  if (skipsLeft <= 0) return 'No skips left';
  if (!Number.isFinite(skipsLeft)) return 'Skip this word. Unlimited skips remaining';
  return `Skip this word. ${skipsLeft} ${plural(skipsLeft, 'skip')} remaining`;
}

function skipButtonHTML(skipsLeft) {
  return `${icon('skip', 18)} <span>Skip</span> <span class="skip-count">${skipCountText(skipsLeft)}</span>`;
}

function readyTemplate() {
  const g = state.game;
  const turn = g.turn;
  const team = g.teams[turn.teamIndex];
  return `<div class="ready-screen" style="--team:${team.color};--team-soft:${team.color}55">
    ${gameHeader('quit-game')}
    <main class="container ready-main">
      <div class="ready-copy">
        <div class="ready-kicker"><span class="ready-kicker-dot" aria-hidden="true"></span> Up next · Round ${turn.round} of ${g.rounds}</div>
        <h1><span class="team-marker">${esc(team.name)}</span></h1>
        <p class="ready-lede">Pick an actor. Everyone else, get ready to guess!</p>
        <ol class="ready-rules">
          <li><span class="rule-num" aria-hidden="true">1</span><span class="rule-text"><strong>Secret screen.</strong> The actor holds the phone facing away from the team.</span></li>
          <li><span class="rule-num" aria-hidden="true">2</span><span class="rule-text"><strong>No words allowed.</strong> No talking, spelling, mouthing or pointing at objects — act it out.</span></li>
          <li><span class="rule-num" aria-hidden="true">3</span><span class="rule-text"><strong>Score and skip.</strong> Tap <strong>Got it!</strong> for +1 point. Stuck? Use a skip.</span></li>
        </ol>
      </div>

      <aside class="ready-card" aria-label="Deck and turn details">
        <div class="ready-card-art" style="--deck-color:${esc(g.deckColor)}">
          <div class="ready-art-top">
            <span class="deck-tag">${esc(g.deckTag)}</span>
            <span class="deck-count">${g.wordCount} prompts</span>
          </div>
          <div class="ready-card-emoji" aria-hidden="true">${esc(g.deckEmoji)}</div>
        </div>
        <div class="ready-card-body">
          <span class="mini-label">Acting from</span>
          <h2>${esc(g.deckName)}</h2>
          <ul class="ready-meta">
            <li>${icon('clock', 15)} ${g.timerSec} sec turns</li>
            <li>${icon('skip', 15)} ${esc(skipSummary(g.skipLimit))}</li>
            <li>${icon('sparkles', 15)} ${esc(difficultySummary(g.difficulty))}</li>
          </ul>
          <button type="button" class="btn btn-primary btn-xl btn-block" data-action="ready-go">I'm the actor — start! ${icon('play', 19)}</button>
          <button type="button" class="btn btn-ghost btn-block" data-action="back-to-setup">${icon('arrowLeft', 18)} Back to setup</button>
        </div>
      </aside>
    </main>
    ${
      g.turnIndex > 0
        ? `<div class="ready-scores"><span class="ready-scores-label">Scoreboard</span>${scorePillsHTML(turn.teamIndex)}</div>`
        : ''
    }
  </div>`;
}

function countdownTemplate() {
  const g = state.game;
  const team = g.teams[g.turn.teamIndex];
  return `<div class="countdown-screen" style="--team:${team.color};--team-soft:${team.color}55">
    <div class="countdown-top">
      <span class="brand brand--small" aria-label="Charade Club">
        ${BRAND_SVG}
        <span>Charade Club<span class="brand-dot">.</span></span>
      </span>
      <span class="countdown-round">${esc(team.name)} · Round ${g.turn.round} of ${g.rounds}</span>
    </div>
    <main class="countdown-main">
      <span class="countdown-kicker">${esc(team.name)} — get ready!</span>
      <div class="countdown-number" aria-live="assertive">${g.countdown}</div>
      <p class="countdown-hint">Phone in the actor's hand. Eyes off the screen, team!</p>
    </main>
  </div>`;
}

function playTemplate() {
  const g = state.game;
  const turn = g.turn;
  const team = g.teams[turn.teamIndex];
  const word = g.currentWord;
  const level = levelName(word.level);
  const remainingMs = state.clock ? state.clock.remainingMs : g.timerSec * 1000;
  return `<div class="play-screen" style="--team:${team.color};--team-soft:${team.color}55">
    <div class="play-inner">
      <header class="play-head">
        <div class="play-team">
          <span class="play-team-dot" aria-hidden="true">${esc((team.name.trim().charAt(0) || 'T').toUpperCase())}</span>
          <span class="play-team-text">
            <strong>${esc(team.name)}</strong>
            <span>Round ${turn.round} of ${g.rounds}</span>
          </span>
        </div>
        <div class="play-head-actions">
          ${soundButton('icon-btn--on-color')}
          <button type="button" class="icon-btn icon-btn--on-color" data-action="toggle-pause" aria-label="Pause game" title="Pause (P)">${icon('pause', 20)}</button>
        </div>
      </header>

      <div class="timer-box" id="timer-box">
        <div class="timer-row">
          <span class="timer-label">Time left</span>
          <span class="score-chip" id="score-chip" aria-live="polite" aria-label="Points this turn">${icon('check', 15)} <b id="score-count">${turn.score}</b></span>
          <span class="timer-value" id="time-text">${formatTime(Math.ceil(remainingMs / 1000))}</span>
        </div>
        <div class="timer-track" id="time-track" role="progressbar" aria-label="Time remaining" aria-valuemin="0" aria-valuemax="${g.timerSec}" aria-valuenow="${Math.ceil(remainingMs / 1000)}">
          <div class="timer-fill" id="time-fill"></div>
        </div>
      </div>

      <main class="word-card" id="word-card">
        <div class="word-card-top">
          <span class="word-tag">${esc(g.deckEmoji)} ${esc(g.deckTag)}</span>
          <span class="level-pill level-pill--${level}" id="word-level">${levelLabel(word.level)}</span>
        </div>
        <div class="word-stage">
          <h1 class="word ${wordSizeClass(word.text)}" id="play-word">${esc(word.text)}</h1>
        </div>
        <div class="word-card-foot">${icon('sparkles', 15)} Act it out — no words!</div>
      </main>

      <p class="key-hints" aria-hidden="true"><kbd>Space</kbd> got it · <kbd>S</kbd> skip · <kbd>P</kbd> pause</p>

      <footer class="play-actions">
        <button type="button" class="btn btn-skip" id="skip-btn" data-action="skip" aria-label="${esc(skipAria(turn.skipsLeft))}"${turn.skipsLeft <= 0 ? ' disabled' : ''}>${skipButtonHTML(turn.skipsLeft)}</button>
        <button type="button" class="btn btn-got" data-action="correct">${icon('check', 22)} <span>Got it!</span> <span class="got-plus">+1</span></button>
      </footer>
    </div>

    <div class="pause-overlay" id="pause-overlay" hidden>
      <div class="pause-card" role="dialog" aria-modal="true" aria-labelledby="pause-title">
        <span class="pause-icon" aria-hidden="true">${icon('pause', 26)}</span>
        <h2 id="pause-title">Paused</h2>
        <p>Take a breather. The clock is frozen at <strong id="pause-time">${formatTime(Math.ceil(remainingMs / 1000))}</strong>.</p>
        <div class="pause-actions">
          <button type="button" class="btn btn-primary btn-lg" data-action="resume-game" id="resume-btn">${icon('play', 20)} Resume turn</button>
          <button type="button" class="btn btn-outline" data-action="end-turn-early">End turn early</button>
          <button type="button" class="btn btn-ghost" data-action="quit-game">Quit game</button>
        </div>
      </div>
    </div>
  </div>`;
}

function turnResultTemplate() {
  const g = state.game;
  const turn = g.turn;
  const team = g.teams[turn.teamIndex];
  const isLastTurn = g.turnIndex === g.schedule.length - 1;
  const nextSlot = g.schedule[g.turnIndex + 1] || null;
  const nextTeam = nextSlot ? g.teams[nextSlot.teamIndex] : null;
  const got = turn.gotWords;
  const skipped = turn.skippedWords;
  const manual = turn.reason === 'manual';

  return `<div class="result-screen" style="--team:${team.color};--team-soft:${team.color}55">
    ${gameHeader('quit-game')}
    <main class="container result-main">
      <span class="result-kicker">${icon('clock', 15)} ${manual ? 'Turn ended early' : "Time's up!"} · Round ${turn.round} of ${g.rounds}</span>
      <h1 class="result-team"><span class="team-marker">${esc(team.name)}</span></h1>

      <section class="result-score-card" aria-label="Turn summary">
        <div class="result-score-main">
          <span class="result-score-num">+${turn.score}</span>
          <span class="result-score-label">${plural(turn.score, 'point')} this turn</span>
        </div>
        <div class="result-lists">
          <div class="result-list">
            <h2 class="result-list-head">
              <span class="list-icon list-icon--yes" aria-hidden="true">${icon('check', 14)}</span>
              Nailed it <span class="count-badge">${got.length}</span>
            </h2>
            ${
              got.length > 0
                ? `<div class="word-chips">${got.map((word) => `<span class="word-chip word-chip--yes">${esc(word.text)}</span>`).join('')}</div>`
                : `<p class="empty-note">No points this time — the comeback starts now.</p>`
            }
          </div>
          ${
            skipped.length > 0
              ? `<div class="result-list">
                  <h2 class="result-list-head">
                    <span class="list-icon list-icon--skip" aria-hidden="true">${icon('skip', 12)}</span>
                    Skipped <span class="count-badge">${skipped.length}</span>
                  </h2>
                  <div class="word-chips">${skipped.map((word) => `<span class="word-chip word-chip--skip">${esc(word.text)}</span>`).join('')}</div>
                </div>`
              : ''
          }
        </div>
      </section>

      <div class="result-cta">
        ${
          isLastTurn
            ? `<button type="button" class="btn btn-primary btn-xl" data-action="show-results">See final scores ${icon('trophy', 20)}</button>
               <p class="result-next-note">That was the final turn. Let's see who takes the crown.</p>`
            : `<button type="button" class="btn btn-primary btn-xl" data-action="next-turn">Next up: ${esc(nextTeam.name)} ${icon('arrowRight', 20)}</button>
               <p class="result-next-note">Pass the phone to ${esc(nextTeam.name)} for round ${nextSlot.round} of ${g.rounds}.</p>`
        }
      </div>
      ${miniScoreboard()}
    </main>
  </div>`;
}

function resultsTemplate() {
  const g = state.game;
  const results = getResults(g.teams);
  const winners = results.winners;
  let title;
  let subtitle;
  let badgeColor = 'var(--yellow)';
  let badgeEmoji = '🏆';

  if (results.allZero) {
    title = 'Nobody scored. Iconic.';
    subtitle = 'Zero points, infinite memories. Run it back and redeem yourselves.';
    badgeColor = 'var(--cream)';
    badgeEmoji = '🤝';
  } else if (results.isTie) {
    title = "It's a tie!";
    subtitle = `${formatList(winners.map((team) => team.name))} share the crown. Rematch, anyone?`;
    badgeColor = winners[0].color;
  } else {
    const winner = winners[0];
    title = `${winner.name} wins!`;
    subtitle =
      winner.score === 1
        ? 'A single point, a lifetime of bragging rights.'
        : 'Champions of the living room. Bragging rights are now in effect.';
    badgeColor = winner.color;
  }

  const standings = results.standings
    .map((team) => {
      const isChampion = team.rank === 1 && !results.allZero;
      return `<li class="podium-row${isChampion ? ' is-winner' : ''}" style="--team:${team.color}">
        <span class="podium-rank">${isChampion ? icon('crown', 18) : `#${team.rank}`}</span>
        <span class="podium-team"><span class="podium-dot"></span><span class="podium-name">${esc(team.name)}</span></span>
        <span class="podium-score">${team.score}<small>${plural(team.score, 'pt', 'pts')}</small></span>
      </li>`;
    })
    .join('');

  return `<div class="results-screen">
    <div class="confetti-layer" id="confetti-layer" aria-hidden="true"></div>
    ${gameHeader('go-home')}
    <main class="container results-main">
      <div class="results-hero">
        <div class="winner-badge" style="--team:${badgeColor}" aria-hidden="true">${badgeEmoji}</div>
        <span class="kicker">That's a wrap</span>
        <h1>${esc(title)}</h1>
        <p>${esc(subtitle)}</p>
      </div>
      <ol class="podium" aria-label="Final standings">${standings}</ol>
      <p class="results-meta">${esc(g.deckName)} · ${g.timerSec}-second turns · ${g.rounds} ${plural(g.rounds, 'round')} per team</p>
      <div class="results-actions">
        <button type="button" class="btn btn-primary btn-lg" data-action="play-again">${icon('refresh', 20)} Run it back</button>
        <button type="button" class="btn btn-outline btn-lg" data-action="change-setup">${icon('sliders', 20)} Change setup</button>
        <button type="button" class="btn btn-ghost btn-lg" data-action="go-home">${icon('home', 18)} All decks</button>
      </div>
    </main>
  </div>`;
}

function launchConfetti() {
  if (REDUCED_MOTION.matches) return;
  const layer = document.getElementById('confetti-layer');
  if (!layer) return;
  const colors = ['#FF5B35', '#FFD447', '#8EC5FF', '#8FE3C0', '#FF9BB0', '#C7B8FF', '#FFFDF7', '#171512'];
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < 84; i += 1) {
    const piece = document.createElement('i');
    piece.className = 'confetti';
    const width = 7 + Math.random() * 8;
    const height = Math.random() < 0.35 ? width : 12 + Math.random() * 11;
    const radius = Math.random() < 0.3 ? '50%' : '2px';
    piece.style.cssText = [
      `--x:${(Math.random() * 100).toFixed(1)}vw`,
      `--w:${width.toFixed(1)}px`,
      `--h:${height.toFixed(1)}px`,
      `--color:${colors[Math.floor(Math.random() * colors.length)]}`,
      `--delay:${(Math.random() * 0.55).toFixed(2)}s`,
      `--dur:${(2.5 + Math.random() * 1.5).toFixed(2)}s`,
      `--rot:${Math.round(360 + Math.random() * 720)}deg`,
      `--drift:${Math.round((Math.random() - 0.5) * 260)}px`,
      `--radius:${radius}`,
    ].join(';');
    fragment.appendChild(piece);
  }
  layer.appendChild(fragment);
}

function renderGame() {
  const g = state.game;
  if (!g || state.route.name !== 'play') return;
  if (g.phase === 'ready') {
    app.innerHTML = readyTemplate();
    window.scrollTo(0, 0);
  } else if (g.phase === 'countdown') {
    app.innerHTML = countdownTemplate();
  } else if (g.phase === 'playing') {
    app.innerHTML = playTemplate();
    beginClock();
  } else if (g.phase === 'turnResult') {
    app.innerHTML = turnResultTemplate();
    window.scrollTo(0, 0);
  } else if (g.phase === 'results') {
    app.innerHTML = resultsTemplate();
    window.scrollTo(0, 0);
    if (!g.celebrated) {
      g.celebrated = true;
      sound.win();
      launchConfetti();
    }
  }
}

/* ==========================================================================
   Game runtime: clock, wake lock, turn flow
   ========================================================================== */

function setInert(element, on) {
  if (!element) return;
  element.inert = Boolean(on);
  if (on) element.setAttribute('inert', '');
  else element.removeAttribute('inert');
}

function clearCountdown() {
  if (state.runtime.countdownTimer) {
    clearTimeout(state.runtime.countdownTimer);
    state.runtime.countdownTimer = null;
  }
}

function cancelRaf() {
  if (state.runtime.rafId !== null) {
    cancelAnimationFrame(state.runtime.rafId);
    state.runtime.rafId = null;
  }
}

function releaseWakeLock() {
  const lock = state.runtime.wakeLock;
  state.runtime.wakeLock = null;
  if (!lock) return;
  try {
    const released = lock.release();
    if (released && typeof released.catch === 'function') released.catch(() => {});
  } catch (error) {
    // Already released by the browser (for example after hiding the tab).
  }
}

async function requestWakeLock() {
  if (!('wakeLock' in navigator)) return;
  if (document.visibilityState !== 'visible' || state.runtime.wakeLock) return;
  try {
    const lock = await navigator.wakeLock.request('screen');
    const game = state.game;
    if (!game || game.phase !== 'playing' || !state.clock || state.clock.paused) {
      lock.release().catch(() => {});
      return;
    }
    state.runtime.wakeLock = lock;
    lock.addEventListener('release', () => {
      if (state.runtime.wakeLock === lock) state.runtime.wakeLock = null;
    });
  } catch (error) {
    // Wake Lock is a nice-to-have: unsupported, denied or battery-saver mode.
  }
}

function clearTransientTimers() {
  for (const timer of state.runtime.plusTimers) clearTimeout(timer);
  state.runtime.plusTimers.clear();
}

function cleanupRuntime() {
  clearCountdown();
  cancelRaf();
  clearTransientTimers();
  if (state.clock) {
    state.clock.paused = true;
    state.clock = null;
  }
  releaseWakeLock();
  const inner = app ? app.querySelector('.play-inner') : null;
  setInert(inner, false);
}

function paintClock() {
  const clock = state.clock;
  if (!clock) return;
  const secondsLeft = Math.ceil(clock.remainingMs / 1000);
  const timeText = document.getElementById('time-text');
  const fill = document.getElementById('time-fill');
  const track = document.getElementById('time-track');
  const box = document.getElementById('timer-box');

  if (timeText) timeText.textContent = formatTime(secondsLeft);
  const ratio = clock.totalMs > 0 ? clock.remainingMs / clock.totalMs : 0;
  if (fill) fill.style.width = `${Math.max(0, Math.min(100, ratio * 100)).toFixed(2)}%`;
  if (track) track.setAttribute('aria-valuenow', String(secondsLeft));

  const isLow = clock.remainingMs <= 10000;
  if (box) box.classList.toggle('is-low', isLow);
  if (isLow && secondsLeft > 0 && secondsLeft !== clock.lowSec) {
    clock.lowSec = secondsLeft;
    sound.urgent();
  }
}

function clockFrame(now) {
  const game = state.game;
  const clock = state.clock;
  if (!game || !clock || game.phase !== 'playing' || clock.paused || clock.finished) {
    state.runtime.rafId = null;
    return;
  }

  const remainingMs = Math.min(clock.totalMs, Math.max(0, clock.deadline - now));
  clock.remainingMs = remainingMs;
  paintClock();

  if (remainingMs <= 0) {
    clock.finished = true;
    state.runtime.rafId = null;
    endTurn('time');
    return;
  }
  state.runtime.rafId = requestAnimationFrame(clockFrame);
}

function beginClock() {
  const game = state.game;
  if (!game || game.phase !== 'playing') return;
  clearCountdown();
  cancelRaf();
  const totalMs = game.timerSec * 1000;
  state.clock = {
    totalMs,
    remainingMs: totalMs,
    deadline: performance.now() + totalMs,
    paused: false,
    finished: false,
    lowSec: null,
  };
  paintClock();
  requestWakeLock();
  state.runtime.rafId = requestAnimationFrame(clockFrame);
}

function pauseGame() {
  const game = state.game;
  const clock = state.clock;
  if (!game || game.phase !== 'playing' || !clock || clock.paused) return;

  clock.remainingMs = Math.min(clock.totalMs, Math.max(0, clock.deadline - performance.now()));
  clock.paused = true;
  cancelRaf();
  releaseWakeLock();

  const overlay = document.getElementById('pause-overlay');
  const inner = app.querySelector('.play-inner');
  const pauseTime = document.getElementById('pause-time');
  if (pauseTime) pauseTime.textContent = formatTime(Math.ceil(clock.remainingMs / 1000));
  setInert(inner, true);
  if (overlay) overlay.hidden = false;
  sound.pause();

  const resumeBtn = document.getElementById('resume-btn');
  if (resumeBtn) resumeBtn.focus({ preventScroll: true });
}

function resumeGame() {
  const game = state.game;
  const clock = state.clock;
  if (!game || game.phase !== 'playing' || !clock || !clock.paused) return;

  if (clock.remainingMs <= 0) {
    endTurn('time');
    return;
  }
  clock.paused = false;
  clock.finished = false;
  clock.deadline = performance.now() + clock.remainingMs;

  const overlay = document.getElementById('pause-overlay');
  const inner = app.querySelector('.play-inner');
  if (overlay) overlay.hidden = true;
  setInert(inner, false);
  paintClock();
  requestWakeLock();
  state.runtime.rafId = requestAnimationFrame(clockFrame);

  const gotBtn = app.querySelector('.btn-got');
  if (gotBtn) gotBtn.focus({ preventScroll: true });
}

function handleVisibilityChange() {
  if (document.hidden) pauseGame();
}

function makeTurn(game, slot) {
  return {
    teamIndex: slot.teamIndex,
    round: slot.round,
    gotWords: [],
    skippedWords: [],
    score: 0,
    skipsLeft: skipLimitToNumber(game.skipLimit),
    reason: null,
  };
}

function createGame(deck) {
  const settings = state.settings;
  const pool = resolveWordPool(deck.words, settings.difficulty);
  const poolWords = pool.words.length > 0 ? pool.words : deck.words;
  const teams = settings.teams.map((team, index) => ({
    name: team.name.trim().slice(0, 22) || `Team ${index + 1}`,
    color: TEAM_COLORS[index % TEAM_COLORS.length].value,
    score: 0,
  }));
  const schedule = buildSchedule(teams.length, settings.rounds);
  const game = {
    deckId: deck.id,
    deckName: deck.name,
    deckEmoji: deck.emoji,
    deckTag: deck.tag,
    deckColor: deck.color,
    wordCount: poolWords.length,
    poolWords: poolWords.map((word) => ({ ...word })),
    teams,
    schedule,
    turnIndex: 0,
    rounds: settings.rounds,
    timerSec: settings.timer,
    skipLimit: settings.skips,
    difficulty: settings.difficulty,
    phase: 'ready',
    bag: new WordBag(poolWords),
    currentWord: null,
    countdown: null,
    turn: null,
    celebrated: false,
  };
  game.turn = makeTurn(game, schedule[0]);
  return game;
}

function beginCountdown() {
  const game = state.game;
  if (!game || game.phase !== 'ready') return;
  clearCountdown();
  cancelRaf();
  game.phase = 'countdown';
  game.countdown = 3;
  game.turn.reason = null;
  renderGame();
  sound.tick();

  const step = () => {
    if (state.game !== game || game.phase !== 'countdown') return;
    if (game.countdown > 1) {
      game.countdown -= 1;
      const number = app.querySelector('.countdown-number');
      if (number) {
        number.textContent = String(game.countdown);
        number.style.animation = 'none';
        void number.offsetWidth;
        number.style.animation = '';
      }
      sound.tick();
      state.runtime.countdownTimer = setTimeout(step, 720);
      return;
    }
    state.runtime.countdownTimer = null;
    game.countdown = 0;
    game.phase = 'playing';
    game.currentWord = game.bag.draw();
    state.clock = null;
    renderGame();
  };
  state.runtime.countdownTimer = setTimeout(step, 720);
}

function pulseClass(element, className, duration) {
  if (!element) return;
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
  const timer = setTimeout(() => {
    state.runtime.plusTimers.delete(timer);
    element.classList.remove(className);
  }, duration);
  state.runtime.plusTimers.add(timer);
}

function paintWord(word, animationClass = '') {
  if (!word) return;
  const wordEl = document.getElementById('play-word');
  const levelEl = document.getElementById('word-level');
  if (wordEl) {
    wordEl.textContent = word.text;
    wordEl.className = `word ${wordSizeClass(word.text)}`;
  }
  if (levelEl) {
    levelEl.className = `level-pill level-pill--${levelName(word.level)}`;
    levelEl.textContent = levelLabel(word.level);
  }
  if (animationClass) pulseClass(document.getElementById('word-card'), animationClass, 300);
}

function isGameLive() {
  const game = state.game;
  return Boolean(game && game.phase === 'playing' && state.clock && !state.clock.paused);
}

function handleCorrect() {
  if (!isGameLive()) return;
  const game = state.game;
  const turn = game.turn;
  const team = game.teams[turn.teamIndex];
  const word = game.currentWord;
  if (!word) return;

  turn.gotWords.push({ text: word.text, level: word.level });
  turn.score += 1;
  team.score += 1;

  const nextWord = game.bag.draw();
  game.currentWord = nextWord;

  const scoreCount = document.getElementById('score-count');
  if (scoreCount) scoreCount.textContent = String(turn.score);
  pulseClass(document.getElementById('score-chip'), 'is-bumped', 300);

  const card = document.getElementById('word-card');
  if (card) {
    const plus = document.createElement('span');
    plus.className = 'plus-one';
    plus.setAttribute('aria-hidden', 'true');
    plus.textContent = '+1';
    card.appendChild(plus);
    const timer = setTimeout(() => {
      state.runtime.plusTimers.delete(timer);
      plus.remove();
    }, 620);
    state.runtime.plusTimers.add(timer);
  }

  paintWord(nextWord, 'is-correct');
  sound.correct();
  try {
    navigator.vibrate?.(10);
  } catch (error) {
    // Haptics are optional.
  }
}

function handleSkip() {
  if (!isGameLive()) return;
  const game = state.game;
  const turn = game.turn;
  if (!(turn.skipsLeft > 0)) return;
  const word = game.currentWord;
  if (!word) return;

  turn.skippedWords.push({ text: word.text, level: word.level });
  if (Number.isFinite(turn.skipsLeft)) turn.skipsLeft -= 1;
  const nextWord = game.bag.draw();
  game.currentWord = nextWord;

  paintWord(nextWord, 'is-skip');
  const skipBtn = document.getElementById('skip-btn');
  if (skipBtn) {
    skipBtn.innerHTML = skipButtonHTML(turn.skipsLeft);
    skipBtn.setAttribute('aria-label', skipAria(turn.skipsLeft));
    skipBtn.disabled = !(turn.skipsLeft > 0);
  }
  sound.skip();
  try {
    navigator.vibrate?.(8);
  } catch (error) {
    // Haptics are optional.
  }
}

function endTurn(reason) {
  const game = state.game;
  if (!game || game.phase !== 'playing') return;

  clearCountdown();
  cancelRaf();
  clearTransientTimers();
  if (state.clock) {
    state.clock.paused = true;
    state.clock = null;
  }
  releaseWakeLock();

  const inner = app.querySelector('.play-inner');
  setInert(inner, false);
  const overlay = document.getElementById('pause-overlay');
  if (overlay) overlay.hidden = true;

  game.turn.reason = reason;
  game.phase = 'turnResult';
  game.countdown = null;
  game.currentWord = null;
  sound.timeUp();
  renderGame();

  const primary = app.querySelector('.result-cta .btn-primary');
  if (primary) primary.focus({ preventScroll: true });
}

async function handleEndTurnEarly() {
  const game = state.game;
  if (!game || game.phase !== 'playing') return;
  const wasPaused = Boolean(state.clock && state.clock.paused);
  const ok = await confirmDialog({
    title: 'End this turn early?',
    body: 'The clock stops now and your team keeps the points already scored.',
    confirmLabel: 'End turn',
    cancelLabel: 'Keep playing',
  });
  if (!ok) {
    if (wasPaused && state.game === game && state.clock && state.clock.paused) {
      const resumeBtn = document.getElementById('resume-btn');
      if (resumeBtn) resumeBtn.focus({ preventScroll: true });
    }
    return;
  }
  if (state.game !== game) return;
  endTurn('manual');
}

function handleTogglePause() {
  const clock = state.clock;
  if (!clock) return;
  if (clock.paused) resumeGame();
  else pauseGame();
}

function handleNextTurn() {
  const game = state.game;
  if (!game || game.phase !== 'turnResult') return;
  const nextIndex = game.turnIndex + 1;
  if (nextIndex >= game.schedule.length) {
    showResults();
    return;
  }
  cleanupRuntime();
  game.turnIndex = nextIndex;
  game.turn = makeTurn(game, game.schedule[nextIndex]);
  game.phase = 'ready';
  game.countdown = null;
  game.currentWord = null;
  renderGame();
  const readyBtn = app.querySelector('[data-action="ready-go"]');
  if (readyBtn) readyBtn.focus({ preventScroll: true });
}

function showResults() {
  const game = state.game;
  if (!game) return;
  cleanupRuntime();
  game.phase = 'results';
  game.countdown = null;
  game.currentWord = null;
  renderGame();
  const primary = app.querySelector('.results-actions .btn-primary');
  if (primary) primary.focus({ preventScroll: true });
}

function restartGame() {
  const game = state.game;
  if (!game) return;
  cleanupRuntime();
  const poolWords = game.poolWords.length > 0 ? game.poolWords : getDeck(game.deckId)?.words ?? [];
  const teams = game.teams.map((team) => ({ name: team.name, color: team.color, score: 0 }));
  const schedule = buildSchedule(teams.length, game.rounds);
  const next = {
    ...game,
    teams,
    schedule,
    turnIndex: 0,
    turn: null,
    phase: 'ready',
    bag: new WordBag(poolWords),
    currentWord: null,
    countdown: null,
    celebrated: false,
  };
  next.turn = makeTurn(next, schedule[0]);
  state.game = next;
  renderGame();
  const readyBtn = app.querySelector('[data-action="ready-go"]');
  if (readyBtn) readyBtn.focus({ preventScroll: true });
}

async function leaveGameToSetup({ confirmLeave = false } = {}) {
  const game = state.game;
  if (!game) {
    navigate('/');
    return;
  }
  if (confirmLeave) {
    const ok = await confirmDialog({
      title: 'Leave this game?',
      body: 'Scores so far will be lost. Your teams and rules stay saved for next time.',
      confirmLabel: 'Leave game',
      cancelLabel: 'Keep playing',
      danger: true,
    });
    if (!ok) return;
  }
  if (state.game !== game) return;
  cleanupRuntime();
  state.game = null;
  const deckId = game.deckId;
  if (getDeck(deckId)) navigate(`/setup/${encodeURIComponent(deckId)}`);
  else navigate('/');
}

async function handleQuitGame() {
  const game = state.game;
  if (!game) {
    navigate('/');
    return;
  }
  const paused = Boolean(state.clock && state.clock.paused);
  const ok = await confirmDialog({
    title: 'Quit this game?',
    body: 'Scores and progress will be lost. Your teams and rules stay saved for next time.',
    confirmLabel: 'Quit game',
    cancelLabel: 'Keep playing',
    danger: true,
  });
  if (!ok) {
    if (paused && state.game === game && state.clock && state.clock.paused) {
      const resumeBtn = document.getElementById('resume-btn');
      if (resumeBtn) resumeBtn.focus({ preventScroll: true });
    }
    return;
  }
  if (state.game !== game) return;
  cleanupRuntime();
  state.game = null;
  navigate('/');
}

/* ==========================================================================
   Game setup: teams, rules and starting a game
   ========================================================================== */

function syncSetupTeamInputs() {
  const inputs = [...app.querySelectorAll('#setup-form .team-input')];
  if (inputs.length < 2) return;
  state.settings.teams = inputs.slice(0, TEAM_COLORS.length).map((input) => ({
    name: input.value.trim().slice(0, 22),
  }));
}

function parseOptionValue(field, raw) {
  if (field === 'difficulty') {
    return DIFFICULTY_OPTIONS.some((option) => option.value === raw) ? raw : null;
  }
  if (field === 'skips' && raw === 'unlimited') return 'unlimited';
  if (raw === '' || raw === null || raw === undefined) return null;
  const value = Number(raw);
  if (!Number.isInteger(value)) return null;
  if (field === 'timer' && TIMER_OPTIONS.includes(value)) return value;
  if (field === 'rounds' && ROUND_OPTIONS.includes(value)) return value;
  if (field === 'skips' && SKIP_OPTIONS.includes(value)) return value;
  return null;
}

function handleOpenDeck(deckId) {
  const deck = getDeck(deckId);
  if (!deck) return;
  state.settings.lastDeckId = deck.id;
  saveSettings();
  state.ui.peekOffset = 0;
  sound.unlock();
  navigate(`/setup/${encodeURIComponent(deck.id)}`);
}

function handleRerollPeek() {
  if (state.route.name !== 'setup') return;
  syncSetupTeamInputs();
  saveSettings();
  state.ui.peekOffset += 1;
  renderSetup('[data-action="reroll-peek"]');
}

function handleSetOption(field, rawValue) {
  if (state.route.name !== 'setup') return;
  if (!['timer', 'rounds', 'difficulty', 'skips'].includes(field)) return;
  const value = parseOptionValue(field, rawValue);
  if (value === null) return;
  syncSetupTeamInputs();
  state.settings[field] = value;
  saveSettings();
  renderSetup(`.option-btn[data-field="${field}"][data-value="${value}"]`);
}

function handleAddTeam() {
  if (state.route.name !== 'setup') return;
  syncSetupTeamInputs();
  const teams = state.settings.teams;
  if (teams.length >= TEAM_COLORS.length) return;
  teams.push({ name: '' });
  saveSettings();
  const index = teams.length - 1;
  renderSetup(`#team-name-${index}`);
  const input = document.getElementById(`team-name-${index}`);
  if (input) input.scrollIntoView({ block: 'nearest', behavior: REDUCED_MOTION.matches ? 'auto' : 'smooth' });
}

function handleRemoveTeam(index) {
  if (state.route.name !== 'setup') return;
  syncSetupTeamInputs();
  const teams = state.settings.teams;
  if (teams.length <= 2 || !Number.isInteger(index) || index < 0 || index >= teams.length) return;
  teams.splice(index, 1);
  saveSettings();
  renderSetup(`#team-name-${Math.min(index, teams.length - 1)}`);
}

function submitSetup() {
  const deck = getDeck(state.route.deckId);
  if (!deck) {
    navigate('/', { replace: true });
    return;
  }
  syncSetupTeamInputs();
  const settings = state.settings;
  settings.teams = settings.teams.map((team, index) => ({
    name: team.name.trim().slice(0, 22) || `Team ${index + 1}`,
  }));
  settings.lastDeckId = deck.id;
  saveSettings();

  cleanupRuntime();
  state.game = createGame(deck);
  state.ui.peekOffset = 0;
  sound.unlock();
  navigate('/play');
}

/* ==========================================================================
   Deck Studio: editing, saving and leaving
   ========================================================================== */

function clearStudioNameError() {
  const error = document.getElementById('name-error');
  const input = document.getElementById('deck-name');
  if (error) {
    error.textContent = '';
    error.hidden = true;
  }
  if (input) {
    input.classList.remove('is-invalid');
    input.removeAttribute('aria-invalid');
  }
}

function selectStudioEmoji(emoji) {
  const studio = state.studio;
  if (!studio || !DECK_EMOJIS.includes(emoji)) return;
  studio.emoji = emoji;
  app.querySelectorAll('[data-action="studio-emoji"]').forEach((button) => {
    const active = button.dataset.emoji === emoji;
    button.classList.toggle('is-selected', active);
    button.setAttribute('aria-pressed', String(active));
  });
  updateStudioPreview();
}

function selectStudioColor(color) {
  const studio = state.studio;
  if (!studio || !DECK_COLORS.some((option) => option.value === color)) return;
  studio.color = color;
  app.querySelectorAll('[data-action="studio-color"]').forEach((button) => {
    const active = button.dataset.color === color;
    button.classList.toggle('is-selected', active);
    button.setAttribute('aria-pressed', String(active));
  });
  updateStudioPreview();
}

function revealStudioWordsError() {
  const wordsInput = document.getElementById('deck-words');
  if (wordsInput) {
    wordsInput.classList.add('is-invalid');
    wordsInput.setAttribute('aria-invalid', 'true');
    wordsInput.focus({ preventScroll: true });
  }
  const feedback = document.getElementById('words-feedback');
  if (feedback) {
    feedback.scrollIntoView({ block: 'center', behavior: REDUCED_MOTION.matches ? 'auto' : 'smooth' });
  }
}

function submitStudio() {
  const studio = state.studio;
  if (!studio) return;

  const nameInput = document.getElementById('deck-name');
  const descInput = document.getElementById('deck-desc');
  const wordsInput = document.getElementById('deck-words');
  if (nameInput) studio.name = nameInput.value;
  if (descInput) studio.description = descInput.value;
  if (wordsInput) studio.wordsText = wordsInput.value;

  const name = studio.name.trim().slice(0, 32);
  if (!name) {
    const error = document.getElementById('name-error');
    if (error) {
      error.textContent = 'Give your deck a name first.';
      error.hidden = false;
    }
    if (nameInput) {
      nameInput.classList.add('is-invalid');
      nameInput.setAttribute('aria-invalid', 'true');
      nameInput.focus();
    }
    return;
  }

  const parsed = parseDeckWords(studio.wordsText);
  if (parsed.errors.length > 0) {
    updateStudioWordsUI();
    revealStudioWordsError();
    showToast('Fix the prompt lines marked in red, then save again.');
    return;
  }
  if (parsed.words.length < MIN_WORDS_PER_DECK) {
    updateStudioWordsUI();
    revealStudioWordsError();
    showToast(`Add at least ${MIN_WORDS_PER_DECK} prompts to save this deck.`);
    return;
  }

  const editing = studio.editId ? state.customDecks.find((deck) => deck.id === studio.editId) : null;
  const now = Date.now();
  const id = editing ? editing.id : `custom-${now.toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const deck = {
    id,
    name,
    emoji: studio.emoji,
    tag: 'Your deck',
    color: studio.color,
    blurb: studio.description.trim().slice(0, 90) || CUSTOM_BLURB,
    custom: true,
    words: parsed.words,
    createdAt: editing ? editing.createdAt || now : now,
    updatedAt: now,
  };

  state.customDecks = editing
    ? state.customDecks.map((item) => (item.id === id ? deck : item))
    : [...state.customDecks, deck];
  const persisted = saveCustomDecks();
  state.settings.lastDeckId = id;
  saveSettings();
  state.studio = null;

  if (editing) {
    navigate(`/setup/${encodeURIComponent(id)}`, { replace: true });
    showToast(persisted ? `Saved "${name}".` : `"${name}" updated for this session only — storage is blocked.`);
  } else {
    state.ui.highlightDeckId = id;
    state.ui.scrollAfter = 'decks';
    navigate('/', { replace: true });
    showToast(persisted ? `"${name}" is in your decks. Tap it to play.` : `"${name}" added for this session only — storage is blocked.`);
  }
}

function deleteCustomDeck(id) {
  state.customDecks = state.customDecks.filter((deck) => deck.id !== id);
  const persisted = saveCustomDecks();
  if (state.settings.lastDeckId === id) {
    state.settings.lastDeckId = 'couples';
    saveSettings();
  }
  if (state.studio && state.studio.editId === id) state.studio = null;
  state.ui.scrollAfter = 'decks';
  showToast(persisted ? 'Deck deleted.' : 'Deck removed for this session only — storage is blocked.');
}

async function handleDeleteCurrentDeck() {
  const deck = getDeck(state.route.deckId);
  if (!deck || !deck.custom) return;
  const ok = await confirmDialog({
    title: `Delete "${deck.name}"?`,
    body: 'This removes the deck and its prompts from this device. It cannot be undone.',
    confirmLabel: 'Delete deck',
    cancelLabel: 'Keep deck',
    danger: true,
  });
  if (!ok) return;
  deleteCustomDeck(deck.id);
  navigate('/', { replace: true });
}

async function handleStudioCancel() {
  const studio = state.studio;
  if (!studio) {
    navigate('/');
    return;
  }
  if (studioIsDirty()) {
    const ok = await confirmDialog({
      title: 'Discard changes?',
      body: "Your edits to this deck haven't been saved.",
      confirmLabel: 'Discard',
      cancelLabel: 'Keep editing',
      danger: true,
    });
    if (!ok) return;
  }
  if (state.studio !== studio) return;
  const target = studio.returnTo || '/';
  const editId = studio.editId;
  state.studio = null;
  navigate(editId && getDeck(editId) ? target : '/');
}

async function handleStudioDelete() {
  const studio = state.studio;
  if (!studio || !studio.editId) return;
  const deck = state.customDecks.find((item) => item.id === studio.editId);
  if (!deck) return;
  const ok = await confirmDialog({
    title: `Delete "${deck.name}"?`,
    body: 'This removes the deck and its prompts from this device. It cannot be undone.',
    confirmLabel: 'Delete deck',
    cancelLabel: 'Keep deck',
    danger: true,
  });
  if (!ok || state.studio !== studio) return;
  state.studio = null;
  deleteCustomDeck(deck.id);
  navigate('/', { replace: true });
}

/* ==========================================================================
   Shared actions
   ========================================================================== */

function openHowTo() {
  const dialog = document.getElementById('how-dialog');
  if (!dialog || dialog.open) return;
  dialog.showModal();
  dialog.scrollTop = 0;
}

function closeDialogFrom(element) {
  const dialog = element.closest('dialog');
  if (dialog && dialog.open) dialog.close();
}

function toggleSound() {
  state.settings.sound = !state.settings.sound;
  saveSettings();
  syncSoundButtons();
  if (state.settings.sound) {
    sound.unlock();
    sound.tick();
  }
  showToast(state.settings.sound ? 'Sound on.' : 'Sound off.', 1700);
}

function scrollToDecks() {
  const section = document.getElementById('decks');
  if (state.route.name === 'home' && section) {
    state.ui.scrollAfter = null;
    section.scrollIntoView({ behavior: REDUCED_MOTION.matches ? 'auto' : 'smooth', block: 'start' });
    return;
  }
  state.ui.scrollAfter = 'decks';
  navigate('/');
}

function goHome() {
  if (state.route.name === 'home') {
    window.scrollTo({ top: 0, behavior: REDUCED_MOTION.matches ? 'auto' : 'smooth' });
    return;
  }
  if (state.route.name === 'play' && state.game && state.game.phase !== 'results') {
    handleQuitGame();
    return;
  }
  navigate('/');
}

function handleBackToSetup() {
  const game = state.game;
  const played = Boolean(game && (game.turnIndex > 0 || game.teams.some((team) => team.score > 0)));
  return leaveGameToSetup({ confirmLeave: played });
}

async function runAction(action, element) {
  switch (action) {
    case 'go-home':
      goHome();
      break;
    case 'open-how':
      openHowTo();
      break;
    case 'close-dialog':
      closeDialogFrom(element);
      break;
    case 'toggle-sound':
      toggleSound();
      break;
    case 'scroll-decks':
      scrollToDecks();
      break;
    case 'open-deck':
      handleOpenDeck(element.dataset.deckId);
      break;
    case 'edit-deck': {
      const deckId = element.dataset.deckId;
      if (deckId && getDeck(deckId)) navigate(`/studio/${encodeURIComponent(deckId)}`);
      break;
    }
    case 'new-deck':
      navigate('/studio');
      break;
    case 'reroll-peek':
      handleRerollPeek();
      break;
    case 'set-option':
      handleSetOption(element.dataset.field, element.dataset.value);
      break;
    case 'add-team':
      handleAddTeam();
      break;
    case 'remove-team':
      handleRemoveTeam(Number(element.dataset.teamIndex));
      break;
    case 'edit-current-deck': {
      const deck = getDeck(state.route.deckId);
      if (deck && deck.custom) navigate(`/studio/${encodeURIComponent(deck.id)}`);
      break;
    }
    case 'delete-current-deck':
      await handleDeleteCurrentDeck();
      break;
    case 'studio-cancel':
      await handleStudioCancel();
      break;
    case 'studio-emoji':
      selectStudioEmoji(element.dataset.emoji || '');
      break;
    case 'studio-color':
      selectStudioColor(element.dataset.color || '');
      break;
    case 'studio-delete':
      await handleStudioDelete();
      break;
    case 'ready-go':
      beginCountdown();
      break;
    case 'back-to-setup':
      await handleBackToSetup();
      break;
    case 'toggle-pause':
      handleTogglePause();
      break;
    case 'skip':
      handleSkip();
      break;
    case 'correct':
      handleCorrect();
      break;
    case 'resume-game':
      resumeGame();
      break;
    case 'end-turn-early':
      await handleEndTurnEarly();
      break;
    case 'quit-game':
      await handleQuitGame();
      break;
    case 'next-turn':
      handleNextTurn();
      break;
    case 'show-results':
      showResults();
      break;
    case 'play-again':
      restartGame();
      break;
    case 'change-setup':
      await leaveGameToSetup();
      break;
    default:
      break;
  }
}

function onClickDocument(event) {
  const target = event.target;
  const element = target && typeof target.closest === 'function' ? target.closest('[data-action]') : null;
  if (!element || element.disabled) return;

  const isPointerClick = event.detail > 0 || (typeof event.pointerType === 'string' && event.pointerType !== '');
  Promise.resolve(runAction(element.dataset.action, element, event)).catch((error) => {
    console.error(error);
    showToast('Something went wrong. Please try again.');
  });

  // After a mouse or touch tap on the play screen, drop focus so Space always
  // means "Got it!" rather than re-triggering whichever button was tapped.
  if (!isPointerClick) return;
  const game = state.game;
  if (!game || game.phase !== 'playing' || !state.clock || state.clock.paused) return;
  const active = document.activeElement;
  if (active && active !== document.body && typeof active.closest === 'function' && active.closest('.play-inner')) {
    active.blur();
  }
}

function onSubmitDocument(event) {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  if (form.id === 'setup-form') {
    event.preventDefault();
    submitSetup();
  } else if (form.id === 'studio-form') {
    event.preventDefault();
    submitStudio();
  }
}

function onInputDocument(event) {
  const target = event.target;
  if (!(target instanceof HTMLElement) || !state.studio || state.route.name !== 'studio') return;
  if (target.id === 'deck-name') {
    state.studio.name = target.value;
    clearStudioNameError();
    updateStudioPreview();
  } else if (target.id === 'deck-desc') {
    state.studio.description = target.value;
    updateStudioPreview();
  } else if (target.id === 'deck-words') {
    state.studio.wordsText = target.value;
    target.classList.remove('is-invalid');
    target.removeAttribute('aria-invalid');
    updateStudioWordsUI();
  }
}

/* ==========================================================================
   Keyboard shortcuts
   ========================================================================== */

function handleKeydown(event) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  if (document.querySelector('dialog[open]')) return;
  const game = state.game;
  if (!game || state.route.name !== 'play' || game.phase !== 'playing' || !state.clock) return;

  const target = event.target;
  if (
    target instanceof HTMLElement &&
    (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)
  ) {
    return;
  }

  const key = event.key;

  if (state.clock.paused) {
    if (event.repeat) return;
    if (key === 'Escape' || key === 'p' || key === 'P') {
      event.preventDefault();
      resumeGame();
    }
    return;
  }

  if (key === ' ' || key === 'Spacebar' || event.code === 'Space') {
    const interactive =
      target instanceof Element &&
      target.closest('button, a[href], input, select, textarea, [contenteditable="true"], [tabindex]:not([tabindex="-1"])');
    if (interactive) return; // Let focused buttons and links activate natively.
    event.preventDefault();
    if (!event.repeat) handleCorrect();
    return;
  }
  if (key === 's' || key === 'S') {
    if (event.repeat) return;
    event.preventDefault();
    handleSkip();
    return;
  }
  if (key === 'p' || key === 'P' || key === 'Escape') {
    if (event.repeat) return;
    event.preventDefault();
    pauseGame();
  }
}

/* ==========================================================================
   Router
   ========================================================================== */

function parseRoute(hash) {
  const raw = String(hash || '').replace(/^#/, '');
  const trimmed = raw.replace(/^\/+/, '').replace(/\/+$/, '');
  if (!trimmed) return { name: 'home' };

  const parts = trimmed.split('/').map((part) => {
    try {
      return decodeURIComponent(part);
    } catch (error) {
      return part;
    }
  });

  if (parts[0] === 'setup' && parts.length === 2 && parts[1]) {
    return { name: 'setup', deckId: parts[1] };
  }
  if (parts[0] === 'studio' && parts.length <= 2) {
    return { name: 'studio', deckId: parts[1] || null };
  }
  if (parts[0] === 'play' && parts.length === 1) {
    return { name: 'play' };
  }
  return { name: 'notFound' };
}

function navigate(path, { replace = false } = {}) {
  const target = path.startsWith('#') ? path : `#${path.startsWith('/') ? path : `/${path}`}`;
  if (replace) {
    window.history.replaceState(null, '', target);
    applyRoute();
    return;
  }
  if (window.location.hash === target) {
    applyRoute();
    return;
  }
  window.location.hash = target;
}

function applyRoute() {
  const route = parseRoute(window.location.hash);

  if (route.name === 'notFound') {
    navigate('/', { replace: true });
    return;
  }

  const previous = state.route;

  if (route.name === 'play') {
    if (!state.game) {
      navigate('/', { replace: true });
      return;
    }
    state.studio = null;
    state.route = { name: 'play' };
    renderGame();
    return;
  }

  if (previous.name === 'play') {
    cleanupRuntime();
    state.game = null;
  }

  if (route.name === 'home') {
    state.game = null;
    state.studio = null;
    state.route = { name: 'home' };
    renderHome();
    return;
  }

  if (route.name === 'setup') {
    state.game = null;
    state.studio = null;
    if (!getDeck(route.deckId)) {
      navigate('/', { replace: true });
      return;
    }
    state.route = { name: 'setup', deckId: route.deckId };
    renderSetup();
    return;
  }

  if (route.name === 'studio') {
    const editId = route.deckId || null;
    state.game = null;
    if (editId && !state.customDecks.some((deck) => deck.id === editId)) {
      navigate('/', { replace: true });
      return;
    }
    const sameStudio = previous.name === 'studio' && (previous.deckId || null) === editId && Boolean(state.studio);
    if (!sameStudio && !initStudio(editId)) {
      navigate('/', { replace: true });
      return;
    }
    state.route = { name: 'studio', deckId: editId };
    renderStudio();
  }
}

/* ==========================================================================
   Boot
   ========================================================================== */

function handleBeforeUnload(event) {
  if (state.route.name === 'studio' && studioIsDirty()) {
    event.preventDefault();
    event.returnValue = '';
  }
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host === '::1' || host.endsWith('.local')) return;
  const register = () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  };
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}

function boot() {
  app = document.getElementById('app');
  if (!app) return;

  if (!window.location.hash || window.location.hash === '#' || window.location.hash === '#app') {
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#/`);
  }

  document.addEventListener('click', onClickDocument);
  document.addEventListener('submit', onSubmitDocument);
  document.addEventListener('input', onInputDocument);
  document.addEventListener('keydown', handleKeydown);
  document.addEventListener('pointerdown', () => sound.unlock(), { capture: true, passive: true });
  window.addEventListener('hashchange', applyRoute);
  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('beforeunload', handleBeforeUnload);

  const skipLink = document.querySelector('.skip-link');
  if (skipLink) {
    skipLink.addEventListener('click', (event) => {
      event.preventDefault();
      app.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
  }

  const howDialog = document.getElementById('how-dialog');
  if (howDialog) {
    howDialog.addEventListener('click', (event) => {
      if (event.target === howDialog) howDialog.close();
    });
  }

  registerServiceWorker();
  applyRoute();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}


