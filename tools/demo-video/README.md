# Demo video

Makes the one-minute film of the app (`design/demo-video/chuting-depot-demo.mp4`, 1080 x 1920, upright): the real app, recorded on an
iPhone-sized screen in a browser, put in a drawn phone with captions, close-ups and an original soundtrack. When the app changes, run
the four steps again and the film shows the new screens. A cloud session has everything they need: Playwright (a library that drives a
browser by script), Chromium (the browser), ffmpeg (joins pictures and sound into a video) and Python with numpy (a number library).

## Make it again

    npx expo export --platform web --output-dir <scratchpad>/web && node pwa/finish-build.mjs <scratchpad>/web
    node tools/demo-video/record.js <scratchpad>/web <scratchpad>/clips
    node tools/demo-video/cues.js <scratchpad>/clips > <scratchpad>/cues.json && python3 tools/demo-video/music.py <scratchpad>/cues.json <scratchpad>/music.wav
    node tools/demo-video/make.js <scratchpad>/clips <scratchpad>/music.wav <scratchpad>/film.mp4

Recording takes under a minute, the music 15 seconds, the film about 5 minutes (run it in the background). While trying things out:

- `node tools/demo-video/stills.js <clips> <folder> 700 1500` draws single frames of the film (60 frames are a second).
- `make.js <clips> - draft.mp4 draft` makes a small, quick film without sound.
- `record.js <web> <clips> score coach` records only those scenes; `make.js ... film.mp4 parts 5,6` draws only those parts of the film again.

Then copy the film to `design/demo-video/`, put its size in bytes into `index.html` (`data-bytes`), and publish the folder's three files over
the page below (`publish_files` with its slug and `base_version`).

## Where things are

| File | What it holds |
|---|---|
| `clips.js` | the scenes: what is tapped and scrolled in the app, and when |
| `sample-data.js` | the made-up shooter: eight weeks of results, a range plan, today's hits |
| `recorder.js`, `record.js` | the camera on the real app: the page's clock stands still and moves on one frame at a time, so nothing stutters |
| `film/timeline.js` | the film: captions, camera moves, what is lit up, when each scene starts |
| `film/film.js`, `film/index.html` | how a frame is drawn: phone, words, taps, the ending |
| `cues.js`, `music.py` | the soundtrack, made by arithmetic alone (no license, nobody to credit); it follows the taps in the picture |
| `render.js`, `make.js` | draw the frames and join them |
| `design/demo-video/` | the finished film, and the page that plays it (`index.html`, `poster.jpg`): https://claude.ai/artifact/RzYs13kMQuK12eJP5kRezo (private) |

## What to keep true

- Every caption must hold in the app as it is. Checked on 2026-12-26: 140 entries (31 skills, 24 drills, 8 assessments, 14 standards, 63
  classifiers); all 63 classifiers have a setup drawing, a start position, a procedure and a loadout; every saved run adds a dot to the
  chart (it shows the last 15); results are kept on the phone; the app opens with no signal (a PDF in Resources only once it has been
  opened before, so the film does not say that everything works offline).
- The results in the film are made up, and must stay believable: a run's hits, time, points, hit factor and class are worked out by the
  app itself while it is filmed.
- The look is the app's own: the colors of `src/theme.ts`, captions laid out like its page titles, the loading screen's target at the
  start and the end, "Every rep counts" from the History page. The hits sound like soft wooden notes, never like gunshots.
- It must glide: a page scrolls by thirds of a point in the recording, as on the phone. After a change to `recorder.js` or `clips.js`,
  look at the slow start and end of each scroll: a page that hops by a point there shows in the film.
- The recording browser has no iPhone lettering (San Francisco), so the app's words are set in Inter, a close look-alike.
