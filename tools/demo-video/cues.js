// The moments the sound follows, from the film's own timeline and the recorded taps: node tools/demo-video/cues.js <footage folder> > cues.json
const fs = require('fs');
const path = require('path');
const { FILM } = require('./film/timeline.js');

const footage = process.argv[2];
const taps = Object.values(FILM.phones).flatMap((reel) => reel.filter((part) => !part.still).flatMap((part) => {
  const clip = JSON.parse(fs.readFileSync(path.join(footage, `${part.clip}.json`), 'utf8'));
  return clip.events.map((event) => ({ frame: part.at + (part.hold ?? 0) + event.frame - (part.from ?? 0), kind: event.kind, x: event.x }));
})).sort((one, two) => one.frame - two.frame);

// a phone sliding out while the next slides in
const swaps = [];
for (const keys of Object.values(FILM.camera)) keys.forEach((key, index) => { const last = keys[index - 1]; if (last && Math.abs((key.x ?? 0) - (last.x ?? 0)) > 400 && !swaps.some((swap) => Math.abs(swap.from - last.f) < 30)) swaps.push({ from: last.f, to: key.f }); });

process.stdout.write(JSON.stringify({
  length: FILM.length,
  taps,
  swaps: swaps.sort((one, two) => one.from - two.from),
  spots: FILM.spots.map((spot) => spot.at[0]),
  pulses: FILM.pulses.map((pulse) => pulse.at),
  days: FILM.phones.c.filter((part) => /^day/.test(part.clip)).map((part) => part.at),
  outro: FILM.outro,
}, null, 1));
