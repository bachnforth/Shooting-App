// node tools/demo-video/record.js <web export> <folder for the footage> [clip ...]
// Records the demo video's footage (clips.js) from a finished web build; without names, every clip, four at a time.
const path = require('path');
const { spawn } = require('child_process');
const { chromium, serve, open } = require('./recorder.js');
const { sampleData } = require('./sample-data.js');
const { clips } = require('./clips.js');

const NOW = new Date(Date.UTC(2026, 11, 26, 10, 41)); // a Saturday morning
const [web, folder, ...names] = process.argv.slice(2);

async function record(name, port) {
  const { length, logged = 0, day = 'none', store, before, record: play, fresh = false, scale = 3 } = clips[name];
  const server = await serve(path.resolve(web), port);
  const browser = await chromium.launch();
  const data = sampleData(NOW, { logged, day });
  const r = await open({ browser, port, folder: path.resolve(folder), name, now: NOW, runs: data.runs, store: { ...data.store, ...(store ? store(NOW) : {}) }, scale, fresh });
  if (before) await r.quietly(() => before(r));
  await play(r);
  r.save();
  const problems = [...r.page.errors, ...server.missing.map((file) => `missing ${file}`), ...(r.at === length ? [] : [`${r.at} frames, not ${length}`])];
  console.log(`${name}: ${r.at} frames from ${r.shots} pictures${problems.length ? ` PROBLEMS: ${problems.join('; ')}` : ''}`);
  await browser.close();
  server.close();
}

(async () => {
  if (names.length === 1) { await record(names[0], 9000 + Object.keys(clips).indexOf(names[0])); return; }
  const queue = names.length ? names : Object.keys(clips);
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let name = queue.shift(); name; name = queue.shift()) await new Promise((done) => { spawn(process.execPath, [__filename, web, folder, name], { stdio: 'inherit' }).on('exit', done); });
  }));
})();
