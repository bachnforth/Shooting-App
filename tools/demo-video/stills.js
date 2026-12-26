// Single frames of the film, for checking its look: node tools/demo-video/stills.js <footage folder> <folder for the pictures> <frame> ...
const fs = require('fs');
const path = require('path');
const { openFilm } = require('./render.js');

(async () => {
  const [footage, out, ...frames] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const film = await openFilm(footage);
  for (const frame of frames) fs.writeFileSync(path.join(out, `film-${frame.padStart(4, '0')}.png`), await film.shoot(Number(frame), 'png'));
  await film.close();
})();
