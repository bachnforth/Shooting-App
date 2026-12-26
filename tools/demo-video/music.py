#!/usr/bin/env python3
"""The film's soundtrack, made from nothing but arithmetic (numpy), so there is no license to buy and nobody to credit.

    node tools/demo-video/cues.js <footage folder> > cues.json
    python3 tools/demo-video/music.py cues.json music.wav

(FILM=long before the first of them makes the longer film's.) 120 beats a minute: a beat is 30 film frames, a bar is 2 seconds. The taps, the hits and the phones sliding past are played where cues.json
says they happen in the picture; the hits are soft wooden notes that climb, never gunshots.
"""
import json
import sys
import wave

import numpy as np

RATE = 48000
BEAT, BAR = 0.5, 2.0
cues = json.load(open(sys.argv[1]))
LENGTH = cues['length'] / 60
SIZE = int((LENGTH + 4) * RATE)  # room for the last notes to ring; cut off at the end
rng = np.random.default_rng(20261226)

at_frame = lambda frame: frame / 60
hertz = lambda note: 440 * 2 ** ((note - 69) / 12)
seconds = lambda long: np.arange(int(long * RATE)) / RATE

# one chord a bar: D minor, B flat, F, C round and round, home to F for the name at the end
CHORDS = {'Dm': (38, (50, 57, 60, 64, 65), (62, 65, 69, 72, 76, 81)),  # bass note, the held notes, the running notes
          'Bb': (34, (46, 53, 57, 60, 62), (62, 65, 69, 72, 74, 77)),
          'F': (41, (45, 53, 57, 60, 67), (60, 65, 69, 72, 76, 79)),
          'C': (36, (48, 55, 60, 62, 64), (60, 64, 67, 72, 74, 79))}
# The piece bar by bar: its chord, which bar it is (that says what plays in it), its beats. The longer film's has three more passages: a finger
# held down, a break that swells until it lets go; the standard and the range, bars that play like bar 7, then half a bar of rest, so that the
# next scene starts on a first beat again.
FIRST = [(name, number, 4) for number, name in enumerate(['Dm', 'Dm'] + ['Dm', 'Bb', 'F', 'C'] * 6 + ['Dm', 'Bb', 'C', 'F', 'F'])]
LONGER = (FIRST[:11] + [('F', 'held', 4), ('C', 'held', 2)] + FIRST[11:16]
          + [('F', 7, 4), ('C', 7, 4), ('Dm', 7, 4), ('Bb', 7, 4), ('F', 7, 4), ('C', 'rest', 2)]
          + FIRST[16:21] + [('C', 7, 4), ('Dm', 7, 4), ('Bb', 'rest', 2)] + FIRST[21:])
PIECE = {62: FIRST, 81: LONGER}[LENGTH]
STARTS = [BEAT * sum(beats for _, _, beats in PIECE[:index]) for index in range(len(PIECE))]
WHERE = {}  # when each of the numbered bars, and the held finger, starts
for when, (_, number, _) in zip(STARTS, PIECE):
    WHERE.setdefault(number, when)


# ---------- tools ----------

tracks = {name: np.zeros((SIZE, 2)) for name in ('pad', 'bass', 'drums', 'run', 'keys', 'wood', 'air', 'taps')}


def play(track, sound, when, level=1.0, side=0.0):
    """Adds a sound to a track; side -1 is left, 1 is right."""
    start = int(round(when * RATE))
    if start < 0:
        sound, start = sound[-start:], 0
    sound = sound[:max(0, SIZE - start)]
    if sound.ndim == 1:
        angle = (side + 1) * np.pi / 4
        sound = sound[:, None] * np.array([np.cos(angle), np.sin(angle)]) * 1.4142
    tracks[track][start:start + len(sound)] += sound * level


def filtered(sound, response):
    """Changes the tone: response(frequencies) says how much of each to keep."""
    size = 1 << int(np.ceil(np.log2(len(sound) + RATE // 8)))
    keep = response(np.maximum(np.fft.rfftfreq(size, 1 / RATE), 1e-3))
    return np.fft.irfft(np.fft.rfft(sound, size, axis=0) * (keep if sound.ndim == 1 else keep[:, None]), size, axis=0)[:len(sound)]


low = lambda edge, steep=2: lambda f: 1 / np.sqrt(1 + (f / edge) ** (2 * steep))
high = lambda edge, steep=2: lambda f: 1 / np.sqrt(1 + (edge / f) ** (2 * steep))
band = lambda bottom, top, steep=2: lambda f: high(bottom, steep)(f) * low(top, steep)(f)
noise = lambda long: rng.standard_normal(int(long * RATE))


def ends(sound, start=0.002, end=0.01):
    """Fades the very edges, so nothing clicks."""
    a, b = max(1, int(start * RATE)), max(1, int(end * RATE))
    sound = sound.copy()
    shape = (-1,) + (1,) * (sound.ndim - 1)
    sound[:a] *= np.linspace(0, 1, a).reshape(shape)
    sound[-b:] *= np.linspace(1, 0, b).reshape(shape)
    return sound


def wave_shape(pitch, edge):
    """One turn of a saw-tooth wave with its top end rounded off at `edge` hertz."""
    number = np.arange(1, max(2, min(60, int(18000 / pitch))))
    strength = 1 / number * low(edge)(number * pitch)
    turn = np.linspace(0, 1, 4096, endpoint=False)
    return (strength[:, None] * np.sin(2 * np.pi * number[:, None] * turn)).sum(0)


def turning(shape, pitch, size, start=0.0):
    place = (start + pitch * np.arange(size) / RATE) % 1 * 4096
    whole = place.astype(int)
    return shape[whole] + (shape[(whole + 1) & 4095] - shape[whole]) * (place - whole)


# ---------- instruments ----------

def held_chord(notes, long, edge):
    """Slow, wide strings-like sound: each note four times, a hair out of tune, spread left to right."""
    size = int(long * RATE)
    sound = np.zeros((size, 2))
    for note in notes:
        for cents, side in ((-9, -0.8), (-3, 0.35), (4, -0.35), (10, 0.8)):
            pitch = hertz(note) * 2 ** (cents / 1200)
            voice = turning(wave_shape(pitch, edge), pitch, size, rng.random())
            sound += voice[:, None] * np.array([np.sqrt((1 - side) / 2), np.sqrt((1 + side) / 2)])
    t = np.arange(size) / RATE
    return sound * (np.clip(t / 0.35, 0, 1) ** 1.5 * np.clip((long - t) / 0.55, 0, 1) ** 1.2)[:, None] / len(notes) / 2


def running_note(note, bright):
    """A short plucked string: the high overtones die away first."""
    t = seconds(0.9)
    pitch = hertz(note)
    sound = sum(np.sin(2 * np.pi * pitch * k * t + k) / k * np.exp(-t * (4.5 + k * (6.5 - 4.6 * bright))) for k in range(1, 13) if pitch * k < 16000)
    return ends(sound, 0.003, 0.1)


def wooden_note(note, long=1.1):
    """A marimba bar."""
    t = seconds(long)
    pitch = hertz(note)
    sound = np.sin(2 * np.pi * pitch * t) * np.exp(-t * 5) + 0.3 * np.sin(2 * np.pi * pitch * 3.93 * t) * np.exp(-t * 17) + 0.08 * np.sin(2 * np.pi * pitch * 9.4 * t) * np.exp(-t * 45) * (pitch * 9.4 < 18000)
    knock = filtered(noise(long), band(900, 3800)) * np.exp(-t * 260) * 0.25
    return ends(sound + knock, 0.0012, 0.15)


def bell(note, long=2.6):
    t = seconds(long)
    pitch = hertz(note)
    parts = ((1, 1, 1.9), (2.0, 0.42, 2.9), (3.01, 0.2, 4.5), (5.43, 0.1, 9))
    return ends(sum(size * np.sin(2 * np.pi * pitch * ratio * t) * np.exp(-t * fade) for ratio, size, fade in parts if pitch * ratio < 18000), 0.003, 0.4)


def soft_keys(note, long):
    """An electric piano."""
    t = seconds(long)
    pitch = hertz(note)
    tone = np.sin(2 * np.pi * pitch * t + 0.9 * np.exp(-t * 3) * np.sin(2 * np.pi * pitch * t)) * np.exp(-t * 1.5)
    glint = 0.1 * np.sin(2 * np.pi * pitch * 7 * t) * np.exp(-t * 14) if pitch * 7 < 16000 else 0
    return ends(tone + glint, 0.005, 0.4)


def bass_note(note, long):
    pitch = hertz(note)
    size = int(long * RATE)
    t = np.arange(size) / RATE
    sound = 0.55 * np.sin(2 * np.pi * pitch * t) + 0.75 * turning(wave_shape(pitch, 640), pitch, size) + 0.32 * turning(wave_shape(pitch * 2, 1200), pitch * 2, size)
    return ends(np.tanh(1.3 * sound * (0.55 + 0.45 * np.exp(-t * 7))), 0.006, min(0.06, long / 3))


def kick():
    t = seconds(0.42)
    turn = 2 * np.pi * np.cumsum(47 + 125 * np.exp(-t * 42)) / RATE
    return ends(np.tanh(1.7 * np.sin(turn) * np.exp(-t * 8.5)) + 0.22 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 40) + filtered(noise(0.42), band(1500, 6000)) * np.exp(-t * 330) * 0.12, 0.001, 0.06)


def clap():
    t = seconds(0.34)
    strikes = sum(np.where(t >= late, np.exp(-(t - late) * fade), 0) * size for late, fade, size in ((0, 230, 0.6), (0.011, 230, 0.7), (0.023, 26, 1)))
    return ends(filtered(noise(0.34), band(950, 5200)) * strikes, 0.001, 0.05)


def hat(long, edge=7600):
    t = seconds(long * 5)
    return ends(filtered(noise(long * 5), band(edge, 15000, 3)) * np.exp(-t / long * 1.6), 0.001, 0.01)


def cymbal(long=2.4):
    t = seconds(long)
    return ends(filtered(noise(long), band(3200, 13000)) * np.exp(-t * 2.3), 0.002, 0.4)


def boom():
    t = seconds(1.8)
    turn = 2 * np.pi * np.cumsum(40 + 62 * np.exp(-t * 9)) / RATE
    return ends(np.tanh(1.5 * np.sin(turn) * np.exp(-t * 2.6)) + filtered(noise(1.8), low(260)) * np.exp(-t * 5) * 0.7, 0.002, 0.4)


def rising_air(long):
    """A breath that swells into the next part."""
    t = seconds(long)
    share = t / long
    dark, light = filtered(noise(long), band(300, 1100)), filtered(noise(long), band(2200, 9500))
    return ends((dark * (1 - share) * 0.7 + light * share) * share ** 2.6, 0.01, 0.02)


def passing_air(long):
    """A phone sliding by: louder and brighter in the middle, from the right to the left."""
    t = seconds(long)
    swell = np.sin(np.pi * np.clip(t / long, 0, 1)) ** 2.4
    sound = filtered(noise(long), band(260, 1300)) * swell * 0.9 + filtered(noise(long), band(1400, 5200)) * swell ** 2 * 0.5
    side = np.cos(np.pi * t / long) * 0.75  # 1 is right
    return ends(sound[:, None] * np.stack([np.sqrt((1 - side) / 2), np.sqrt((1 + side) / 2)], 1), 0.01, 0.02)


def finger(kind):
    t = seconds(0.12)
    if kind == 'key':
        return ends(0.5 * np.sin(2 * np.pi * 1320 * t) * np.exp(-t * 95) + 0.5 * np.sin(2 * np.pi * 410 * t) * np.exp(-t * 60) + filtered(noise(0.12), band(2200, 7000)) * np.exp(-t * 520) * 0.4, 0.0008, 0.02)
    return ends(np.sin(2 * np.pi * np.cumsum(230 + 210 * np.exp(-t * 90)) / RATE) * np.exp(-t * 34) + filtered(noise(0.12), band(1700, 6000)) * np.exp(-t * 480) * 0.5, 0.0008, 0.02)


# ---------- the piece ----------

kicks = []

for start, (name, number, beats) in zip(STARTS, PIECE):
    root, held, run = CHORDS[name]
    if number in ('held', 'rest'):  # no drums: the chord alone, and under the held finger a clock that ticks
        long = beats * BEAT
        chord = held_chord(held, long + 0.5, 2600 if number == 'held' else 1900)
        if number == 'held':
            chord *= (0.4 + 0.8 * (np.arange(len(chord)) / RATE + start - WHERE['held']) / 3)[:, None]
            for step in range(beats * 2):
                play('drums', hat(0.022, 5600), start + step * BEAT / 2, 0.1 if step % 2 else 0.15, -0.3)
        play('pad', chord, start - 0.12, 1.0)
        play('bass', bass_note(root, long * 0.96), start, 0.5)
        for index, note in enumerate(held[1:]):
            play('keys', soft_keys(note, 1.8), start + index * 0.012, 0.6, (index - 1.5) * 0.25)
        continue
    calm = 16 <= number <= 17            # the coaching starts quietly
    easy = 18 <= number <= 20
    full = 13 <= number <= 15 or 21 <= number <= 27
    ending = number >= 28

    # the held chords, brighter as the film goes on
    if number == 0:
        chord = held_chord(held, 2 * BAR + 0.5, 1100)
        play('pad', chord * np.clip(np.arange(len(chord)) / RATE / 3.4, 0, 1)[:, None] ** 1.5, 0, 0.95)
    elif number == 29:
        chord = held_chord((41, 48, 53, 57, 60, 67, 72), 2 * BAR + 1.6, 2600)
        play('pad', chord, start - 0.12, 1.45)
    elif number not in (1, 30):
        play('pad', held_chord(held, BAR + 0.5, 2700 if full else 1700 if calm or easy else 1800), start - 0.12, 1.0 if calm else 0.85 if full or ending else 0.72)

    # the bass
    if number < 2 or calm or ending:
        if number == 0:
            t = seconds(2 * BAR)
            play('bass', ends(np.sin(2 * np.pi * hertz(38) * t) * np.clip(t / 3, 0, 1) ** 2 * 0.5, 0.01, 0.1), 0, 0.8)
        elif number == 29:
            play('bass', ends(bass_note(41, 3.4) * np.exp(-seconds(3.4) * 0.9), 0.006, 0.8), start, 1.0)
        elif number not in (1, 30):
            play('bass', bass_note(root, BAR * 0.96), start, 0.6)
    else:
        for step, long, level in ((0, 0.42, 1), (1.5, 0.2, 0.75), (2, 0.42, 0.95), (3, 0.2, 0.7), (3.5, 0.22, 0.8)):
            play('bass', bass_note(root + (12 if step == 3.5 and full else 0), long), start + step * BEAT, level * (0.78 if easy or number < 5 else 1))

    # the running notes: three, three, three, three, four
    if 2 <= number <= 9 or 11 <= number <= 15 or 18 <= number <= 27:
        order = (0, 2, 4, 1, 3, 5, 2, 4, 3, 1, 4, 2, 5, 3, 4, 2)
        for step in range(16):
            if not full and step % 2 and step % 3:
                continue  # fewer notes while the picture explains something
            accent = 1 if step % 3 == 0 else 0.62
            play('run', running_note(run[order[step]] + (12 if full and step in (5, 12) else 0), 0.9 if full else 0.65), start + step * BEAT / 4, accent * (1 if full else 0.72 if number < 13 else 0.6), 0.42 if step % 2 else -0.42)

    # the drums
    if 2 <= number <= 4 or number == 12 or easy:
        beats = (0, 2) if number != 12 else (0, 1, 2, 3)
    elif 5 <= number <= 27 and not calm:
        beats = (0, 1, 2, 3)
    else:
        beats = (0,) if number == 16 else ()
    for beat in beats:
        kicks.append(start + beat * BEAT)
        play('drums', kick(), start + beat * BEAT, 0.72 if number in (10, 12) or easy or number < 5 else 0.95)
    if 5 <= number <= 9 or number == 11 or full:
        for beat in (1, 3):
            play('drums', clap(), start + beat * BEAT, 0.3 if number < 13 else 0.36, 0.05)
    if easy:
        play('drums', clap(), start + 2 * BEAT, 0.24, 0.05)
    if 3 <= number <= 27 and not calm:
        for beat in range(4):
            play('drums', hat(0.045 if not full else 0.1), start + (beat + 0.5) * BEAT, 0.2 if full else 0.18, 0.2)
        if number >= 5 and number != 10 and not easy:
            for step in range(16):
                play('drums', hat(0.022, 5600), start + step * BEAT / 4, 0.08 + 0.04 * (step % 4 == 2), -0.3)

# the opening breath, and what announces each new part
for bar_at, size in ((2, 1), (13, 0.6), (21, 0.8), (26, 0.7), (29, 0.8)):
    long = 1.7 if bar_at in (2, 29) else 1.2
    play('air', rising_air(long), WHERE[bar_at] - long, 0.42 * size, -0.1)
    play('air', cymbal(), WHERE[bar_at], 0.15 * size, 0.15)
play('drums', boom(), WHERE[2], 0.55)
play('drums', boom(), WHERE[28], 0.6)
play('drums', boom(), WHERE[29], 0.75)
if 'held' in WHERE:  # the finger lets go on the first beat of bar 11
    play('air', rising_air(1.7), WHERE[11] - 1.7, 0.36, -0.1)
    play('air', cymbal(), WHERE[11], 0.12, 0.15)
    play('drums', boom(), WHERE[11], 0.4)

# electric piano under the coaching
for number in (16, 17, 18, 19, 20):
    _, held, run = CHORDS[FIRST[number][0]]
    for beat, notes, level in ((0, held[1:], 0.8), (1.5, run[2:5], 0.45), (3, run[1:4], 0.4)):
        for index, note in enumerate(notes):
            play('keys', soft_keys(note, 1.8), WHERE[number] + beat * BEAT + index * 0.012, level, (index - 1.5) * 0.25)

# the taps
for tap in cues['taps']:
    if tap['kind'] != 'hit':
        play('taps', finger(tap['kind']), at_frame(tap['frame']), 1 if tap['kind'] == 'tap' else 0.7, (tap['x'] - 201) / 402 * 0.5)

# the hits climb: twelve on the stage, six in the coaching (in tune with their bars), one for each result of the range day
hits = [tap for tap in cues['taps'] if tap['kind'] == 'hit']
climb = [62, 65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 89] + [65, 67, 69, 72, 74, 79]
assert len(hits) == len(climb), len(hits)
for tap, note in zip(hits, climb):
    play('wood', wooden_note(note), at_frame(tap['frame']), 0.92, (tap['x'] - 201) / 402 * 1.2)
    play('wood', wooden_note(note - 12), at_frame(tap['frame']), 0.4)
for frame, note in zip(cues['days'], (65, 67, 70, 72, 74, 77)):
    play('wood', wooden_note(note), at_frame(frame), 0.6)
    play('wood', wooden_note(note + 12), at_frame(frame), 0.25)

# the loading screen's six hits, at its own quick pace, at the start and again at the end
for start, notes in ((60, (62, 65, 69, 72, 74, 77)), (cues['outro']['target'] + 60, (72, 74, 76, 79, 81, 84))):
    for index, note in enumerate(notes):
        play('wood', wooden_note(note), at_frame(start) + index * 0.09, 0.55 + index * 0.04, -0.25 + index * 0.1)

# small bells: the class, the new dot on the chart, the name
for index, note in enumerate((77, 81, 84, 89)):
    play('keys', bell(note), at_frame(cues['spots'][1] + 12) + index * BEAT / 4, 0.4, -0.3 + index * 0.2)
for index, note in enumerate((81, 86)):
    play('keys', bell(note), at_frame(cues['pulses'][0]) + index * BEAT / 4, 0.34, 0.3)
for index, note in enumerate((65, 72, 77, 81, 84)):
    play('keys', bell(note, 3.6), at_frame(cues['outro']['name']) + index * 0.045, 0.42, -0.4 + index * 0.2)
play('keys', bell(89, 3), at_frame(cues['outro']['line']), 0.24, 0.2)
# in the longer film also: the bullet hole touching the line, a string passed, how many entries fit; and two low notes for the one over par
for mark, notes, level in (('line', (77, 84), 0.4), ('pass', (81, 86), 0.4), ('fit', (74, 77, 81, 86), 0.4)):
    for index, note in enumerate(notes if mark in cues['marks'] else ()):
        play('keys', bell(note), at_frame(cues['marks'][mark]) + index * BEAT / 4, level, -0.3 + index * 0.2)
for index, note in enumerate((65, 62) if 'over' in cues['marks'] else ()):
    play('wood', wooden_note(note), at_frame(cues['marks']['over']) + index * BEAT / 4, 0.85, 0.1)
    play('wood', wooden_note(note - 12), at_frame(cues['marks']['over']) + index * BEAT / 4, 0.5, 0.1)

for swap in cues['swaps']:
    long = (swap['to'] - swap['from']) / 60 + 0.25
    play('air', passing_air(long), at_frame(swap['from']) - 0.1, 0.5)


# ---------- the mix ----------

# everything but the drums dips a little on each kick, so the beat breathes
dip = np.ones(SIZE)
shape = 1 - 0.42 * np.exp(-seconds(0.45) / 0.1)
for when in kicks:
    start = int(when * RATE)
    dip[start:start + len(shape)] = np.minimum(dip[start:start + len(shape)], shape)
for name, depth in (('pad', 1.0), ('bass', 0.9), ('run', 0.5), ('keys', 0.3)):
    tracks[name] *= (1 - depth * (1 - dip))[:, None]


def room(sound, long=2.3):
    """Echo of a big room: noise that dies away, the high tones first."""
    t = seconds(long)
    tail = np.stack([filtered(noise(long), low(1500, 1)) * np.exp(-t * 2.6) + filtered(noise(long), band(1500, 7000, 1)) * np.exp(-t * 5.2) * 0.6 for _ in range(2)], 1)
    tail[:int(0.012 * RATE)] *= np.linspace(0, 1, int(0.012 * RATE))[:, None]
    tail /= np.sqrt((tail ** 2).sum(0))
    size = 1 << int(np.ceil(np.log2(SIZE + len(tail) + RATE)))
    wet = np.fft.irfft(np.fft.rfft(filtered(sound, high(220, 1)), size, axis=0) * np.fft.rfft(tail, size, axis=0), size, axis=0)
    return np.concatenate([np.zeros((int(0.02 * RATE), 2)), wet])[:SIZE]


def bouncing(sound):
    """Repeats three quarters of a beat apart, from side to side, each softer and duller."""
    out = np.zeros_like(sound)
    copy = sound
    for index in range(1, 5):
        copy = filtered(copy[:, ::-1], low(3400, 1)) * 0.4
        move = int(index * 0.375 * RATE)
        out[move:] += copy[:-move]
    return out


levels = {'pad': 0.34, 'bass': 0.21, 'drums': 0.44, 'run': 0.16, 'keys': 0.17, 'wood': 0.21, 'air': 0.36, 'taps': 0.24}
for name, level in levels.items():
    tracks[name] *= level
mix = sum(tracks.values())
mix += bouncing(tracks['run'] * 0.55 + tracks['wood'] * 0.3 + tracks['keys'] * 0.3)
mix += room(tracks['pad'] * 0.30 + tracks['run'] * 0.45 + tracks['keys'] * 0.55 + tracks['wood'] * 0.42 + tracks['drums'] * 0.05 + tracks['air'] * 0.35 + tracks['taps'] * 0.15)
# a little less at the very bottom and more air on top, so it also carries on a phone's small speaker
mix = filtered(mix, lambda f: high(30, 2)(f) * (1 - 0.22 * low(95, 1)(f)) * (1 + 0.55 * high(1900, 1)(f)) * (1 - 0.2 * np.exp(-(np.log2(f / 470) / 0.8) ** 2)))

# the last two seconds fade with the picture
fade = np.clip((LENGTH - np.arange(SIZE) / RATE) / 2.2, 0, 1)
mix *= (fade * fade * (3 - 2 * fade))[:, None]
mix = mix[:int(LENGTH * RATE)]

# loudness: an even level for a phone, the loudest moments held under the limit
target = 0.118  # about -14.5 LUFS for this piece (checked with ffmpeg's ebur128)
mix *= target / np.sqrt((filtered(mix, high(100, 1)) ** 2).mean())
LIMIT, STEP = 0.84, 48
peaks = np.abs(mix[:len(mix) // STEP * STEP]).max(1).reshape(-1, STEP).max(1)
ahead = np.stack([np.roll(peaks, -shift) for shift in range(-2, 6)]).max(0)
wanted = np.minimum(1, LIMIT / np.maximum(ahead, 1e-9))
gain = np.empty_like(wanted)
now = 1.0
for index, want in enumerate(wanted):  # down at once, back up over a tenth of a second
    now = want if want < now else now + (want - now) * 0.012
    gain[index] = now
smooth = np.interp(np.arange(len(mix)), np.arange(len(gain)) * STEP + STEP / 2, np.convolve(np.pad(gain, 2, 'edge'), np.ones(5) / 5, 'valid'))
mix = np.clip(mix * smooth[:, None], -0.89, 0.89)
print(f'{LENGTH:.1f} s, peak {np.abs(mix).max():.2f}, the limiter took at most {-20 * np.log10(gain.min()):.1f} dB')

whole = np.round(mix * 32767 + rng.random(mix.shape) - rng.random(mix.shape)).clip(-32768, 32767).astype('<i2')
with wave.open(sys.argv[2], 'wb') as out:
    out.setnchannels(2)
    out.setsampwidth(2)
    out.setframerate(RATE)
    out.writeframes(whole.tobytes())
