// Draws the film (film/index.html) frame by frame and packs the frames into a video without sound:
//   node tools/demo-video/render.js <footage folder> <video file> [first frame] [end frame] [draft]
// Parts can be drawn at the same time and joined afterwards (make.js does that). A draft is half size and 30 frames a second.
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { pathToFileURL } = require('url');
const { chromium } = require('../phone-checks/kit.js');

const FPS = 60;
const SIZE = { width: 1080, height: 1920 };

async function openFilm(footage, draft = false) {
  const { LOADING_SCREEN } = await import('../../pwa/loading-screen.mjs');
  const clips = {};
  for (const file of fs.readdirSync(footage).filter((name) => name.endsWith('.json'))) clips[path.basename(file, '.json')] = JSON.parse(fs.readFileSync(path.join(footage, file), 'utf8'));
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const page = await (await browser.newContext({ viewport: SIZE, deviceScaleFactor: 1 })).newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript((value) => { window.FOOTAGE = value; }, { film: process.env.FILM ?? 'short', folder: pathToFileURL(path.resolve(footage)).href, clips, loading: LOADING_SCREEN });
  await page.goto(pathToFileURL(path.join(__dirname, 'film', 'index.html')).href);
  await page.evaluate(() => window.prepare());
  const cdp = await page.context().newCDPSession(page);
  const length = await page.evaluate(() => FILM.length); // eslint-disable-line no-undef
  return {
    length,
    async shoot(frame, format = 'jpeg') {
      await page.evaluate((at) => window.draw(at), frame);
      if (errors.length) throw new Error(`frame ${frame}: ${errors.join(' | ')}`);
      const { data } = await cdp.send('Page.captureScreenshot', { format, optimizeForSpeed: true, ...(draft ? { clip: { x: 0, y: 0, ...SIZE, scale: 0.5 } } : {}), ...(format === 'jpeg' ? { quality: 100 } : {}) });
      return Buffer.from(data, 'base64');
    },
    close: () => browser.close(),
  };
}

// one part of the film, nearly lossless: make.js joins the parts and compresses the whole once
async function render(footage, file, first, end, draft) {
  const film = await openFilm(footage, draft);
  const last = Math.min(end ?? film.length, film.length);
  const ffmpeg = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(draft ? FPS / 2 : FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '8', '-pix_fmt', 'yuv420p', '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((resolve, reject) => ffmpeg.on('close', (code) => (code ? reject(new Error(`ffmpeg stopped with ${code}`)) : resolve())));
  for (let frame = first ?? 0; frame < last; frame += draft ? 2 : 1) {
    if (!ffmpeg.stdin.write(await film.shoot(frame))) await new Promise((resume) => ffmpeg.stdin.once('drain', resume));
  }
  ffmpeg.stdin.end();
  await done;
  await film.close();
}

module.exports = { openFilm, FPS };
if (require.main === module) {
  const [footage, file, first, end, draft] = process.argv.slice(2);
  render(footage, file, first && Number(first), end && Number(end), draft === 'draft').catch((error) => { console.error(error); process.exit(1); });
}
