/**
 * Charade Club — curated prompt decks, made for Zambia.
 *
 * Levels: 1 = easy, 2 = medium, 3 = hard.
 * Every built-in deck intentionally has 40 prompts.
 * Most decks are 16 easy / 14 medium / 10 hard; Kids' Corner is weighted
 * toward younger players (18 easy / 14 medium / 8 hard).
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
  '🎭', '🎉', '💌', '💘', '🔥', '📖', '🏡', '🧸',
  '💼', '🍗', '⚽', '🎬', '🎲', '🚀', '🌽', '🐶',
  '🎤', '💃', '🧩', '⚡', '🌈', '🍿', '🧁', '🏕️',
]);

const rawDecks = [
  {
    id: 'first-date',
    name: 'First Date',
    emoji: '💌',
    tag: 'Official first date',
    color: '#FF7A8A',
    blurb: 'Icebreakers, butterflies and first-date manners for two.',
    words: [
      // Easy
      ['Nerves before a first date', 1], ['Choosing an outfit for the date', 1],
      ['Opening the car door', 1], ['Pulling out a chair', 1],
      ['Awkward wave hello', 1], ['Ordering drinks', 1],
      ['Sharing one plate of chips', 1], ['Checking your phone mid-date', 1],
      ['Blushing', 1], ['Blowing a goodnight kiss', 1],
      ['Walking someone to the door', 1], ['Buying flowers on the roadside', 1],
      ['Butterflies in your stomach', 1], ['Holding the umbrella', 1],
      ['A first-date selfie', 1], ["Complimenting your date's outfit", 1],
      // Medium
      ['Reaching for the bill first', 2], ['Polite laughter at a dry joke', 2],
      ['Awkward silence over dinner', 2], ['Asking for a phone number', 2],
      ['Promising to text later', 2], ['Getting lost on the way to the venue', 2],
      ['Load shedding interrupts dinner', 2], ['A cheesy pick-up line', 2],
      ['A first date on a kwacha budget', 2], ['Seeing an ex across the restaurant', 2],
      ['Calling your best friend after the date', 2], ['Splitting the bill', 2],
      ['Promising to cook nshima next time', 2], ['A friend crashing the first date', 2],
      // Hard
      ['Love at first sight', 3], ['The friend zone', 3], ['Mixed signals', 3],
      ['Playing hard to get', 3], ['A long-distance crush', 3],
      ['The "I had a lovely time" speech', 3], ['A blind date', 3],
      ['A hopeless romantic', 3], ['A kiss on the cheek at the gate', 3],
      ['Soulmates', 3],
    ],
  },
  {
    id: 'couples',
    name: 'Date Night',
    emoji: '💘',
    tag: 'Couples',
    color: '#FF9BB0',
    blurb: 'For couples who have survived load shedding and long distance.',
    words: [
      // Easy
      ['Slow dance', 1], ['Cooking nshima together', 1], ['Cuddling on the couch', 1],
      ['Piggyback ride', 1], ['Holding hands in church', 1], ['Date night selfie', 1],
      ['Anniversary surprise', 1], ['Making breakfast in bed', 1],
      ['Buying a chitenge gift', 1], ['Feeding each other', 1], ['Goodnight kiss', 1],
      ['Sharing a Mosi at sunset', 1], ['Snuggling under one blanket', 1],
      ['Dancing to a kalindula song', 1], ['Walking arm in arm', 1],
      ['Stargazing from the veranda', 1],
      // Medium
      ['The "what should we eat?" debate', 2], ['Meeting the parents', 2],
      ['Lobola negotiations', 2], ['Long-distance: Kitwe to Lusaka', 2],
      ['Writing a love letter', 2], ['Proposing on one knee', 2],
      ['Falling asleep during the movie', 2], ['Fighting over the blanket', 2],
      ['Jealous of the waiter', 2], ['Surprise weekend in Livingstone', 2],
      ['Cooking on a mbaula together', 2], ['Borrowing a hoodie', 2],
      ['Singing badly in the car', 2], ['Slow-motion running hug', 2],
      // Hard
      ['The ick', 3], ['Unrequited crush', 3], ['"We need to talk"', 3],
      ['Puppy love', 3], ['Winning over the in-laws', 3], ['Couple goals', 3],
      ['The silent treatment', 3], ['Growing old together', 3],
      ["Reading each other's minds", 3], ['Happily ever after', 3],
    ],
  },
  {
    id: 'friends',
    name: 'The Group Chat',
    emoji: '💬',
    tag: 'Friends',
    color: '#8EC5FF',
    blurb: 'For the squad that plans for months and meets never.',
    words: [
      // Easy
      ['Best friend handshake', 1], ['Group hug', 1], ['Group selfie pose', 1],
      ['Replying "Muli bwanji?" on the group chat', 1], ['Sleepover pillow fight', 1],
      ['Throwing a surprise party', 1], ['Sharing a bag of vitumbuwa', 1],
      ['Ugly cry', 1], ['Secret handshake', 1], ['Singing along to the radio', 1],
      ['Truth or dare', 1], ['Lip sync battle', 1], ['Photobomb', 1],
      ['Passing notes in class', 1], ['Dancing to amapiano', 1],
      ['Calling your bestie just to rant', 1],
      // Medium
      ['Left on read', 2], ['"I\'m five minutes away"', 2],
      ['The friend who disappears at the party', 2],
      ['An inside joke nobody else gets', 2], ['Taking 100 selfies for one post', 2],
      ['Greeting every auntie at the komboni', 2], ['Accidentally replying to all', 2],
      ['Ghosting the group chat', 2], ['Holding in a laugh in class', 2],
      ['Packing for a trip at the last minute', 2], ['The group chat name change', 2],
      ['Requesting Airtel Money from a friend', 2],
      ['The "I\'ll send it just now" promise', 2],
      ['Planning a hangout that never happens', 2],
      // Hard
      ['FOMO', 3], ['Frenemy', 3], ['Social battery ran out', 3],
      ['Peer pressure', 3], ['Gossip chain', 3], ['Fake laughing at a bad joke', 3],
      ['Main character energy', 3], ['Bad influence', 3], ['Glow-up', 3],
      ["The group's unofficial treasurer", 3],
    ],
  },
  {
    id: 'youth',
    name: 'Youth Night',
    emoji: '🔥',
    tag: 'Youth fellowship',
    color: '#FFD166',
    blurb: 'Camp, choir practice and after-church vibes.',
    words: [
      // Easy
      ['Campfire sing-along', 1], ['Saying grace way too long', 1],
      ['Waking up for camp breakfast', 1], ['Memory verse drill', 1],
      ['Church car wash fundraiser', 1], ['Passing the offering basket', 1],
      ['Youth choir practice', 1], ['Picnic at Munda Wanga', 1],
      ['Playing tag at camp', 1], ['Bible trivia night', 1], ['Sunday best outfit', 1],
      ['Puppet ministry', 1], ['Church potluck after service', 1],
      ['Roasting maize at camp', 1], ['Raising hands in worship', 1],
      ['Baptism Sunday', 1],
      // Medium
      ['Worship band soundcheck', 2], ['Lost cabin keys at camp', 2],
      ['Church bus sing-along', 2], ['Bible quiz buzzer round', 2],
      ['Last slice at the youth potluck', 2], ['Talent show tryouts', 2],
      ['Fundraising vitumbuwa sale', 2], ['Devotion leader with a guitar', 2],
      ["Youth pastor's icebreaker", 2], ['Prayer circle', 2],
      ['Camp cabin prank', 2], ['Speed-memorising a verse', 2],
      ['Packing food parcels for the community', 2],
      ['Announcing the youth camp fundraiser', 2],
      // Hard
      ['Sharing your testimony', 3], ['Leading worship for the first time', 3],
      ['The last day of camp', 3], ['Camp food mystery stew', 3],
      ['The dreaded icebreaker', 3], ['Getting picked for the leadership team', 3],
      ['Camp mud run', 3], ['Community outreach day', 3],
      ['Midnight cabin devotion', 3], ['Speaking in front of the whole church', 3],
    ],
  },
  {
    id: 'bible',
    name: 'Bible Stories',
    emoji: '📖',
    tag: 'Bible stories',
    color: '#8FD3B6',
    blurb: 'From Genesis to the Gospels, acted out Zed style.',
    words: [
      // Easy
      ['Creation', 1], ['Adam naming the animals', 1], ["Noah's ark", 1],
      ['David and Goliath', 1], ['Jonah and the big fish', 1],
      ['Baby Moses in the basket', 1], ['The burning bush', 1],
      ['Walking through the Red Sea', 1], ['The Ten Commandments', 1],
      ['Manna from heaven', 1], ["Daniel in the lions' den", 1],
      ['The Good Shepherd', 1], ['Feeding the 5,000', 1],
      ['Calming the storm', 1], ['Zacchaeus in the tree', 1],
      ['The wise men following the star', 1],
      // Medium
      ["Joseph's colourful coat", 2], ["Joseph interprets Pharaoh's dream", 2],
      ['The walls of Jericho', 2], ["Gideon's small army", 2],
      ["Samson's strength", 2], ['Ruth and Naomi', 2],
      ["Samuel hears God's voice", 2], ['Elijah on Mount Carmel', 2],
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
    blurb: 'Sunday lunch, cousins and the fight for the last piece of chicken.',
    words: [
      // Easy
      ['Sunday lunch after church', 1], ['Family trip to the village', 1],
      ['Walking the dog', 1], ['Sweeping the yard', 1],
      ['Building a pillow fort', 1], ['Board game night', 1],
      ['Looking through old family photos', 1], ['Tidying up before visitors arrive', 1],
      ['Washing the dishes', 1], ['Tucking the kids into bed', 1],
      ['Bedtime story', 1], ['Hanging up the washing', 1],
      ['Grocery shopping at the market', 1], ['Setting the table', 1],
      ["Dad's corny jokes", 1], ['Family movie night', 1],
      // Medium
      ['Backseat driver', 2], ['"Are we there yet?"', 2],
      ['The last piece of chicken standoff', 2], ['Lost the TV remote', 2],
      ['Assembling a new cabinet', 2], ['Family talent show', 2],
      ['"Because I said so"', 2], ['Dad asleep on the couch', 2],
      ['The family group photo', 2], ['Sneaking vegetables to the dog', 2],
      ['Ludo argument at the table', 2], ['Surprise family reunion', 2],
      ['Teaching grandpa to use WhatsApp', 2], ['"Who finished the sugar?"', 2],
      // Hard
      ['Sibling rivalry', 3], ['Middle child energy', 3],
      ['Generation gap', 3], ['Family WhatsApp group drama', 3],
      ['The favourite child', 3], ['Empty nest', 3], ['Family tree', 3],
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
    blurb: 'Silly animals, rainy-season puddles and big feelings for little stars.',
    words: [
      // Easy (18)
      ['Elephant', 1], ['Lion', 1], ['Monkey', 1], ['Zebra', 1],
      ['Frog', 1], ['Dog', 1], ['Cat', 1], ['Chicken', 1], ['Goat', 1],
      ['Robot', 1], ['Toothbrush', 1], ['Popcorn popping', 1], ['Aeroplane', 1],
      ['Bicycle', 1], ['Minibus', 1], ['Growing a sunflower', 1],
      ['Licking an ice cream cone', 1], ['Superhero', 1],
      // Medium (14)
      ['Waking up late for school', 2], ['Dinosaur stomping', 2],
      ['Butterfly leaving its cocoon', 2], ['Freeze dance', 2],
      ['Splashing in a puddle', 2], ['Magician pulling a rabbit from a hat', 2],
      ['Firefighter putting out a fire', 2], ['Dancing like a ballerina', 2],
      ['Tying your shoes', 2], ['Blowing bubbles', 2],
      ['Swinging on a tyre swing', 2], ['Making a toy car from wire', 2],
      ['Carrying too many balloons', 2], ['Walking a naughty puppy', 2],
      // Hard (8)
      ['Thunder and lightning', 3], ['A chameleon changing colour', 3],
      ['The tortoise and the hare', 3], ['A traffic jam on Cairo Road', 3],
      ['Being invisible', 3], ['A rainbow after the rain', 3],
      ['A baobab tree in the wind', 3], ['Shadow puppets on the wall', 3],
    ],
  },
  {
    id: 'office',
    name: 'Office Party',
    emoji: '💼',
    tag: 'Work party',
    color: '#7DD3FC',
    blurb: "Meetings that should've been emails — plus load shedding at 2 p.m.",
    words: [
      // Easy
      ['Making tea for the whole office', 1], ['Typing an email', 1],
      ['Answering the office phone', 1], ['Stapling papers', 1],
      ['Job interview', 1], ['Lunch break', 1], ['PowerPoint presentation', 1],
      ['Chatting by the water dispenser', 1], ['Spilling tea on your shirt', 1],
      ['Printer jam', 1], ['Clocking out at 5 p.m.', 1], ['Small talk in the lift', 1],
      ['Office birthday cake', 1], ['Fixing the photocopier', 1],
      ['Swiping a security badge', 1], ['Carrying too many files into a meeting', 1],
      // Medium
      ['Doom-scrolling in a meeting', 2],
      ['The "quick question" that takes an hour', 2],
      ['Forwarding the wrong attachment', 2], ['Muted on the video call', 2],
      ['"This meeting could\'ve been an email"', 2], ['Micromanaging boss', 2],
      ['Office gossip', 2], ['The last piece of cake in the fridge', 2],
      ['The Friday afternoon meeting', 2], ['The generator runs out of fuel', 2],
      ['Pitching a wild idea', 2], ["Forgetting a colleague's name", 2],
      ['Someone ate my nshima from the fridge', 2],
      ['"Have you tried turning it off and on?"', 2],
      // Hard
      ['Burnout', 3], ['Imposter syndrome', 3], ['Multitasking', 3],
      ['Procrastination', 3], ['Delegating', 3], ['Brainstorming', 3],
      ['Work-life balance', 3], ['Getting promoted', 3],
      ['Load shedding during a deadline', 3], ['Salary negotiation', 3],
    ],
  },
  {
    id: 'dinner',
    name: 'Chisanyama & Chill',
    emoji: '🍗',
    tag: 'Food lovers',
    color: '#B7E36B',
    blurb: 'Nshima, kapenta, chisanyama and everything in between.',
    words: [
      // Easy
      ['Eating nshima with your hands', 1], ['Rolling a ball of nshima', 1],
      ['Eating nshima and kapenta', 1], ['Frying vitumbuwa', 1],
      ['Gulping maheu', 1], ['Grilling meat at a chisanyama', 1],
      ['Cooking chibwabwa', 1], ['Frying kalembula', 1],
      ['Pouring a cold Mosi', 1], ['Eating roasted maize', 1],
      ['Peeling a mango', 1], ['Buying tomatoes at the market', 1],
      ['Stirring the nshima pot', 1], ['Tasting the relish', 1],
      ['Eating chikanda', 1], ['Sharing a bag of groundnuts', 1],
      // Medium
      ['Opening a stubborn jar', 2], ['Cutting onions and crying', 2],
      ['Burnt nshima at the bottom of the pot', 2],
      ['Shaking a Chibuku carton', 2], ['Tasting a dangerously hot chilli', 2],
      ['Tasting munkoyo for the first time', 2],
      ['The last sausage on the braai', 2], ['Haggling over the price of kapenta', 2],
      ['Carrying a heavy bag of mealie meal', 2], ['The three-second rule', 2],
      ['Sneaking leftovers at midnight', 2],
      ['A fancy restaurant with tiny portions', 2],
      ['Melting an ice cream cone in the sun', 2], ['Nshima food coma', 2],
      // Hard
      ['Secret family recipe', 3], ['A chisanyama birthday surprise', 3],
      ['Hangry', 3], ['Picky eater', 3], ['A watched pot never boils', 3],
      ['Comfort food', 3], ['Cooking for the in-laws', 3],
      ['The chisanyama runs out of beef', 3], ['A food critic at a chisanyama', 3],
      ['Cooking nshima for a wedding', 3],
    ],
  },
  {
    id: 'sports',
    name: 'Match Day',
    emoji: '⚽',
    tag: 'Sports fans',
    color: '#FF8F6B',
    blurb: 'Chipolopolo, Copper Queens and last-minute drama.',
    words: [
      // Easy
      ['Scoring a goal', 1], ['Penalty kick', 1], ['Goalkeeper save', 1],
      ['Bicycle kick', 1], ['Lifting the trophy', 1], ['Crossing the finish line', 1],
      ['Push-ups', 1], ['Jump rope', 1], ['Netball shot', 1],
      ['Chipolopolo fan face paint', 1], ['Copper Queens goal celebration', 1],
      ['Blowing a vuvuzela', 1], ['Football header', 1],
      ['Dribbling past a defender', 1], ['Sprinting the 100 metres', 1],
      ['Waving the Zambian flag', 1],
      // Medium
      ['Referee showing a red card', 2], ["The coach's half-time team talk", 2],
      ['Commentating the AFCON final', 2], ["Stoppila Sunzu's winning penalty", 2],
      ["Barbra Banda's Tokyo hat-trick", 2], ['Patson Daka scoring for Zambia', 2],
      ['Copperbelt derby day', 2], ['Penalty shootout nerves', 2],
      ['Fans doing the wave', 2], ['Missing an open goal', 2],
      ['Winning a penalty with a dramatic dive', 2],
      ['Losing a boot mid-match', 2], ['Surrounding the referee', 2],
      ['The keeper fumbles the ball', 2],
      // Hard
      ['Extra time', 3], ['Underdog victory', 3], ['Heartbreak in the final', 3],
      ['Choking under pressure', 3], ['Sportsmanship', 3],
      ['Injury-time winner', 3], ["Zambia's 2012 AFCON miracle", 3],
      ['Last-minute equaliser', 3], ['A VAR check', 3],
      ['Winning the Super League', 3],
    ],
  },
  {
    id: 'screen',
    name: 'Screen Time',
    emoji: '🎬',
    tag: 'Movie night',
    color: '#F6A6C8',
    blurb: 'DStv, Nollywood and Zed telly, acted badly.',
    words: [
      // Easy
      ['The Lion King', 1], ['Black Panther', 1], ['Coming 2 America', 1],
      ['Squid Game', 1], ['Wednesday Addams', 1], ['Stranger Things', 1],
      ['Mr Bean', 1], ['Tom and Jerry', 1], ['Home Alone', 1],
      ['Spider-Man', 1], ['Jurassic Park', 1], ['Kung Fu Panda', 1],
      ['The Gods Must Be Crazy', 1], ['Sarafina!', 1],
      ['Charlie Chaplin', 1], ['Titanic', 1],
      // Medium
      ['Mpali', 2], ['Zuba', 2], ['Nollywood dramatic fall', 2],
      ['Generations cliffhanger', 2], ['A Zee World plot twist', 2],
      ['Money Heist', 2], ['Prison Break', 2],
      ['The Fast and the Furious', 2], ['Mission: Impossible', 2],
      ['James Bond', 2], ['Shaka Zulu', 2],
      ['Fighting over the DStv remote', 2],
      ['DStv signal dies during a cliffhanger', 2], ['The Matrix', 2],
      // Hard
      ['I Am Not a Witch', 3], ['Inception', 3], ['Groundhog Day', 3],
      ['The Truman Show', 3], ['Interstellar', 3], ['Parasite', 3],
      ['The Sixth Sense', 3], ['Queen Sono', 3], ['Blood & Water', 3],
      ['Everything Everywhere All at Once', 3],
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
    color: '#FFD447',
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
