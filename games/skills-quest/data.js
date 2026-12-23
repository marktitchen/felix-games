// Everything the quest asks and says. Lines in quotes are recorded: after changing one, run build-voice.js.
// Each area has 8 steps. Steps 1-2 suit Reception, 3-4 Year 1, 5-6 Year 2, 7-8 Year 3 and up.
// Questions made fresh by the page (patterns, shapes, memory, eyes) live in index.html; the fixed ones are below.
// In a fixed question the FIRST option is the right one; the page shuffles them.
// opts: pictures or numbers. fish: coloured fish. boxes: treasure boxes "colour symbol". show: what is on the stage.
const AREAS = [
 { id: 'patterns', name: 'Patterns', who: 'octopus', what: 'Spotting a rule in pictures and working out what comes next. It needs no words or numbers.',
   hello: 'Hello Felix! I am Octopus. Can you work out what comes next?',
   steps: ['Two things taking turns', 'A pattern of two or three things that repeats', 'Something that grows or turns each time', 'A small grid where one thing changes', 'A small grid where two things change', 'A big grid with a rule across and a rule down', 'A big grid with three rules at once', 'A grid where two pictures combine to make the third'],
   up: 'Make patterns for each other with beads, LEGO or fruit, and let him set the tricky ones.', down: 'Build repeating patterns together with LEGO or beads, and say them aloud: "red, blue, blue, red, blue, blue".', game: 'marble' },
 { id: 'shapes', name: 'Shapes in his head', who: 'crab', what: 'Turning, flipping and fitting shapes without touching them.',
   hello: 'Hello Felix! I am Crab. I love shapes. Can you help me with these?',
   steps: ['Finding the same shape', 'Finding the missing piece', 'Finding a shape after it has been turned', 'Finding the mirror picture', 'Telling a turned shape from a flipped one', 'Working out folded paper with holes', 'Bigger shapes turned to odd angles', 'Paper folded twice'],
   up: 'Try tangrams, bigger jigsaws and LEGO sets built from the picture alone.', down: 'Jigsaws, tangrams and copying a small LEGO model all build this. Turning a piece by hand first is fine.', game: 'blocks' },
 { id: 'memory', name: 'Memory', who: 'jelly', what: 'Holding a list of places in mind and repeating it in order.',
   hello: 'Hello Felix! I am Jellyfish. Watch the shells light up, then tap them in the same order.',
   steps: ['2 in a row', '3 in a row', '4 in a row', '5 in a row', '6 in a row', '7 in a row', '8 in a row', '9 in a row'],
   up: 'Play "I went to the shop and bought…" and see how long the list gets.', down: 'Play pairs, or "I went to the shop and bought…", for a few minutes at a time. Give him instructions in ones and twos.', game: 'piano' },
 { id: 'numbers', name: 'Numbers', who: 'puffer', what: 'Counting, adding, taking away, sharing and times tables.',
   hello: 'Hello Felix! I am Pufferfish. I puff up when I hear numbers. Ready?',
   steps: ['Counting to 10', 'Adding a few more', 'Adding and taking away past 10', 'Making 20 and doubling', 'Adding two-digit numbers and counting in fives', 'Harder two-digit sums and halves', 'Times tables and sharing', 'Two-step problems'],
   up: 'Give him real sums: change at the shop, sharing out food, minutes until tea.', down: 'Count real things together, and play board games with two dice so adding comes up by itself.', game: 'island' },
 { id: 'words', name: 'Words', who: 'whale', what: 'How many words he understands when he hears them. No reading.',
   hello: 'Hello Felix! I am Whale. Listen carefully, then tap the right picture.',
   steps: ['Everyday words', 'Groups of things, like vehicles', 'Wider words, like reptile', 'Describing words, like prickly', 'Harder words, like fragile', 'Grown-up words, like astonished', 'Special words, like amphibian', 'Rare words, like invertebrate'],
   up: 'Read him longer chapter books and fact books, and stop on the unusual words.', down: 'Read to him every day, and explain a couple of new words each time. Use them again later that day.', game: '' },
 { id: 'thinking', name: 'Working things out', who: 'turtle', what: 'Listening to clues and using them to reach an answer.',
   hello: 'Hello Felix! I am Turtle. I like to think slowly. Listen to all of the clues.',
   steps: ['Finding the odd one out', 'A trickier odd one out', 'Finding what goes together', 'Putting two clues together', 'Clues in a muddled order', 'Three clues at once', 'Queues, races and balancing', 'Puzzles where someone is fibbing'],
   up: 'Try riddles, Guess Who, draughts and chess.', down: 'Play Guess Who and "I am thinking of an animal". Ask "how did you know?" when he gets one right.', game: 'submarine' },
 { id: 'sounds', name: 'Sounds and first reading', who: 'seahorse', what: 'Hearing the sounds inside words, then reading words for himself.',
   hello: 'Hello Felix! I am Seahorse. Listen to the sounds, then tap the right picture.',
   steps: ['Hearing first sounds and rhymes', 'Joining sounds into a word', 'Reading short words, like sun', 'Reading words with letter teams, like ship', 'Taking a sound off a word', 'Reading harder words, like snake', 'Reading a short sentence', 'Reading a longer sentence'],
   up: 'Let him read short, easy books to you, a page each.', down: 'Practise a few letter sounds each day, then sound out short words together.', game: 'phonics' },
 { id: 'eyes', name: 'Sharp eyes', who: 'star', what: 'Searching carefully and noticing small differences before time runs out.',
   hello: 'Hello Felix! I am Starfish. One fish is different from all the others. Can you find it?',
   steps: ['4 fish, a different colour', '8 fish, one facing the other way', '12 fish, one with no stripes', '16 fish, one with a different tail', '20 fish, one with fewer stripes', '24 fish, one with a fin missing', '30 fish, one that is sad', '35 fish, one with its eye shut'],
   up: 'Try Where\'s Wally and harder spot the difference books.', down: 'Spot the difference and Where\'s Wally are good practice. Show him how to look along one row at a time.', game: '' }
];
const LINES = {
 next: 'What comes next?', gap: 'Which one goes in the empty space?',
 same: 'Can you find the same shape?', hole: 'Which piece fits in the hole?', turn: 'Which one is the same shape, just turned around?',
 mirror: 'What would this look like in the mirror?', fold: 'The paper is folded, then holes are cut in it. What will it look like when it is opened out?',
 watch: 'Watch.', go: 'Your turn.', read: 'Read the word, then tap the picture.', readLong: 'Read this, then tap the picture.', odd: 'Which one is the odd one out?',
 different: 'Which fish is different?',
 start: 'If you do not know, that is fine. Just tap the question mark.',
 menu: 'Pick a sea friend to play with.', got: 'You already have this pearl. Pick another friend.',
 pearl: 'You finished! Here is your pearl.', all: 'You have found all eight pearls. Well done Felix!'
};
const CHEERS = ['Good, next one.', 'Thank you! Here is another.', 'You are working hard.', 'Keep going!'];
const q = (say, opts, more) => ({ say, opts, ...more });
const FIXED = {
 numbers: [
  [q('How many fish can you see?', [7, 6, 8, 5], { show: { many: ['🐟', 7] } }), q('How many crabs can you see?', [9, 8, 10, 7], { show: { many: ['🦀', 9] } }), q('How many shells can you see?', [6, 5, 7, 9], { show: { many: ['🐚', 6] } })],
  [q('There are 4 crabs. 3 more come along. How many crabs are there now?', [7, 6, 8, 1], { show: { sum: ['🦀', 4, 3] } }), q('There are 5 fish. 4 more swim up. How many fish are there now?', [9, 8, 10, 1], { show: { sum: ['🐟', 5, 4] } }), q('There are 2 shells. 6 more wash up. How many shells are there now?', [8, 7, 9, 4], { show: { sum: ['🐚', 2, 6] } })],
  [q('What is 7 add 5?', [12, 11, 13, 2], { show: { text: '7 + 5' } }), q('What is 12 take away 4?', [8, 7, 9, 16], { show: { text: '12 − 4' } }), q('What number comes straight after 29?', [30, 28, 20, 31], { show: { text: '29, ?' } })],
  [q('13 add something makes 20. What is the missing number?', [7, 6, 8, 33], { show: { text: '13 + ? = 20' } }), q('What is double 8?', [16, 14, 18, 10], { show: { text: '8 + 8' } }), q('What is 16 take away 9?', [7, 6, 8, 25], { show: { text: '16 − 9' } })],
  [q('What is 23 add 14?', [37, 36, 27, 47], { show: { text: '23 + 14' } }), q('One starfish has 5 arms. How many arms do 4 starfish have?', [20, 9, 15, 25], { show: { text: '⭐ ⭐ ⭐ ⭐' } }), q('What is 48 take away 20?', [28, 46, 38, 68], { show: { text: '48 − 20' } })],
  [q('What is 47 add 25?', [72, 62, 612, 71], { show: { text: '47 + 25' } }), q('What is half of 30?', [15, 10, 60, 20], { show: { text: 'half of 30' } }), q('What is 52 take away 27?', [25, 35, 24, 79], { show: { text: '52 − 27' } })],
  [q('There are 6 boats with 4 people in each one. How many people is that?', [24, 10, 20, 28], { show: { text: '⛵ ⛵ ⛵ ⛵ ⛵ ⛵' } }), q('3 pirates share 24 coins fairly. How many coins does each pirate get?', [8, 6, 21, 9], { show: { text: '24 ÷ 3' } }), q('What is 7 times 8?', [56, 15, 54, 63], { show: { text: '7 × 8' } })],
  [q('5 boats carry 6 people each. Then 7 people get off. How many people are left?', [23, 30, 4, 37], { show: { text: '⛵ ⛵ ⛵ ⛵ ⛵' } }), q('A shell costs 35 pence. I buy two and pay with one pound. How much change do I get, in pence?', [30, 65, 70, 40], { show: { text: '🐚 🐚' } }), q('I think of a number. I double it, then add 5, and I get 21. What was my number?', [8, 16, 13, 11], { show: { text: '? → 21' } })]
 ],
 words: [
  [q('Tap the one you wear on your head.', ['🎩', '👟', '🧤', '🧦']), q('Tap the one you can eat.', ['🍞', '🪑', '⚽', '🔑']), q('Tap the one that tells the time.', ['⏰', '🔑', '☂️', '🧸'])],
  [q('Tap the vehicle.', ['🚌', '🍎', '🐶', '🌳']), q('Tap the insect.', ['🐝', '🐶', '🐟', '🐔']), q('Tap the furniture.', ['🪑', '⚽', '🍌', '👟'])],
  [q('Tap the musical instrument.', ['🎻', '🔨', '✏️', '⚽']), q('Tap the reptile.', ['🐊', '🐘', '🐔', '🐝']), q('Tap the vegetable.', ['🥕', '🍓', '🍞', '🍰'])],
  [q('Which one would you use to measure something?', ['📏', '✂️', '🖍️', '🔔']), q('Which one is prickly?', ['🌵', '🎈', '🧸', '🍌']), q('Which bird cannot fly?', ['🐧', '🦅', '🦉', '🦆'])],
  [q('Which one is nocturnal?', ['🦉', '🐔', '🐄', '🦋']), q('Which one is fragile?', ['🥚', '🔨', '⚓', '🧱']), q('Which animal is a herbivore?', ['🐄', '🦈', '🐊', '🦁'])],
  [q('Which face looks astonished?', ['😲', '😴', '😡', '😢']), q('Which one is extinct?', ['🦖', '🐘', '🐢', '🐧']), q('Which one is a mammal?', ['🐬', '🐟', '🐙', '🦀'])],
  [q('Which one is an amphibian?', ['🐸', '🐍', '🐟', '🦀']), q('Which one helps you to navigate?', ['🧭', '⏰', '🔨', '🎈']), q('Which one is a percussion instrument?', ['🥁', '🎻', '🎺', '🎸'])],
  [q('Which one is an invertebrate?', ['🐙', '🐟', '🐸', '🐧']), q('Which one would an astronomer use?', ['🔭', '🔬', '🔨', '📏']), q('Which one is a marsupial?', ['🦘', '🐒', '🐇', '🐘'])]
 ],
 thinking: [
  [q(LINES.odd, ['🚗', '🍎', '🍌', '🍓'], { why: 'three fruits and a car' }), q(LINES.odd, ['👟', '🐶', '🐱', '🐮'], { why: 'three animals and a shoe' }), q(LINES.odd, ['🍕', '🚌', '🚗', '🚲'], { why: 'three vehicles and a pizza' })],
  [q(LINES.odd, ['🐘', '🐟', '🐙', '🦈'], { why: 'three sea animals and an elephant' }), q(LINES.odd, ['🍞', '👟', '🧤', '🎩'], { why: 'three things to wear and some bread' }), q(LINES.odd, ['🚗', '✈️', '🚁', '🐦'], { why: 'three things that fly and a car' })],
  [q('A bee makes honey. What does a cow make?', ['🥛', '🥚', '🍯', '🍞']), q('Gloves go on your hands. What goes on your feet?', ['🧦', '🧤', '🎩', '👓']), q('A puppy grows into a dog. What does a chick grow into?', ['🐔', '🦆', '🐶', '🥚'])],
  [q('The red fish is faster than the blue fish. The blue fish is faster than the green fish. Who is the slowest?', ['green', 'red', 'blue'], { fish: 1 }), q('The treasure is in a blue box. The box does not have a star on it. Tap the box with the treasure.', ['blue moon', 'blue star', 'red moon', 'red star'], { boxes: 1 }), q('Yellow fish is older than green fish. Green fish is older than red fish. Who is the oldest?', ['yellow', 'green', 'red'], { fish: 1 })],
  [q('The green fish is bigger than the red fish. The blue fish is bigger than the green fish. Who is the biggest?', ['blue', 'green', 'red'], { fish: 1 }), q('The treasure is not in a red box, and it is not in a box with a star. Where is it?', ['yellow moon', 'yellow star', 'red moon', 'red star'], { boxes: 1 }), q('Red fish finished after blue fish. Yellow fish finished before blue fish. Who came last?', ['red', 'blue', 'yellow'], { fish: 1 })],
  [q('The box is not blue. It does not have a heart on it. If the box is red, it has a moon on it. Which box is it?', ['red moon', 'red star', 'red heart', 'yellow heart', 'blue moon', 'blue star'], { boxes: 1 }), q('The box is green or yellow. It does not have a star on it. It is not the yellow box with the moon. Which box is it?', ['green heart', 'green star', 'yellow moon', 'yellow star', 'red heart', 'blue moon'], { boxes: 1 }), q('Blue is taller than red. Green is shorter than red. Yellow is taller than blue. Who is the second tallest?', ['blue', 'yellow', 'red', 'green'], { fish: 1 })],
  [q('Four fish had a race. Red beat blue. Green beat red. Yellow came after blue. Who came second?', ['red', 'green', 'blue', 'yellow'], { fish: 1 }), q('One crab weighs the same as two fish. One fish weighs the same as three snails. How many snails weigh the same as one crab?', [6, 5, 3, 2], { show: { text: '🦀 = 🐟 🐟\n🐟 = 🐌 🐌 🐌' } }), q('Four fish are in a queue. Blue is last. Red is in front of yellow, but red is not first. Who is first?', ['green', 'red', 'yellow', 'blue'], { fish: 1 })],
  [q('One of these fish took the pearl. Red says, blue took it. Blue says, I did not take it. Green says, I did not take it. Only one of them is telling the truth. Who took the pearl?', ['green', 'red', 'blue'], { fish: 1 }), q('Red is twice as old as blue. Blue is three years older than green. Green is two. How old is red?', [10, 5, 7, 8], { fish: 0, show: { fish: ['red', 'blue', 'green'] } }), q('Each box has the wrong picture on it. The heart is in the green box. Which box is the moon in?', ['blue heart', 'red moon', 'green star'], { boxes: 1 })]
 ],
 sounds: [
  [q('Fish, sock, apple, dog. Which one starts with the same sound as sun?', ['🧦', '🐟', '🍎', '🐶']), q('Tree, boat, hat, star. Which one rhymes with goat?', ['⛵', '🌳', '🎩', '⭐']), q('Bee, moon, key, cat. Which one starts with the same sound as mouse?', ['🌙', '🐝', '🔑', '🐱'])],
  [q('Listen to the sounds. What word do they make?', ['🧢', '🐱', '🚗', '🥤'], { blend: ['k', 'a', 'p'], word: 'cap' }), q('Listen to the sounds. What word do they make?', ['🐟', '🦊', '🚢', '🦶'], { blend: ['f', 'i', 'sh'], word: 'fish' }), q('Listen to the sounds. What word do they make?', ['🐸', '🐟', '🐶', '🌹'], { blend: ['f', 'r', 'o', 'g'], word: 'frog' })],
  [q(LINES.read, ['☀️', '🧦', '🐍', '🚌'], { read: 'sun' }), q(LINES.read, ['🐶', '🦆', '🚪', '🐸'], { read: 'dog' }), q(LINES.read, ['🐷', '🖊️', '🐱', '🍐'], { read: 'pig' })],
  [q(LINES.read, ['🚢', '🐑', '🦈', '🐟'], { read: 'ship' }), q(LINES.read, ['🌙', '🐭', '🐮', '⭐'], { read: 'moon' }), q(LINES.read, ['🌧️', '🚂', '🌹', '🚀'], { read: 'rain' })],
  [q('Take the first sound off the word clock. Which picture is left?', ['🔒', '⏰', '🧦', '🪨']), q('Take the first sound off the word train. Which picture is left?', ['🌧️', '🚂', '🌳', '🐍']), q('Take the first sound off the word scar. Which picture is left?', ['🚗', '⭐', '🐱', '🔑'])],
  [q(LINES.read, ['🐍', '🐌', '🦈', '🎂'], { read: 'snake' }), q(LINES.read, ['🧀', '🍒', '🪑', '🐔'], { read: 'cheese' }), q(LINES.read, ['🚀', '🤖', '🐇', '🌧️'], { read: 'rocket' })],
  [q(LINES.readLong, ['🦆', '🐶', '🐢', '🚢'], { read: 'It can swim and it says quack.' }), q(LINES.readLong, ['🌙', '☀️', '⭐', '🔦'], { read: 'You see one big one in the sky at night.' }), q(LINES.readLong, ['☂️', '🧦', '🪣', '🎩'], { read: 'Hold it up to keep dry in the rain.' })],
  [q(LINES.readLong, ['🐙', '🕷️', '🦀', '🐟'], { read: 'This creature has eight arms and lives under the sea.' }), q(LINES.readLong, ['🐪', '🐻‍❄️', '🐧', '🐘'], { read: 'This animal can walk through hot deserts for days without drinking.' }), q(LINES.readLong, ['🔥', '🧊', '🔦', '💧'], { read: 'It gives you light and warmth, but it is dangerous to touch.' })]
 ]
};
if (typeof module !== 'undefined') module.exports = { AREAS, LINES, CHEERS, FIXED };
