// What the film shows, and when. Times are film frames: 60 a second, 30 to a beat of the music, 120 to a bar.
//
// The phone's place in the picture is a camera: `s` film pixels per point of the app's screen, looking at the height `y` on that screen,
// which stands at the height `a` in the picture; `x` moves the phone sideways, `turn` and `tilt` rotate it, `dim` darkens it.
const WIDE = { s: 1.6, y: 437, a: 1167 }; // the whole phone, under the words

/* exported FILM */
const FILM = {
  length: 3720,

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

if (typeof module !== 'undefined') module.exports = { FILM };
