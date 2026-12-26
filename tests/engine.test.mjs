import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ALL_DECKS,
  BUILT_IN_DECKS,
  DECK_COLORS,
  DECK_EMOJIS,
  EVERYTHING_DECK,
  TEAM_COLORS,
  getBuiltInDeck,
} from '../public/js/data.js';
import {
  LEVEL_NAMES,
  MAX_WORD_LENGTH,
  WordBag,
  buildSchedule,
  countByLevel,
  filterWords,
  formatTime,
  getResults,
  isDifficulty,
  parseDeckWords,
  resolveWordPool,
  sanitizeCustomDeck,
  shuffle,
} from '../public/js/engine.js';

function seededRng(seed) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('data: eleven curated decks of 40 prompts each', () => {
  assert.equal(BUILT_IN_DECKS.length, 11);
  for (const deck of BUILT_IN_DECKS) {
    assert.equal(deck.words.length, 40, `${deck.id} should have 40 prompts`);
  }
  assert.equal(getBuiltInDeck('nonexistent'), null);
  assert.equal(getBuiltInDeck('everything'), EVERYTHING_DECK);
});

test('data: a dedicated First Date deck for two players', () => {
  const deck = getBuiltInDeck('first-date');
  assert.ok(deck, 'First Date deck should be built in');
  assert.equal(deck.name, 'First Date');
  assert.equal(deck.tag, 'Official first date');
  assert.equal(deck.emoji, '💌');
  assert.equal(deck.words.length, 40);
  assert.equal(ALL_DECKS.includes(deck), true);
  assert.equal(new Set(deck.words.map((word) => word.text.toLowerCase())).size, 40);
  const counts = countByLevel(deck.words);
  assert.equal(counts.easy, 16);
  assert.equal(counts.medium, 14);
  assert.equal(counts.hard, 10);
});

test('data: decks carry a Zambian voice', () => {
  const allPrompts = BUILT_IN_DECKS.flatMap((deck) => deck.words.map((word) => word.text)).join(' | ').toLowerCase();
  for (const term of ['nshima', 'load shedding', 'chisanyama', 'kapenta', 'chipolopolo', 'copper queens', 'komboni', 'zambia', 'kwacha', 'muli bwanji']) {
    assert.ok(allPrompts.includes(term), `decks should include a Zambian reference to "${term}"`);
  }
  const firstDate = getBuiltInDeck('first-date').words.map((word) => word.text.toLowerCase()).join(' | ');
  assert.ok(firstDate.includes('nshima'), 'First Date deck should feel local too');
});

test('data: ids, copy, colours and emoji are well-formed', () => {
  const ids = new Set();
  for (const deck of ALL_DECKS) {
    assert.match(deck.id, /^[a-z]+(?:-[a-z]+)*$/);
    assert.ok(!ids.has(deck.id), `duplicate deck id ${deck.id}`);
    ids.add(deck.id);
    assert.ok(deck.name.length >= 3 && deck.name.length <= 24);
    assert.ok(deck.blurb.length >= 20 && deck.blurb.length <= 80);
    assert.ok(deck.tag.length >= 3 && deck.tag.length <= 20);
    assert.match(deck.color, /^#[0-9A-F]{6}$/i);
    assert.ok([...deck.emoji].length <= 3);
    assert.equal(deck.words.length, deck.id === 'everything' ? 440 : 40);
  }
  assert.equal(BUILT_IN_DECKS.length + 1, ALL_DECKS.length);
  assert.equal(TEAM_COLORS.length, 4);
  assert.ok(DECK_COLORS.length >= 8);
  assert.ok(DECK_EMOJIS.length >= 16);
  assert.equal(new Set(DECK_COLORS.map((c) => c.value.toUpperCase())).size, DECK_COLORS.length);
});

test('data: prompts are unique, playable and sensibly levelled', () => {
  for (const deck of BUILT_IN_DECKS) {
    const seen = new Set();
    const counts = countByLevel(deck.words);
    assert.ok(counts.easy >= 15, `${deck.id} needs at least 15 easy prompts`);
    assert.ok(counts.medium >= 10, `${deck.id} needs at least 10 medium prompts`);
    assert.ok(counts.hard >= 6, `${deck.id} needs at least 6 hard prompts`);
    for (const word of deck.words) {
      const key = word.text.toLowerCase();
      assert.ok(!seen.has(key), `${deck.id} repeats "${word.text}"`);
      seen.add(key);
      assert.ok(word.text.length >= 2 && word.text.length <= MAX_WORD_LENGTH, `${deck.id}: "${word.text}" is ${word.text.length} chars`);
      assert.ok([1, 2, 3].includes(word.level), `${deck.id}: bad level for "${word.text}"`);
      assert.equal(word.text, word.text.trim());
      assert.ok(!/\s{2,}/.test(word.text), `${deck.id}: double space in "${word.text}"`);
      assert.ok(!/[<>]/.test(word.text));
    }
  }
});

test('data: Everything Mix combines every prompt without duplicates', () => {
  const unique = new Set();
  let total = 0;
  for (const deck of BUILT_IN_DECKS) {
    for (const word of deck.words) {
      unique.add(word.text.toLowerCase());
      total += 1;
    }
  }
  assert.equal(total, 440);
  assert.equal(unique.size, 440);
  assert.equal(EVERYTHING_DECK.words.length, 440);
  assert.equal(countByLevel(EVERYTHING_DECK.words).all, 440);
});

test('engine: shuffle is a non-mutating permutation', () => {
  const original = [1, 2, 3, 4, 5, 6, 7, 8];
  const shuffled = shuffle(original, seededRng(42));
  assert.deepEqual(original, [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual([...shuffled].sort((a, b) => a - b), original);
  assert.notDeepEqual(shuffled, original);
});

test('engine: difficulty helpers and fallback', () => {
  const words = [
    { text: 'One', level: 1 },
    { text: 'Two', level: 2 },
    { text: 'Three', level: 3 },
    { text: 'Four', level: 2 },
  ];
  assert.equal(isDifficulty('mix'), true);
  assert.equal(isDifficulty('hard'), true);
  assert.equal(isDifficulty('spicy'), false);
  assert.equal(filterWords(words, 'mix').length, 4);
  assert.equal(filterWords(words, 'medium').length, 2);
  assert.deepEqual(filterWords(words, 'hard').map((w) => w.text), ['Three']);

  const medium = resolveWordPool(words, 'medium');
  assert.equal(medium.usedFallback, false);
  assert.equal(medium.count, 2);

  const onlyEasy = [{ text: 'One', level: 1 }];
  const fallback = resolveWordPool(onlyEasy, 'hard');
  assert.equal(fallback.usedFallback, true);
  assert.equal(fallback.words.length, 1);

  assert.equal(resolveWordPool([], 'mix').count, 0);
});

test('engine: WordBag exhausts the pool before reshuffling and never repeats back-to-back', () => {
  const words = [
    { text: 'A', level: 1 },
    { text: 'B', level: 1 },
    { text: 'C', level: 1 },
  ];
  const bag = new WordBag(words, seededRng(7));
  const seen = [];
  for (let i = 0; i < 30; i += 1) {
    const word = bag.draw();
    if (i > 0) assert.notEqual(word.text, seen[i - 1], `repeat at draw ${i}`);
    seen.push(word.text);
  }
  // In every block of three, all three prompts should appear once.
  for (let i = 0; i < seen.length; i += 3) {
    assert.deepEqual([...seen.slice(i, i + 3)].sort(), ['A', 'B', 'C']);
  }
  // Every deck prompt should be reachable in each full cycle regardless of seed.
  for (const seed of [1, 2, 3, 4, 5, 99, 1234]) {
    const otherBag = new WordBag(EVERYTHING_DECK.words, seededRng(seed));
    const firstCycle = new Set();
    let previous = null;
    for (let i = 0; i < EVERYTHING_DECK.words.length; i += 1) {
      const d = otherBag.draw();
      assert.notEqual(d.text, previous);
      previous = d.text;
      firstCycle.add(d.text);
    }
    assert.equal(firstCycle.size, 440, `seed ${seed} did not cover the whole pool`);
  }
  assert.equal(bag.drawCount, 30);
});

test('engine: WordBag handles single-word and empty pools', () => {
  const single = new WordBag([{ text: 'Solo', level: 2 }], seededRng(1));
  assert.equal(single.draw().text, 'Solo');
  assert.equal(single.draw().text, 'Solo');

  const empty = new WordBag([], seededRng(1));
  assert.equal(empty.draw(), null);
  assert.equal(empty.size, 0);
});

test('engine: schedule is round-major and covers every team', () => {
  assert.deepEqual(buildSchedule(2, 2), [
    { round: 1, teamIndex: 0 },
    { round: 1, teamIndex: 1 },
    { round: 2, teamIndex: 0 },
    { round: 2, teamIndex: 1 },
  ]);
  const schedule = buildSchedule(4, 3);
  assert.equal(schedule.length, 12);
  assert.equal(schedule.filter((s) => s.teamIndex === 2).length, 3);
  assert.equal(schedule[0].round, 1);
  assert.equal(schedule[11].round, 3);
});

test('engine: getResults ranks scores and detects ties', () => {
  const clear = getResults([
    { name: 'A', score: 4 },
    { name: 'B', score: 9 },
    { name: 'C', score: 6 },
  ]);
  assert.equal(clear.winners.length, 1);
  assert.equal(clear.winners[0].name, 'B');
  assert.deepEqual(clear.standings.map((t) => [t.name, t.rank]), [['B', 1], ['C', 2], ['A', 3]]);
  assert.equal(clear.isTie, false);

  const tie = getResults([
    { name: 'A', score: 5 },
    { name: 'B', score: 7 },
    { name: 'C', score: 7 },
    { name: 'D', score: 2 },
  ]);
  assert.equal(tie.isTie, true);
  assert.equal(tie.topScore, 7);
  assert.deepEqual(tie.winners.map((t) => t.name), ['B', 'C']);
  assert.deepEqual(tie.standings.map((t) => [t.name, t.rank]), [['B', 1], ['C', 1], ['A', 3], ['D', 4]]);

  const zero = getResults([
    { name: 'A', score: 0 },
    { name: 'B', score: 0 },
  ]);
  assert.equal(zero.allZero, true);
  assert.equal(zero.isTie, true);
  assert.equal(zero.standings.every((t) => t.rank === 1), true);

  // Input array is untouched.
  const teams = [{ name: 'A', score: 1 }, { name: 'B', score: 3 }];
  getResults(teams);
  assert.deepEqual(teams, [{ name: 'A', score: 1 }, { name: 'B', score: 3 }]);
});

test('engine: formatTime', () => {
  assert.equal(formatTime(0), '0:00');
  assert.equal(formatTime(7), '0:07');
  assert.equal(formatTime(60), '1:00');
  assert.equal(formatTime(90), '1:30');
  assert.equal(formatTime(125), '2:05');
  assert.equal(formatTime(-4), '0:00');
  assert.equal(formatTime('nonsense'), '0:00');
});

test('engine: parseDeckWords handles levels, whitespace, duplicates and errors', () => {
  const parsed = parseDeckWords('  Slow dance \n\nPancake flip | easy\n  Worship   band | HARD  \nMystery | medium\nslow dance\n');
  assert.equal(parsed.errors.length, 0);
  assert.equal(parsed.duplicates, 1);
  assert.deepEqual(parsed.words, [
    { text: 'Slow dance', level: 2 },
    { text: 'Pancake flip', level: 1 },
    { text: 'Worship band', level: 3 },
    { text: 'Mystery', level: 2 },
  ]);

  const bad = parseDeckWords('Good prompt\nToo spicy | superhard\n' + 'x'.repeat(MAX_WORD_LENGTH + 1) + '\nAnother good one | easy');
  assert.equal(bad.words.length, 2);
  assert.equal(bad.errors.length, 2);
  assert.equal(bad.errors[0].line, 2);
  assert.match(bad.errors[0].message, /Line 2/);
  assert.equal(bad.errors[1].line, 3);
  assert.match(bad.errors[1].message, /60 characters/);

  const pipes = parseDeckWords('A | b | c');
  assert.equal(pipes.errors.length, 1);

  const limit = Array.from({ length: 205 }, (_, i) => `Prompt ${i + 1}`).join('\n');
  const capped = parseDeckWords(limit);
  assert.equal(capped.words.length, 200);
  assert.equal(capped.hitLimit, true);
  assert.equal(capped.errors.length, 1);
  assert.match(capped.errors[0].message, /200/);

  assert.deepEqual(parseDeckWords('').words, []);
  assert.deepEqual(parseDeckWords(null).words, []);
});

test('engine: sanitizeCustomDeck repairs loaded decks and rejects junk', () => {
  assert.equal(sanitizeCustomDeck(null), null);
  assert.equal(sanitizeCustomDeck({ id: 'built-in', name: 'Hack' }), null);
  assert.equal(sanitizeCustomDeck({ id: 'custom-abc123', name: '   ' }), null);

  const clean = sanitizeCustomDeck({
    id: 'custom-abc123',
    name: '  Cabin Weekend  ',
    emoji: '🏕️🎉extra',
    color: '#FFD166',
    description: '  Our trip!  ',
    words: [
      { text: '  Canoe   race ', level: 1 },
      { text: 'canoe race', level: 3 },
      { text: 'Marshmallow', level: 99 },
      { text: 'x'.repeat(61), level: 2 },
      null,
      { text: 'Bonfire', level: 3 },
    ],
    createdAt: 123,
    updatedAt: 456,
  });
  assert.equal(clean.id, 'custom-abc123');
  assert.equal(clean.name, 'Cabin Weekend');
  assert.equal(clean.emoji, '🏕️');
  assert.equal(clean.tag, 'Your deck');
  assert.equal(clean.color, '#FFD166');
  assert.equal(clean.blurb, 'Our trip!');
  assert.equal(clean.custom, true);
  assert.deepEqual(clean.words, [
    { text: 'Canoe race', level: 1 },
    { text: 'Marshmallow', level: 2 },
    { text: 'Bonfire', level: 3 },
  ]);
  assert.equal(clean.createdAt, 123);
  assert.equal(clean.updatedAt, 456);

  const unsafe = sanitizeCustomDeck({
    id: 'custom-safe1',
    name: 'Test',
    color: 'red; background:url(javascript:alert(1))',
    emoji: '',
    words: [],
  });
  assert.equal(unsafe.color, '#FFD166');
  assert.equal(unsafe.emoji, '🎭');
  assert.equal(unsafe.words.length, 0);

  assert.equal(LEVEL_NAMES[1], 'easy');
});

test('engine: sanitizeCustomDeck keeps a saved blurb when a deck is reloaded', () => {
  const saved = sanitizeCustomDeck({
    id: 'custom-reload1',
    name: 'Cabin Weekend',
    emoji: '🏕️',
    color: '#FFB26B',
    description: 'Inside jokes from the lake house.',
    words: [
      { text: 'Moose sighting', level: 2 },
      { text: 'Canoe tipping', level: 1 },
      { text: 'Marshmallow war', level: 3 },
    ],
  });
  assert.equal(saved.blurb, 'Inside jokes from the lake house.');

  // Round-trip exactly what localStorage now holds: the saved deck object.
  const reloaded = sanitizeCustomDeck(JSON.parse(JSON.stringify(saved)));
  assert.equal(reloaded.blurb, 'Inside jokes from the lake house.');
  assert.equal(reloaded.name, 'Cabin Weekend');
  assert.equal(reloaded.emoji, '🏕️');
  assert.equal(reloaded.color, '#FFB26B');
  assert.deepEqual(reloaded.words, saved.words);

  // A deck saved with the default blurb round-trips to the same default text.
  const plain = sanitizeCustomDeck({
    id: 'custom-reload2',
    name: 'Plain',
    words: [{ text: 'One', level: 2 }],
  });
  assert.equal(plain.blurb, 'A custom deck made by you.');
  assert.equal(sanitizeCustomDeck(plain).blurb, 'A custom deck made by you.');
  assert.equal(plain.color, '#FFD166');
});
