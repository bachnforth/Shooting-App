// Makes the film from the recorded footage and the music:
//   node tools/demo-video/make.js <footage folder> <music .wav, or -> <video file> [draft]
// The film is drawn in parts, four at a time (each its own process), then joined and compressed once. The parts stay in <video file>.parts,
// so a change to one scene only needs that scene drawn again: ... make.js <footage> <music> <video> parts 5,6
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

// where the parts meet: in the middle of a move, never on a still picture
const CUTS = [0, 420, 780, 1130, 1465, 1700, 1910, 2250, 2510, 2760, 3110, 3380, 3720];
const AT_ONCE = 4;

const run = (command, args) => new Promise((resolve, reject) => {
  const job = spawn(command, args, { stdio: 'inherit' });
  job.on('close', (code) => (code ? reject(new Error(`${command} stopped with ${code}`)) : resolve()));
});

(async () => {
  const [footage, music, video, mode, only] = process.argv.slice(2);
  const draft = mode === 'draft';
  const parts = `${video}.parts`;
  fs.mkdirSync(parts, { recursive: true });
  const files = CUTS.slice(0, -1).map((from, index) => ({ from, end: CUTS[index + 1], number: index + 1, file: path.join(parts, `${String(index + 1).padStart(2, '0')}.mp4`) }));
  const wanted = mode === 'parts' ? files.filter((part) => only.split(',').includes(String(part.number))) : files;
  const waiting = [...wanted].sort((one, two) => (two.end - two.from) - (one.end - one.from)); // the longest first
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    while (waiting.length) {
      const part = waiting.shift();
      await run(process.execPath, [path.join(__dirname, 'render.js'), footage, part.file, String(part.from), String(part.end), ...(draft ? ['draft'] : [])]);
    }
  }));
  const list = path.join(parts, 'list.txt');
  fs.writeFileSync(list, files.map((part) => `file '${path.resolve(part.file)}'`).join('\n'));
  const sound = music && music !== '-' ? ['-i', music, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k', '-shortest'] : [];
  // (level 4.2 with 4 reference pictures: what every phone of the last ten years plays; crf 20 makes about 30 MB)
  const picture = draft ? ['-c:v', 'copy'] : ['-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-profile:v', 'high', '-level', '4.2', '-refs', '4', '-pix_fmt', 'yuv420p', '-x264-params', 'aq-mode=3:deblock=-1,-1', '-g', '240', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'];
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, ...sound, ...picture, '-movflags', '+faststart', '-metadata', 'title=Chuting Depot', video]);
  console.log(`${video}: ${(fs.statSync(video).size / 1e6).toFixed(1)} MB`);
})().catch((error) => { console.error(error.message); process.exit(1); });
