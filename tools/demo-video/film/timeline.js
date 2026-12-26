// What the film shows, and when. Times are film frames: 60 a second, 30 to a beat of the music, 120 to a bar.
//
// The phone's place in the picture is a camera: `s` film pixels per point of the app's screen, looking at the height `y` on that screen,
// which stands at the height `a` in the picture; `x` moves the phone sideways, `turn` and `tilt` rotate it, `dim` darkens it.
const WIDE = { s: 1.6, y: 437, a: 1167 }; // the whole phone, under the words

const SHORT = {
  length: 3720,
  // where make.js cuts the film into parts to draw them side by side: in the middle of a move, never on a still picture
  cuts: [0, 420, 780, 1130, 1465, 1700, 1910, 2250, 2510, 2760, 3110, 3380, 3720],

  // which footage each phone shows: from film frame `at`, the clip's frame `from` onwards (its last frame stays)
  phones: {
    a: [
      { at: 0, clip: 'intro', from: 5 },
      { at: 240, clip: 'browse' },
      { at: 600, clip: 'stage' },
      { at: 960, clip: 'score' },
      { at: 1560, clip: 'progress' },
    ],
    b: [{ at: 1900, clip: 'coach', hold: 20 }],
    c: [
      { at: 2500, clip: 'plan', hold: 20 },
      { at: 2760, clip: 'day1' }, { at: 2775, clip: 'day2' }, { at: 2790, clip: 'day3' }, { at: 2805, clip: 'day4' }, { at: 2820, clip: 'day5' }, { at: 2835, clip: 'day6' },
      { at: 2850, clip: 'advice' },
    ],
    d: [{ at: 3080, clip: 'history', hold: 50 }],
    e: [{ at: 3080, clip: 'library', hold: 176 }],
    f: [{ at: 3200, clip: 'stage', still: true }],
  },

  // the camera on each phone: at frame `f` it has arrived; `ease` says how it got there (inOut unless told otherwise)
  camera: {
    a: [
      { f: 0, s: 3.02, y: 437, a: 960 },
      { f: 112, s: 3.12, y: 437, a: 960, ease: 'linear' },
      { f: 204, ...WIDE },
      { f: 272, s: 1.63, y: 437, a: 1167, ease: 'linear' },
      { f: 330, s: 2.28, y: 390, a: 1167 },
      { f: 566, s: 2.33, y: 390, a: 1167, ease: 'linear' },
      { f: 626, s: 2.78, y: 500, a: 1167 },
      { f: 744, s: 2.85, y: 500, a: 1167, ease: 'linear' },
      { f: 806, s: 2.24, y: 398, a: 1167 },
      { f: 934, s: 2.27, y: 398, a: 1167, ease: 'linear' },
      { f: 992, s: 2.3, y: 545, a: 1167 },
      { f: 1108, s: 2.33, y: 545, a: 1167, ease: 'linear' },
      { f: 1168, s: 2.56, y: 432, a: 1167 },
      { f: 1314, s: 2.61, y: 432, a: 1167, ease: 'linear' },
      { f: 1362, s: 2.72, y: 566, a: 1167 },
      { f: 1436, s: 2.75, y: 566, a: 1167, ease: 'linear' },
      { f: 1488, s: 2.6, y: 340, a: 1167 },
      { f: 1590, s: 2.63, y: 340, a: 1167, ease: 'linear' },
      { f: 1640, s: 2.34, y: 545, a: 1167 },
      { f: 1652, s: 2.34, y: 545, a: 1167, ease: 'linear' },
      { f: 1688, s: 2.4, y: 398, a: 1167 },
      { f: 1694, s: 2.4, y: 398, a: 1167, ease: 'linear' },
      { f: 1744, s: 2.7, y: 536, a: 1167 },
      { f: 1888, s: 2.78, y: 536, a: 1167, ease: 'linear' },
      { f: 1932, s: 1.55, y: 437, a: 1167, x: -1120, turn: 38 },
    ],
    b: [
      { f: 1888, s: 1.55, y: 437, a: 1167, x: 1120, turn: -38 },
      { f: 1932, ...WIDE },
      { f: 1938, ...WIDE },
      { f: 1984, s: 2.26, y: 506, a: 1167 },
      { f: 2086, s: 2.3, y: 506, a: 1167, ease: 'linear' },
      { f: 2140, s: 2.36, y: 384, a: 1167 },
      { f: 2216, s: 2.39, y: 384, a: 1167, ease: 'linear' },
      { f: 2276, s: 2.6, y: 346, a: 1167 },
      { f: 2488, s: 2.66, y: 346, a: 1167, ease: 'linear' },
      { f: 2532, s: 1.55, y: 437, a: 1167, x: -1120, turn: 38 },
    ],
    c: [
      { f: 2488, s: 1.55, y: 437, a: 1167, x: 1120, turn: -38 },
      { f: 2532, ...WIDE },
      { f: 2538, ...WIDE },
      { f: 2578, s: 2.26, y: 390, a: 1167 },
      { f: 2854, s: 2.3, y: 390, a: 1167, ease: 'linear' },
      { f: 2894, s: 2.3, y: 430, a: 1167 },
      { f: 2916, s: 2.3, y: 430, a: 1167, ease: 'linear' },
      { f: 2962, s: 2.3, y: 384, a: 1167 },
      { f: 3086, s: 2.34, y: 384, a: 1167, ease: 'linear' },
      { f: 3140, s: 1.42, y: 437, a: 1167, x: -640, turn: 30, dim: 0.45 },
      { f: 3226, s: 1.42, y: 437, a: 1167, x: -640, turn: 30, dim: 0.45 },
      { f: 3270, s: 1.3, y: 437, a: 1167, x: -1300, turn: 38, dim: 0.8 },
    ],
    d: [
      { f: 3086, s: 1.42, y: 437, a: 1167, x: 1240, turn: -34, dim: 0.5 },
      { f: 3140, s: 1.62, y: 437, a: 1167, x: 0, turn: 0, dim: 0 },
      { f: 3222, s: 1.64, y: 437, a: 1167, x: 0, turn: 0, dim: 0, ease: 'linear' },
      { f: 3268, s: 1.42, y: 437, a: 1167, x: -640, turn: 30, dim: 0.45 },
    ],
    e: [
      { f: 3086, s: 1.3, y: 437, a: 1167, x: 1840, turn: -38, dim: 0.8 },
      { f: 3140, s: 1.42, y: 437, a: 1167, x: 640, turn: -30, dim: 0.45 },
      { f: 3222, s: 1.42, y: 437, a: 1167, x: 640, turn: -30, dim: 0.45, ease: 'linear' },
      { f: 3268, s: 1.62, y: 437, a: 1167, x: 0, turn: 0, dim: 0 },
      { f: 3350, s: 1.64, y: 437, a: 1167, x: 0, turn: 0, dim: 0, ease: 'linear' },
    ],
    f: [
      { f: 3222, s: 1.3, y: 437, a: 1167, x: 1300, turn: -38, dim: 0.8 },
      { f: 3268, s: 1.42, y: 437, a: 1167, x: 640, turn: -30, dim: 0.45 },
    ],
  },
  // when each phone is in the picture
  shown: { a: [0, 1932], b: [1888, 2532], c: [2488, 3270], d: [3086, 3400], e: [3086, 3400], f: [3222, 3400] },
  phonesLeave: [3340, 3386],

  // the words
  captions: [
    { at: [200, 594], eyebrow: 'Train', lines: ['All your training', 'in one place'], sub: '140 skills, drills, tests and classifiers' },
    { at: [606, 954], eyebrow: 'Set up', lines: ['63 classifiers, each', 'with a setup drawing'], sub: 'Plus the start position, procedure and loadout' },
    { at: [966, 1554], eyebrow: 'Score', lines: ['Tap your hits.', 'The app does the math.'], sub: 'Points and hit factor, as you tap' },
    { at: [1566, 1902], eyebrow: 'Progress', lines: ['See your class,', 'run after run'], sub: 'Every run you save adds a dot' },
    { at: [1922, 2502], eyebrow: 'Coaching', lines: ['Your hits show', 'what to work on'], sub: 'What the pattern usually means, and what to try' },
    { at: [2522, 2850], eyebrow: 'Range plans', lines: ['Plan at home,', 'shoot in order'], sub: 'Ready-made plans, or build your own' },
    { at: [2862, 3098], eyebrow: 'Range plans', lines: ['Get coaching', 'for next time'], sub: 'What the results show, and what to train next' },
    { at: [3118, 3344], eyebrow: 'History and resources', lines: ['Every result saved.', 'Targets to print.'], sub: 'Kept on your phone. Opens with no signal.' },
  ],

  // the rest of the screen darkens around these places (points on the app's screen: left, top, width, height); with more than one, the
  // light glides to the next at its frame
  spots: [
    { phone: 'a', at: [1342, 1436], boxes: [[0, 26, 684, 350, 33]] }, // the points and the hit factor
    { phone: 'a', at: [1500, 1566], boxes: [[0, 26, 382, 350, 62]] }, // the percent and the class
    { phone: 'b', at: [2296, 2486], boxes: [[0, 38, 308, 326, 66], [2380, 38, 372, 326, 152]] }, // what it usually means, then what to try
  ],
  // a ring around the newest dot on the chart
  pulses: [{ phone: 'a', at: 1756, x: 336.5, y: 342, times: 4 }],

  outro: { at: 3372, target: 3390, name: 3480, line: 3510, fade: [3672, 3714] },
};

// The longer film (81 seconds): the same one with three more scenes, 19 seconds in all. What follows each of them comes that much later: phone
// a's part from the twelfth hit on by HOLD, phone b by TEST, the rest by RANGE.
const HOLD = 180; // the last hit by press and hold, inside the scoring
const TEST = HOLD + 660; // phone g, before the coaching: a pass/fail standard
const RANGE = TEST + 300; // phone h, before the range plans: what you have at the range
const moved = (moment, by) => (typeof moment === 'number' ? moment + by : moment.map((frame) => frame + by));
const later = (list, by) => list.map((item) => ({
  ...item,
  ...('f' in item ? { f: item.f + by } : { at: moved(item.at, by) }),
  ...(item.boxes ? { boxes: item.boxes.map(([frame, ...box]) => [frame && frame + by, ...box]) } : {}), // (the frame a light glides to its next box)
}));
const from = (list, frame) => list.filter((item) => (item.f ?? [item.at].flat()[0]) >= frame);
const until = (list, frame) => list.filter((item) => (item.f ?? [item.at].flat()[0]) < frame);

const LONG = {
  length: SHORT.length + RANGE,
  crf: 21.5, // squeezed a little harder than the first, to come out as large: the page takes files up to 32 MB
  cuts: [0, 420, 780, 1130, 1330, 1645, 1880, 2090, 2568, 2750, 3090, 3350, 3650, 3900, 4250, 4520, 4860],
  phones: {
    a: [...until(SHORT.phones.a, 960), { at: 960, clip: 'scoreHold' }, { at: 1740, clip: 'progressHold' }],
    g: [{ at: 2080, clip: 'standard', hold: 20 }],
    b: later(SHORT.phones.b, TEST),
    h: [{ at: 3340, clip: 'range', hold: 20 }],
    ...Object.fromEntries(['c', 'd', 'e', 'f'].map((name) => [name, later(SHORT.phones[name], RANGE)])),
  },
  camera: {
    a: [
      ...until(SHORT.camera.a, 1314),
      { f: 1306, s: 2.61, y: 432, a: 1167, ease: 'linear' },
      { f: 1358, s: 4, y: 331.5, a: 1167 }, // the target alone fills the picture: closer or farther, the page's words would be cut in half
      { f: 1500, s: 4.06, y: 331.5, a: 1167, ease: 'linear' },
      { f: 1548, s: 2.72, y: 566, a: 1167 },
      ...later(from(SHORT.camera.a, 1436), HOLD),
    ],
    g: [
      { f: 2068, s: 1.55, y: 437, a: 1167, x: 1120, turn: -38 },
      { f: 2112, ...WIDE },
      { f: 2114, ...WIDE },
      { f: 2158, s: 2.28, y: 556, a: 1167 },
      { f: 2544, s: 2.36, y: 556, a: 1167, ease: 'linear' },
      { f: 2592, s: 2.6, y: 340, a: 1167 }, // as on the class, in the scoring
      { f: 2728, s: 2.65, y: 340, a: 1167, ease: 'linear' },
      { f: 2772, s: 1.55, y: 437, a: 1167, x: -1120, turn: 38 },
    ],
    b: later(SHORT.camera.b, TEST),
    h: [
      { f: 3328, s: 1.55, y: 437, a: 1167, x: 1120, turn: -38 },
      { f: 3372, ...WIDE },
      { f: 3374, ...WIDE },
      { f: 3418, s: 2.3, y: 575, a: 1167 },
      { f: 3486, s: 2.33, y: 575, a: 1167, ease: 'linear' },
      { f: 3544, s: 2.58, y: 612, a: 1167 },
      { f: 3628, s: 2.63, y: 612, a: 1167, ease: 'linear' },
      { f: 3672, s: 1.55, y: 437, a: 1167, x: -1120, turn: 38 },
    ],
    ...Object.fromEntries(['c', 'd', 'e', 'f'].map((name) => [name, later(SHORT.camera[name], RANGE)])),
  },
  shown: { a: [0, 2112], g: [2068, 2772], b: moved(SHORT.shown.b, TEST), h: [3328, 3672], ...Object.fromEntries(['c', 'd', 'e', 'f'].map((name) => [name, moved(SHORT.shown[name], RANGE)])) },
  phonesLeave: moved(SHORT.phonesLeave, RANGE),

  captions: [
    ...until(SHORT.captions, 966),
    { ...SHORT.captions[2], at: [966, 1312] },
    { at: [1322, 1508], eyebrow: 'Score', lines: ['Close to a line?', 'Press and hold.'], sub: 'The magnifier shows what the hit scores' },
    { at: [1518, 1734], eyebrow: 'Score', lines: ['Points, hit factor', 'and your class'], sub: 'On a classifier, as you tap your hits' },
    ...later([SHORT.captions[3]], HOLD),
    // (about the one on the screen: of the 14 standards only six go by a time limit for each string)
    { at: [2102, 2742], eyebrow: 'Standards', lines: ['Six strings.', 'Pass every one.'], sub: 'In this standard, each string has a time limit' },
    ...later([SHORT.captions[4]], TEST),
    { at: [3362, 3642], eyebrow: 'Range plans', lines: ['Enter what you have.', 'See what fits.'], sub: 'Targets, ammo, distance and range rules' },
    ...later(from(SHORT.captions, 2522), RANGE),
  ],
  spots: [
    { ...SHORT.spots[0], at: [1528, 1616] },
    ...later([SHORT.spots[1]], HOLD),
    { phone: 'g', at: [2262, 2336], boxes: [[0, 28, 673, 346, 32]] }, // a string passed
    { phone: 'g', at: [2470, 2546], boxes: [[0, 28, 504, 346, 32]] }, // the one over its par time
    { phone: 'g', at: [2590, 2738], boxes: [[0, 30, 196, 342, 168]] }, // the standard's results
    ...later([SHORT.spots[2]], TEST),
    { phone: 'h', at: [3550, 3638], boxes: [[0, 84, 712, 234, 40]] }, // how many entries fit
  ],
  pulses: later(SHORT.pulses, HOLD),
  outro: Object.fromEntries(Object.entries(SHORT.outro).map(([name, moment]) => [name, moved(moment, RANGE)])),
};

// FILM=long before a command makes the longer one; without it, the first
/* exported FILM */
const FILM = { short: SHORT, long: LONG }[typeof window === 'undefined' ? process.env.FILM ?? 'short' : window.FOOTAGE.film];

if (typeof module !== 'undefined') module.exports = { FILM };
