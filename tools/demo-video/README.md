# Demo video

Makes the two films of the app (`design/demo-video/`, 1080 x 1920, upright): the real app, recorded on an iPhone-sized screen in a
browser, put in a drawn phone with captions, close-ups and an original soundtrack. When the app changes, run the four steps again and
the film shows the new screens. A cloud session has everything they need: Playwright (a library that drives a browser by script),
Chromium (the browser), ffmpeg (joins pictures and sound into a video) and Python with numpy (a number library).

| Film | Length | What is in it |
|---|---|---|
| `chuting-depot-demo.mp4` | 62 seconds | Train, a classifier, scoring, progress, coaching, range plans, History and Resources |
| `chuting-depot-demo-long.mp4` | 81 seconds | the same, and three more scenes: the magnifier (at 0:22), a pass/fail standard (0:35), what fits your range (0:56) |

`FILM=long` in front of a command makes the longer one (a setting the scripts read when they start); without it they make the first. Both use
the same footage, but the first was made before the range plans scene picked Recoil Control instead of Accuracy (user, 2026-12-26, for the
longer one): made again, it picks that too.

## Make it again

    npx expo export --platform web --output-dir <scratchpad>/web && node pwa/finish-build.mjs <scratchpad>/web
    node tools/demo-video/record.js <scratchpad>/web <scratchpad>/clips
    node tools/demo-video/cues.js <scratchpad>/clips > <scratchpad>/cues.json && python3 tools/demo-video/music.py <scratchpad>/cues.json <scratchpad>/music.wav
    node tools/demo-video/make.js <scratchpad>/clips <scratchpad>/music.wav <scratchpad>/film.mp4

For the longer film, the last two again with `FILM=long` in front of both `node`s. Recording takes about a minute, the music 15 seconds, a
film 5 to 7 minutes (run it in the background). While trying things out:

- `node tools/demo-video/stills.js <clips> <folder> 700 1500` draws single frames of the film (60 frames are a second).
- `make.js <clips> - draft.mp4 draft` makes a small, quick film without sound.
- `record.js <web> <clips> score coach` records only those scenes; `make.js ... film.mp4 parts 5,6` draws only those parts of the film again.

Then copy the film to `design/demo-video/`, put its size in bytes into `index.html` (`bytes`), and update the page below with the files that
changed (`publish_files` with its slug and `base_version`; a file may be 32 MB at most).

## Where things are

| File | What it holds |
|---|---|
| `clips.js` | the scenes: what is tapped, held and scrolled in the app, and when |
| `sample-data.js` | the made-up shooter: eight weeks of results, a range plan, today's hits |
| `recorder.js`, `record.js` | the camera on the real app: the page's clock stands still and moves on one frame at a time, so nothing stutters |
| `film/timeline.js` | both films: captions, camera moves, what is lit up, when each scene starts; the longer one (`LONG`) is the first (`SHORT`) with the three scenes let in |
| `film/film.js`, `film/index.html` | how a frame is drawn: phone, words, taps, the ending |
| `cues.js`, `music.py` | the soundtrack, made by arithmetic alone (no license, nobody to credit); it follows the taps in the picture |
| `render.js`, `make.js` | draw the frames and join them |
| `design/demo-video/` | the finished films, and the page that plays them (`index.html`, `poster.jpg`): https://claude.ai/artifact/RzYs13kMQuK12eJP5kRezo (private) |

## What to keep true

- Every caption must hold in the app as it is. Checked on 2026-12-26: 140 entries (31 skills, 24 drills, 8 assessments, 14 standards, 63
  classifiers); all 63 classifiers have a setup drawing, a start position, a procedure and a loadout; every saved run adds a dot to the
  chart (it shows the last 15); results are kept on the phone; the app opens with no signal (a PDF in Resources only once it has been
  opened before, so the film does not say that everything works offline). The three later scenes: of the 14 standards only six are passed
  string by string on time limits (J3, Norstar, Candle, P1T, Raven Wing, Modern Samurai) and two have no pass mark at all, so that caption
  speaks of the standard on the screen; only a classifier gives a class; with a pistol, 3 paper targets, no steel and 15 yards, 52 of the
  140 entries are left.
- Give a scene time (user, 2026-12-26, on a standards scene of 5 seconds: "The video kind of speeds through the standards portion."; now 11):
  half a beat a digit, a beat between taps, and a verdict stays more than a second before the next tap.
- The results in the film are made up, and must stay believable: a run's hits, time, points, hit factor and class are worked out by the
  app itself while it is filmed.
- The look is the app's own: the colors of `src/theme.ts`, captions laid out like its page titles, the loading screen's target at the
  start and the end, "Every rep counts" from the History page. The hits sound like soft wooden notes, never like gunshots.
- It must glide: a page scrolls by thirds of a point in the recording, as on the phone. After a change to `recorder.js` or `clips.js`,
  look at the slow start and end of each scroll: a page that hops by a point there shows in the film.
- The recording browser has no iPhone lettering (San Francisco), so the app's words are set in Inter, a close look-alike.
