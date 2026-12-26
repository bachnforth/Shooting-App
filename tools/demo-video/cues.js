// The moments the sound follows, from the film's own timeline and the recorded taps: node tools/demo-video/cues.js <footage folder> > cues.json
const fs = require('fs');
const path = require('path');
const { FILM } = require('./film/timeline.js');

const footage = process.argv[2];
const clips = Object.values(FILM.phones).flatMap((reel) => reel.filter((part) => !part.still).map((part) => (
  { ...JSON.parse(fs.readFileSync(path.join(footage, `${part.clip}.json`), 'utf8')), start: part.at + (part.hold ?? 0) - (part.from ?? 0) })));
// (a finger that stays down is a tap when it comes down and a hit when it lets go)
const taps = clips.flatMap(({ start, events }) => events.flatMap(({ frame, kind, x, until, path: way }) => (kind === 'hold'
  ? [{ frame: start + frame, kind: 'tap', x }, { frame: start + until, kind: 'hit', x: way[way.length - 1][1] }] : [{ frame: start + frame, kind, x }]))).sort((one, two) => one.frame - two.frame);
const marks = Object.assign({}, ...clips.map(({ start, marks: named }) => Object.fromEntries(Object.entries(named).map(([name, frame]) => [name, start + frame]))));

// a phone sliding out while the next slides in
const swaps = [];
for (const keys of Object.values(FILM.camera)) keys.forEach((key, index) => { const last = keys[index - 1]; if (last && Math.abs((key.x ?? 0) - (last.x ?? 0)) > 400 && !swaps.some((swap) => Math.abs(swap.from - last.f) < 30)) swaps.push({ from: last.f, to: key.f }); });

process.stdout.write(JSON.stringify({
  length: FILM.length,
  taps,
  marks,
  swaps: swaps.sort((one, two) => one.from - two.from),
  spots: FILM.spots.map((spot) => spot.at[0]),
  pulses: FILM.pulses.map((pulse) => pulse.at),
  days: FILM.phones.c.filter((part) => /^day/.test(part.clip)).map((part) => part.at),
  outro: FILM.outro,
}, null, 1));
