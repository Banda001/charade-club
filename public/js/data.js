/**
 * Charade Club — curated prompt decks.
 *
 * Levels: 1 = easy, 2 = medium, 3 = hard.
 * Every built-in deck intentionally has 40 prompts (16 easy / 14 medium / 10 hard),
 * except Kids' Corner which is weighted toward younger players.
 */

export const TEAM_COLORS = Object.freeze([
  { name: 'Coral', value: '#FF9D8A' },
  { name: 'Sky', value: '#8EC5FF' },
  { name: 'Mint', value: '#8FE3C0' },
  { name: 'Butter', value: '#FFDF7E' },
]);

export const DECK_COLORS = Object.freeze([
  { name: 'Bubblegum', value: '#FF9BB0' },
  { name: 'Sky', value: '#8EC5FF' },
  { name: 'Sunny', value: '#FFD166' },
  { name: 'Sage', value: '#8FD3B6' },
  { name: 'Apricot', value: '#FFB26B' },
  { name: 'Lilac', value: '#C7B8FF' },
  { name: 'Aqua', value: '#7DD3FC' },
  { name: 'Tomato', value: '#FF8F6B' },
  { name: 'Lime', value: '#B7E36B' },
  { name: 'Rose', value: '#F6A6C8' },
]);

export const DECK_EMOJIS = Object.freeze([
  '🎭', '🎉', '💘', '🔥', '📖', '🏡', '🧸', '💼',
  '🍕', '🏆', '🎬', '🎲', '🚀', '🌮', '🐶', '🎤',
  '💃', '🧩', '⚡', '🌈', '🍿', '🧁', '💡', '🏕️',
]);

const rawDecks = [
  {
    id: 'couples',
    name: 'Date Night',
    emoji: '💘',
    tag: 'Couples',
    color: '#FF9BB0',
    blurb: 'Rom-com moments, couple quirks and kissy-face chaos.',
    words: [
      // Easy
      ['Slow dance', 1], ['First date', 1], ['Blowing a kiss', 1],
      ['Cooking dinner together', 1], ['Cuddling on the couch', 1], ['Sharing dessert', 1],
      ['Buying flowers', 1], ['Piggyback ride', 1], ['Holding hands', 1],
      ['Making breakfast in bed', 1], ['Stargazing', 1], ['Anniversary surprise', 1],
      ['Feeding each other', 1], ['Wedding day', 1], ["Couple's selfie", 1],
      ['Goodnight kiss', 1],
      // Medium
      ['The "what should we eat?" debate', 2], ['Meeting the parents', 2],
      ['Jealous of the waiter', 2], ['Writing a love letter', 2],
      ['Long-distance phone call', 2], ['Borrowing a hoodie', 2],
      ['Proposal on one knee', 2], ['Falling asleep during the movie', 2],
      ['Fighting over the blanket', 2], ['Singing badly in the car', 2],
      ['Recreating a movie kiss', 2], ['Surprise weekend trip', 2],
      ['Matching Halloween costumes', 2], ['Slow-motion running hug', 2],
      // Hard
      ['Mixed signals', 3], ['Unrequited crush', 3], ['Third wheel', 3],
      ['"We need to talk"', 3], ['Swiping right on a dating app', 3],
      ['Butterflies in your stomach', 3], ['The ick', 3], ['Puppy love', 3],
      ['Soulmates', 3], ['Happily ever after', 3],
    ],
  },
  {
    id: 'friends',
    name: 'The Group Chat',
    emoji: '💬',
    tag: 'Friends',
    color: '#8EC5FF',
    blurb: 'Inside jokes, social flops and questionable dance moves.',
    words: [
      // Easy
      ['Selfie pose', 1], ['Air guitar', 1], ['Group hug', 1],
      ['Best friend handshake', 1], ['Sleepover pillow fight', 1], ['Karaoke night', 1],
      ['Throwing a surprise party', 1], ['Sharing fries', 1], ['Ugly cry', 1],
      ['Secret handshake', 1], ['Car sing-along', 1], ['Truth or dare', 1],
      ['Lip sync battle', 1], ['Photobomb', 1], ['Passing notes in class', 1],
      ['Conga line', 1],
      // Medium
      ['Left on read', 2], ['"I\'m five minutes away"', 2],
      ['The friend who disappears at the party', 2],
      ['An inside joke nobody else gets', 2], ['Taking 100 selfies for one post', 2],
      ['Splitting the bill', 2], ['Awkward group photo', 2],
      ['Accidentally replying all', 2], ['Ghosting the group chat', 2],
      ['Holding in a laugh in class', 2], ['Winning an online argument', 2],
      ['Packing for a trip at the last minute', 2], ['The best man speech', 2],
      ['The group chat name change', 2],
      // Hard
      ['FOMO', 3], ['Frenemy', 3], ['Social battery ran out', 3],
      ['Karma', 3], ['Peer pressure', 3], ['Gossip chain', 3],
      ['Fake laughing at a bad joke', 3], ['Main character energy', 3],
      ['Bad influence', 3], ['Glow-up', 3],
    ],
  },
  {
    id: 'youth',
    name: 'Youth Night',
    emoji: '🔥',
    tag: 'Youth fellowship',
    color: '#FFD166',
    blurb: 'Camp chaos, worship band life and unforgettable youth nights.',
    words: [
      // Easy
      ['Campfire sing-along', 1], ['Saying grace way too long', 1],
      ['Waking up for camp breakfast', 1], ['Memory verse drill', 1],
      ['Church car wash fundraiser', 1], ['Passing the offering basket', 1],
      ['Youth choir', 1], ['Picnic at the park', 1], ['Playing tag at camp', 1],
      ['Bible trivia night', 1], ['Sunday best outfit', 1], ['Puppet ministry', 1],
      ['Church potluck', 1], ['Roasting marshmallows', 1],
      ['Raising hands in worship', 1], ['Baptism Sunday', 1],
      // Medium
      ['Worship band soundcheck', 2], ['Lost cabin keys at camp', 2],
      ['Church bus sing-along', 2], ['Bible quiz buzzer round', 2],
      ['Last slice at the youth potluck', 2], ['Talent show tryouts', 2],
      ['Fundraising bake sale', 2], ['Devotion leader with a guitar', 2],
      ["Youth pastor's icebreaker", 2], ['Prayer circle', 2],
      ['Camp cabin prank', 2], ['Speed-memorizing a verse', 2],
      ['Packing shoebox gifts', 2], ['Photo scavenger hunt', 2],
      // Hard
      ['Sharing your testimony', 3], ['Leading worship for the first time', 3],
      ['The last day of camp', 3], ['Camp food mystery meat', 3],
      ['The dreaded icebreaker', 3], ['Getting picked for the leadership team', 3],
      ['Camp mud run', 3], ['Community outreach day', 3],
      ['Midnight cabin devotion', 3], ['The youth retreat reveal', 3],
    ],
  },
  {
    id: 'bible',
    name: 'Bible Stories',
    emoji: '📖',
    tag: 'Bible stories',
    color: '#8FD3B6',
    blurb: 'Epic stories from Genesis to the Gospels — no props required.',
    words: [
      // Easy
      ['Creation', 1], ['Adam naming the animals', 1], ["Noah's ark", 1],
      ['David and Goliath', 1], ['Jonah and the whale', 1],
      ['Baby Moses in the basket', 1], ['The burning bush', 1],
      ['Walking through the Red Sea', 1], ['The Ten Commandments', 1],
      ['Manna from heaven', 1], ["Daniel in the lions' den", 1],
      ['The Good Shepherd', 1], ['Feeding the 5,000', 1],
      ['Calming the storm', 1], ['Zacchaeus in the tree', 1],
      ['The wise men following the star', 1],
      // Medium
      ["Joseph's colorful coat", 2], ["Joseph interprets Pharaoh's dream", 2],
      ['The walls of Jericho', 2], ["Gideon's small army", 2],
      ["Samson's strength", 2], ['Ruth and Naomi', 2],
      ['Samuel hears God\'s voice', 2], ['Elijah on Mount Carmel', 2],
      ['The fiery furnace', 2], ['Esther approaches the king', 2],
      ['The Prodigal Son', 2], ['The Good Samaritan', 2],
      ['Lazarus comes out of the tomb', 2], ['Peter walks on water', 2],
      // Hard
      ['The tower of Babel', 3], ["Jacob's ladder", 3],
      ['Jacob wrestles the angel', 3], ["Solomon's wise judgment", 3],
      ['Elijah and the still small voice', 3], ["Ezekiel's dry bones", 3],
      ["Job's patience", 3], ['The parable of the talents', 3],
      ['The parable of the sower', 3], ['Paul and Silas singing in prison', 3],
    ],
  },
  {
    id: 'family',
    name: 'Family Game Night',
    emoji: '🏡',
    tag: 'Family night',
    color: '#FFB26B',
    blurb: 'Road trips, Sunday pancakes and the fight for the last cookie.',
    words: [
      // Easy
      ['Family road trip', 1], ['Sunday pancake breakfast', 1],
      ['Walking the dog', 1], ['Mowing the lawn', 1],
      ['Building a pillow fort', 1], ['Board game night', 1],
      ['Backyard barbecue', 1], ['Cleaning your room in a hurry', 1],
      ['Washing the dishes', 1], ['Tucking the kids into bed', 1],
      ['Bedtime story', 1], ['Hanging up the laundry', 1],
      ['Grocery shopping with the family', 1], ['Setting the table', 1],
      ["Grandpa's dad jokes", 1], ['Family movie night', 1],
      // Medium
      ['Backseat driver', 2], ['"Are we there yet?"', 2],
      ['The last cookie standoff', 2], ['Lost the TV remote', 2],
      ['Assembling flat-pack furniture', 2], ['Family talent show', 2],
      ['"Because I said so"', 2], ['Dad asleep on the couch', 2],
      ['The family group photo', 2], ['Sneaking veggies to the dog', 2],
      ['Monopoly argument', 2], ['Surprise family reunion', 2],
      ['Teaching grandpa to text', 2], ['"Who used my mug?"', 2],
      // Hard
      ['Sibling rivalry', 3], ['Middle child energy', 3],
      ['Generation gap', 3], ['Family group chat drama', 3],
      ['The favorite child', 3], ['Empty nest', 3], ['Family tree', 3],
      ['The black sheep', 3], ['Home sweet home', 3],
      ['Unconditional love', 3],
    ],
  },
  {
    id: 'kids',
    name: "Kids' Corner",
    emoji: '🧸',
    tag: 'Kids',
    color: '#C7B8FF',
    blurb: 'Silly animals, wobbly wheels and big feelings for little stars.',
    words: [
      // Easy
      ['Elephant', 1], ['Kangaroo', 1], ['Monkey', 1], ['Penguin', 1],
      ['Frog', 1], ['Robot', 1], ['Toothbrush', 1], ['Popcorn popping', 1],
      ['Airplane', 1], ['Bicycle', 1], ['Cat', 1], ['Dog', 1], ['Duck', 1],
      ['Train', 1], ['Growing sunflower', 1], ['Licking an ice cream cone', 1],
      ['Superhero', 1], ['Pirate', 1], ['Brushing teeth', 1], ['Swimming', 1],
      // Medium
      ['Waking up late for school', 2], ['Dinosaur stomping', 2],
      ['Butterfly leaving its cocoon', 2], ['Freeze dance', 2],
      ['Building a sandcastle', 2], ['Magician pulling a rabbit from a hat', 2],
      ['Firefighter putting out a fire', 2], ['Ballerina twirling', 2],
      ['Tying your shoes', 2], ['Blowing bubbles', 2],
      ['Riding a roller coaster', 2], ['Making a snowman', 2],
      ['Carrying too many balloons', 2], ['Walking a naughty puppy', 2],
      // Hard
      ['Thunder and lightning', 3], ['A seed growing into a tree', 3],
      ['The tortoise and the hare', 3], ['A chameleon changing color', 3],
      ['Being invisible', 3], ['A traffic jam', 3],
    ],
  },
  {
    id: 'office',
    name: 'Office Party',
    emoji: '💼',
    tag: 'Work party',
    color: '#7DD3FC',
    blurb: "Meetings that could've been emails, now in mime form.",
    words: [
      // Easy
      ['Making coffee', 1], ['Typing an email', 1], ['Answering the phone', 1],
      ['Stapling papers', 1], ['Job interview', 1], ['Lunch break', 1],
      ['PowerPoint presentation', 1], ['Water cooler chat', 1],
      ['Spilling coffee on your shirt', 1], ['Printer jam', 1],
      ['Clocking out at 5 p.m.', 1], ['Elevator small talk', 1],
      ['Office birthday cake', 1], ['Fixing the photocopier', 1],
      ['Swiping a security badge', 1], ['Carrying too much into a meeting', 1],
      // Medium
      ['Doom-scrolling in a meeting', 2],
      ['The "quick question" that takes an hour', 2], ['Replying all', 2],
      ['Muted on the video call', 2],
      ['"This meeting could\'ve been an email"', 2], ['Micromanaging boss', 2],
      ['Office gossip', 2], ['The last donut in the breakroom', 2],
      ['Casual Friday gone wrong', 2], ['Team-building trust fall', 2],
      ['Pitching a wild idea', 2], ['Awkward elevator silence', 2],
      ['Stealing lunch from the fridge', 2],
      ['"Have you tried turning it off and on?"', 2],
      // Hard
      ['Burnout', 3], ['Imposter syndrome', 3], ['Office politics', 3],
      ['Multitasking', 3], ['Procrastination', 3], ['Delegating', 3],
      ['Brainstorming', 3], ['Work-life balance', 3], ['Getting promoted', 3],
      ['"Let\'s circle back"', 3],
    ],
  },
  {
    id: 'dinner',
    name: 'Dinner Party',
    emoji: '🍕',
    tag: 'Food lovers',
    color: '#FF8F6B',
    blurb: 'Kitchen disasters, street-food cravings and five-star bites.',
    words: [
      // Easy
      ['Spaghetti slurp', 1], ['Making pizza dough', 1], ['Flipping a pancake', 1],
      ['Eating spicy noodles', 1], ['Corn on the cob', 1],
      ['Blowing on hot soup', 1], ['Peeling a banana', 1],
      ['Eating a messy burger', 1], ['Baking cookies', 1], ['Whisking eggs', 1],
      ['Rolling sushi', 1], ['Grilling at a barbecue', 1], ['Licking the spoon', 1],
      ['Ordering at a drive-thru', 1], ['Picnic sandwich', 1],
      ['Sharing a chocolate bar', 1],
      // Medium
      ['Opening a stubborn jar', 2], ['Cutting onions and crying', 2],
      ['Cake collapsing in the oven', 2], ['Brain freeze', 2],
      ['Trying exotic street food', 2], ['Garlic breath', 2],
      ['The last slice of pizza', 2], ['Deciding what to order', 2],
      ['The five-second rule', 2], ['Eating with chopsticks for the first time', 2],
      ['Sneaking a midnight snack', 2], ['Tiny fancy restaurant portion', 2],
      ['Melting ice cream cone', 2], ['Food coma', 2],
      // Hard
      ['Umami', 3], ['Spicy food challenge', 3], ['Secret family recipe', 3],
      ['Fine dining etiquette', 3], ['Brunch', 3], ['Meal prep Sunday', 3],
      ['Food critic', 3], ['Hangry', 3], ['Picky eater', 3],
      ['A watched pot never boils', 3],
    ],
  },
  {
    id: 'sports',
    name: 'Game Day',
    emoji: '🏆',
    tag: 'Sports fans',
    color: '#B7E36B',
    blurb: 'Last-second wins, dramatic dives and victory dances.',
    words: [
      // Easy
      ['Scoring a goal', 1], ['Slam dunk', 1], ['Penalty kick', 1],
      ['Serving a tennis ball', 1], ['Freestyle swimming', 1],
      ['Bicycle kick', 1], ['Bowling a strike', 1], ['Boxing celebration', 1],
      ['Running a marathon', 1], ['Crossing the finish line', 1],
      ['Lifting the trophy', 1], ['Skateboarding', 1], ['Jump rope', 1],
      ['Push-ups', 1], ['Goalkeeper save', 1], ['Cheerleader routine', 1],
      // Medium
      ['Referee showing a red card', 2], ['Photo finish', 2],
      ['Diving to win a penalty', 2], ["The coach's halftime speech", 2],
      ['Losing a shoe mid-race', 2], ['Balance beam routine', 2],
      ['Relay baton handoff', 2], ['Hitting a six in cricket', 2],
      ['Table tennis rally', 2], ['Missing a putt', 2], ['Sumo wrestler', 2],
      ['Buzzer-beater', 2], ['Marathon runner hitting the wall', 2],
      ['Fans doing the wave', 2],
      // Hard
      ['Overtime', 3], ['Hat-trick', 3], ['Underdog victory', 3],
      ['Home-field advantage', 3], ['Heartbreak in the final', 3],
      ['Trash talk', 3], ['Retiring a jersey', 3],
      ['Choking under pressure', 3], ['Sportsmanship', 3], ['Extra time', 3],
    ],
  },
  {
    id: 'screen',
    name: 'Screen Time',
    emoji: '🎬',
    tag: 'Movie night',
    color: '#F6A6C8',
    blurb: 'Blockbuster scenes and comfort-show characters, acted badly.',
    words: [
      // Easy
      ['Jurassic Park', 1], ['Titanic', 1], ['Spider-Man', 1],
      ['Harry Potter', 1], ['Star Wars', 1], ['The Lion King', 1],
      ['Batman', 1], ['Cinderella', 1], ['Frozen', 1],
      ['Pirates of the Caribbean', 1], ['Kung Fu Panda', 1],
      ['Toy Story', 1], ['Minions', 1], ['Home Alone', 1],
      ['Finding Nemo', 1], ['Charlie Chaplin', 1],
      // Medium
      ['The Matrix', 2], ['Rocky', 2], ['The Greatest Showman', 2],
      ['Mission: Impossible', 2], ['The Fast and the Furious', 2],
      ['Wednesday Addams', 2], ['Stranger Things', 2], ['The Office', 2],
      ['Sherlock Holmes', 2], ['Mary Poppins', 2], ['The Wizard of Oz', 2],
      ['Paddington', 2], ['James Bond', 2], ['Squid Game', 2],
      // Hard
      ['Inception', 3], ['Groundhog Day', 3], ['The Truman Show', 3],
      ['Interstellar', 3], ['Parasite', 3], ['The Sixth Sense', 3],
      ['Slumdog Millionaire', 3], ['Black Panther', 3],
      ['Everything Everywhere All at Once', 3], ['The Devil Wears Prada', 3],
    ],
  },
];

const toWordObjects = (words) => words.map(([text, level]) => ({ text, level }));

export const BUILT_IN_DECKS = Object.freeze(
  rawDecks.map((deck) =>
    Object.freeze({
      id: deck.id,
      name: deck.name,
      emoji: deck.emoji,
      tag: deck.tag,
      color: deck.color,
      blurb: deck.blurb,
      custom: false,
      words: Object.freeze(toWordObjects(deck.words)),
    }),
  ),
);

/** "Everything Mix" pulls every unique prompt from all built-in decks. */
function buildEverythingDeck() {
  const seen = new Map();
  for (const deck of BUILT_IN_DECKS) {
    for (const word of deck.words) {
      const key = word.text.toLowerCase();
      if (!seen.has(key)) {
        seen.set(key, { ...word, source: deck.id });
      }
    }
  }
  return Object.freeze({
    id: 'everything',
    name: 'Everything Mix',
    emoji: '🎲',
    tag: 'Surprise me',
    color: '#FFD166',
    blurb: 'A little bit of everything. Let fate pick your next prompt.',
    custom: false,
    words: Object.freeze([...seen.values()]),
  });
}

export const EVERYTHING_DECK = buildEverythingDeck();

export const ALL_DECKS = Object.freeze([...BUILT_IN_DECKS, EVERYTHING_DECK]);

export function getBuiltInDeck(id) {
  return ALL_DECKS.find((deck) => deck.id === id) ?? null;
}
