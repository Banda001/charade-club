/**
 * Charade Club — pure game logic.
 * No DOM access lives here, so every rule can be tested with `npm test`.
 */

export const MIN_WORDS_PER_DECK = 3;
export const MAX_WORDS_PER_DECK = 200;
export const MAX_WORD_LENGTH = 60;

export const LEVELS = Object.freeze({ EASY: 1, MEDIUM: 2, HARD: 3 });
export const LEVEL_NAMES = Object.freeze({ 1: 'easy', 2: 'medium', 3: 'hard' });
export const LEVEL_LABELS = Object.freeze({ 1: 'Easy', 2: 'Medium', 3: 'Hard' });

const LEVEL_FROM_NAME = Object.freeze({ easy: 1, medium: 2, hard: 3 });

/** Fisher–Yates on a copy, with an injectable RNG for deterministic tests. */
export function shuffle(items, rng = Math.random) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function isDifficulty(value) {
  return value === 'mix' || Object.hasOwn(LEVEL_FROM_NAME, value);
}

export function filterWords(words, difficulty) {
  if (difficulty === 'mix') return [...words];
  return words.filter((word) => word.level === LEVEL_FROM_NAME[difficulty]);
}

export function countByLevel(words) {
  const counts = { all: words.length, easy: 0, medium: 0, hard: 0 };
  for (const word of words) {
    const name = LEVEL_NAMES[word.level];
    if (name) counts[name] += 1;
  }
  return counts;
}

/**
 * Pick the pool of words for a game. If the chosen difficulty has no prompts
 * (possible in a custom deck), fall back to the whole deck rather than
 * stranding the player with an empty game.
 */
export function resolveWordPool(words, difficulty) {
  const filtered = filterWords(words, difficulty);
  if (filtered.length > 0) {
    return { words: filtered, usedFallback: false, count: filtered.length };
  }
  return { words: [...words], usedFallback: difficulty !== 'mix', count: words.length };
}

/**
 * Draws prompts without repeating one until the whole pool has been used.
 * With a single-word pool, that word repeats; with anything larger, the same
 * prompt never appears twice in a row (including across reshuffles).
 */
export class WordBag {
  constructor(words, rng = Math.random) {
    this.pool = words.map((word) => ({ ...word }));
    this.rng = rng;
    this.bag = [];
    this.last = null;
    this.drawCount = 0;
  }

  get size() {
    return this.pool.length;
  }

  get remaining() {
    return this.bag.length;
  }

  draw() {
    if (this.pool.length === 0) return null;

    if (this.bag.length === 0) {
      this.bag = shuffle(this.pool, this.rng);
      // The next draw pops from the end. If that's the word we just showed,
      // move it to the bottom of the pile.
      if (
        this.bag.length > 1 &&
        this.last &&
        this.bag[this.bag.length - 1].text === this.last.text
      ) {
        [this.bag[0], this.bag[this.bag.length - 1]] = [
          this.bag[this.bag.length - 1],
          this.bag[0],
        ];
      }
    }

    let next = this.bag.pop();
    if (this.bag.length > 0 && this.last && next.text === this.last.text) {
      const other = this.bag.pop();
      this.bag.push(next);
      next = other;
    }
    this.last = next;
    this.drawCount += 1;
    return next;
  }
}

/** Round-major schedule: every team acts once per round. */
export function buildSchedule(teamCount, rounds) {
  const schedule = [];
  for (let round = 1; round <= rounds; round += 1) {
    for (let teamIndex = 0; teamIndex < teamCount; teamIndex += 1) {
      schedule.push({ round, teamIndex });
    }
  }
  return schedule;
}

/** Sorted standings with competition ranking (1, 1, 3…). */
export function getResults(teams) {
  const standings = teams
    .map((team, originalIndex) => ({ ...team, originalIndex }))
    .sort((a, b) => b.score - a.score || a.originalIndex - b.originalIndex);

  let previousScore = null;
  let currentRank = 0;
  standings.forEach((team, index) => {
    if (previousScore === null || team.score !== previousScore) {
      currentRank = index + 1;
      previousScore = team.score;
    }
    team.rank = currentRank;
  });

  const topScore = standings.length > 0 ? standings[0].score : 0;
  const winners = standings.filter((team) => team.score === topScore);
  return {
    standings,
    winners,
    topScore,
    isTie: winners.length > 1,
    allZero: topScore === 0,
  };
}

/** Integer seconds → "m:ss". */
export function formatTime(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Parse the Deck Studio textarea.
 * One prompt per line; an optional `| easy`, `| medium` or `| hard` suffix sets
 * the difficulty. Duplicate prompts are skipped, invalid lines are reported.
 */
export function parseDeckWords(raw) {
  const words = [];
  const errors = [];
  const seen = new Set();
  let duplicates = 0;
  let hitLimit = false;

  const lines = String(raw ?? '').split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const lineNumber = i + 1;
    const line = lines[i].trim();
    if (!line) continue;

    let text = line.replace(/\s+/g, ' ');
    let level = LEVELS.MEDIUM;

    const pipeIndex = text.lastIndexOf('|');
    if (pipeIndex !== -1) {
      const suffix = text.slice(pipeIndex + 1).trim().toLowerCase();
      if (Object.hasOwn(LEVEL_FROM_NAME, suffix)) {
        level = LEVEL_FROM_NAME[suffix];
        text = text.slice(0, pipeIndex).trim().replace(/\s+/g, ' ');
      } else {
        errors.push({
          line: lineNumber,
          message: `Line ${lineNumber}: use "| easy", "| medium" or "| hard" after a prompt.`,
        });
        continue;
      }
    }

    if (!text) {
      errors.push({ line: lineNumber, message: `Line ${lineNumber}: the prompt is empty.` });
      continue;
    }

    if (text.length > MAX_WORD_LENGTH) {
      errors.push({
        line: lineNumber,
        message: `Line ${lineNumber}: keep prompts to ${MAX_WORD_LENGTH} characters or fewer.`,
      });
      continue;
    }

    const key = text.toLowerCase();
    if (seen.has(key)) {
      duplicates += 1;
      continue;
    }

    if (words.length >= MAX_WORDS_PER_DECK) {
      errors.push({ message: `Decks can hold up to ${MAX_WORDS_PER_DECK} prompts.` });
      hitLimit = true;
      break;
    }

    seen.add(key);
    words.push({ text, level });
  }

  return { words, duplicates, errors, hitLimit };
}

/**
 * Validate a deck loaded from localStorage (it may be stale or hand-edited).
 * Returns a clean deck object, or null if it can't be salvaged.
 */
export function sanitizeCustomDeck(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = typeof raw.id === 'string' && /^custom-[a-z0-9-]{3,64}$/i.test(raw.id) ? raw.id : null;
  const name = typeof raw.name === 'string' ? raw.name.trim().slice(0, 32) : '';
  if (!id || !name) return null;

  const validColors = new Set([
    '#FF9BB0', '#8EC5FF', '#FFD166', '#8FD3B6', '#FFB26B',
    '#C7B8FF', '#7DD3FC', '#FF8F6B', '#B7E36B', '#F6A6C8',
  ]);
  const emoji = typeof raw.emoji === 'string' && raw.emoji.trim() ? [...raw.emoji.trim()].slice(0, 2).join('') : '🎭';
  const color = validColors.has(raw.color) ? raw.color : '#FFD166';
  // Studio drafts use `description`; saved decks store the same text as `blurb`.
  // Reading both keeps a reload from silently dropping a custom description.
  const rawDescription =
    typeof raw.description === 'string' && raw.description.trim() !== ''
      ? raw.description
      : typeof raw.blurb === 'string'
        ? raw.blurb
        : '';
  const description = rawDescription.trim().slice(0, 90);

  const words = [];
  const seen = new Set();
  if (Array.isArray(raw.words)) {
    for (const item of raw.words) {
      if (!item || typeof item.text !== 'string') continue;
      const text = item.text.trim().replace(/\s+/g, ' ');
      const level = [1, 2, 3].includes(item.level) ? item.level : 2;
      if (!text || text.length > MAX_WORD_LENGTH) continue;
      const key = text.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      words.push({ text, level });
      if (words.length >= MAX_WORDS_PER_DECK) break;
    }
  }

  return {
    id,
    name,
    emoji,
    tag: 'Your deck',
    color,
    blurb: description || 'A custom deck made by you.',
    custom: true,
    words,
    createdAt: Number.isFinite(raw.createdAt) ? raw.createdAt : Date.now(),
    updatedAt: Number.isFinite(raw.updatedAt) ? raw.updatedAt : Date.now(),
  };
}
