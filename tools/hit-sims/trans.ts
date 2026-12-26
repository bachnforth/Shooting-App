// Transition Skills (Target Transitions pp. 97-99/159-164, Wide Transitions pp. 165-166, Designated Target pp. 181-182, Rhythm Drill
// pp. 221-223) and the two approved Special Challenges tiles (Table Start: Loaded and Empty, pp. 225-226): hits tapped target by target,
// read by readSessionHits (transitionHits.ts) the way the Results page reads them.
import { readSessionHits, skillSessionConfigs, SkillSessionConfig, tapTargetsFor, hitFactorPoints } from '../../src/data/skillSessions';
import type { SkillRep } from '../../src/types';
import type { Tap } from '../../src/data/uspsaTarget';
import { SCALE, expect, rate, reseed, around, bodyAim, rand } from './lib';

// the drill's own words for each reading, as SkillSession.tsx builds them (ownReadings, copied)
function own(config: SkillSessionConfig) {
  return Object.fromEntries(Object.entries(config.hitReadings ?? {}).map(([id, ids]) => [id, ids === null ? null : ids.flatMap((faultId) => {
    const fault = config.faults.find((item) => item.id === faultId);
    return (fault?.tryThis ?? []).map((line, index) => (index ? line : `${fault!.label}: ${line.charAt(0).toLowerCase()}${line.slice(1)}`));
  })]));
}

type Shooter = (target: number, shot: number, targets: number, rounds: number) => Tap;
const sigma = 2.5;
const shooters: Record<string, Shooter> = {
  // clean: about 95% As
  clean: () => around(bodyAim, sigma),
  // every shot on a target sits 2.75 in to one side (overswing, pp. 99, 163: "the hits will all trend on one side of the target")
  overswing: () => around({ x: bodyAim.x + 7, y: bodyAim.y }, 1.8),
  // the last shot on each target but the last dragged 3.5 in toward the next one (p. 98, p. 160), half the time
  // (a target shot more than once a rep, as Designated Target's designated one between each other target, p. 181, is left after each pair)
  dragged: (t, s, n, r) => (s % 2 === 1 && (s < r - 1 || t < n - 1) && rand() < 0.5 ? around({ x: bodyAim.x + 9, y: bodyAim.y }, 1.2) : around(bodyAim, sigma)),
  // the first shot on each target after the first fired before the gun arrived, landing on the side it came from (p. 161), half the time
  early: (t, s) => (s % 2 === 0 && (s > 0 || t > 0) && rand() < 0.5 ? around({ x: bodyAim.x - 9, y: bodyAim.y }, 1.2) : around(bodyAim, sigma)),
  // a missed vertical change: one hit a target lands 6 in high or low (p. 162)
  vertical: (t, s) => (s === 0 && t > 0 ? around({ x: bodyAim.x, y: bodyAim.y + (t % 2 ? -1 : 1) * 17 }, 1.5) : around(bodyAim, sigma)),
  // every shot pushed 2 in to one side, the same on every target: the shooter's own trend, no shot dragged (the case the 2026-12-24 Seated Start
  // work corrected on the Special Challenges tiles, and found but left on the transition Skills)
  pushed: () => around({ x: bodyAim.x + 5, y: bodyAim.y }, 2.5),
  // widely scattered, no pattern (p. 163)
  scattered: () => around(bodyAim, 7.5),
  // more scattered: about half the hits outside the A zone (sigma 7.5 puts about 36% outside, right at the app's one-third line)
  veryScattered: () => around(bodyAim, 9),
  // every hit an A (p. 163: "Could I have been shooting sooner?")
  allA: () => around(bodyAim, 1.2),
  // Rhythm Drill: hits clustered off the middle, outside the A zone (p. 222: "looking at the wrong spot on the target")
  clustered: () => around({ x: bodyAim.x + 10, y: bodyAim.y - 2 }, 1.5),
};

function session(config: SkillSessionConfig, choice: string | undefined, reps: number, shooter: Shooter) {
  const targets = tapTargetsFor(config, choice);
  const list: SkillRep[] = Array.from({ length: reps }, () => ({
    variant: choice, faults: [],
    hits: targets.map((target, t) => ({ target: target.name, taps: Array.from({ length: target.rounds }, (_, s) => shooter(t, s, targets.length, target.rounds)) })),
  }));
  return { reps: list, targetOrder: undefined };
}

const kinds = (config: SkillSessionConfig, choice: string | undefined, reps: number, shooter: Shooter) => {
  const read = readSessionHits(config, [session(config, choice, reps, shooter)], own(config));
  return { ids: read.readings.map((r) => r.id), titles: read.readings.map((r) => r.title), allA: read.allA, read };
};

reseed(21);
const N = 400 * SCALE;
const drills: Array<[string, string | undefined, string]> = [
  ['skill-target-transitions', '3 targets', 'Target Transitions'],
  ['skill-wide-transitions', '3 targets', 'Wide Transitions'],
  ['skill-designated-target', '4 targets', 'Designated Target'],
  ['skill-rhythm-drill', undefined, 'Rhythm Drill'],
];
// what each made-up shooter should be told, by the drill's book pages
const want: Record<string, (id: string) => string[]> = {
  clean: () => [],
  overswing: (id) => (id === 'skill-rhythm-drill' ? ['clustered'] : ['overswing']),
  dragged: () => ['dragged', 'dragged-off', 'dragged-on'],
  early: () => ['dragged', 'dragged-off', 'dragged-on'],
  vertical: (id) => (id === 'skill-rhythm-drill' ? [] : ['vertical']),
  scattered: () => ['under-confirmed'],
  pushed: (id) => (id === 'skill-rhythm-drill' ? ['clustered'] : ['overswing']),
  veryScattered: () => ['under-confirmed'],
  allA: () => ['all-a'],
  clustered: (id) => (id === 'skill-rhythm-drill' ? ['clustered'] : ['overswing']),
};

for (const [id, choice, name] of drills) {
  const config = skillSessionConfigs[id]!;
  const area = `${name} (transition reading)`;
  for (const [label, shooter] of Object.entries(shooters)) {
    if (label === 'vertical' && id === 'skill-rhythm-drill') continue;
    for (const reps of [2, 3, 5]) {
      let right = 0; let wrongNamed = 0; const seen = new Map<string, number>();
      for (let i = 0; i < N; i += 1) {
        const k = kinds(config, choice, reps, shooter);
        const got = k.allA ? [...k.ids, 'all-a'] : k.ids;
        got.forEach((g) => seen.set(g, (seen.get(g) ?? 0) + 1));
        const w = want[label]!(id);
        if (w.length ? got.some((g) => w.includes(g)) : !got.filter((g) => g !== 'all-a').length) right += 1;
        if (got.some((g) => g !== 'all-a' && !w.includes(g))) wrongNamed += 1;
      }
      const pct = (n: number) => Math.round((100 * n) / N);
      const top = [...seen.entries()].sort((a, b) => b[1] - a[1]).map(([g, c]) => `${g} ${pct(c)}%`).join(', ') || 'nothing';
      const goalRight = label === 'clean' ? 85 : 70;
      const ok = pct(right) >= goalRight && pct(wrongNamed) <= 15 ? true : pct(right) >= 50 ? 'doubt' : false;
      expect(area, `${label}, ${reps} reps: right ${pct(right)}%, something else named ${pct(wrongNamed)}% (seen: ${top})`, ok);
    }
  }
}

// Special Challenges, the approved Table Start tiles: drags read with the target order, erratic scatter (p. 225), all A (p. 226)
for (const id of ['skill-special-table-loaded', 'skill-special-table-empty']) {
  const config = skillSessionConfigs[id]!;
  const area = `${id === 'skill-special-table-loaded' ? 'Table Start: Loaded Gun' : 'Table Start: Empty Gun'} (Special Challenges reading)`;
  for (const [label, shooter] of Object.entries({ clean: shooters.clean!, dragged: shooters.dragged!, pushed: shooters.pushed!, scattered: shooters.scattered!, veryScattered: shooters.veryScattered!, allA: shooters.allA! })) {
    for (const reps of [2, 3, 5]) {
      const seen = new Map<string, number>(); let right = 0;
      for (let i = 0; i < N; i += 1) {
        const s = { ...session(config, undefined, reps, shooter), targetOrder: 'Left to right' as const };
        const read = readSessionHits(config, [s], own(config));
        const got = [...read.readings.map((r) => r.id), ...(read.allA ? ['all-a'] : [])];
        got.forEach((g) => seen.set(g, (seen.get(g) ?? 0) + 1));
        const w = label === 'dragged' ? ['dragged-off'] : label === 'scattered' || label === 'veryScattered' ? ['under-confirmed'] : label === 'allA' ? ['all-a'] : [];
        if (w.length ? got.some((g) => w.includes(g)) : !got.filter((g) => g !== 'all-a').length) right += 1;
      }
      const pct = (n: number) => Math.round((100 * n) / N);
      const top = [...seen.entries()].sort((a, b) => b[1] - a[1]).map(([g, c]) => `${g} ${pct(c)}%`).join(', ') || 'nothing';
      expect(area, `${label}, ${reps} reps: right ${pct(right)}% (seen: ${top})`, pct(right) >= 70 ? true : pct(right) >= 45 ? 'doubt' : false);
    }
  }
  // scoring check: 2 rounds a target, one M then a make-up A on the left target, the rest A (Comstock, user 2026-12-24)
  const rep: SkillRep = { faults: [], hits: [
    { target: 'Left target', taps: [{ x: -5, y: 40 }, bodyAim, bodyAim] },
    { target: 'Middle target', taps: [bodyAim, bodyAim] },
    { target: 'Right target', taps: [bodyAim, { x: 22.5, y: 55 }] },
  ] };
  const pts = hitFactorPoints(config, rep, 'Minor');
  expect(area, `Hit factor points, make-up shot replaces the miss, one C (minor): ${pts} (expected 5*5 + 3 = 28)`, pts === 28);
  expect(area, `Same rep, major: ${hitFactorPoints(config, rep, 'Major')} (expected 29)`, hitFactorPoints(config, rep, 'Major') === 29);
}

// The order of fire tells a drag off from a drag on (p. 98, 160/161), on the tiles where the order is saved
{
  const config = skillSessionConfigs['skill-special-table-empty']!;
  let off = 0; let on = 0; const n = 300 * SCALE;
  for (let i = 0; i < n; i += 1) {
    const s = { ...session(config, undefined, 5, shooters.dragged!), targetOrder: 'Left to right' as const };
    const ids = readSessionHits(config, [s], own(config)).readings.map((r) => r.id);
    if (ids.includes('dragged-off')) off += 1; if (ids.includes('dragged-on')) on += 1;
  }
  expect('Table Start: Empty Gun (Special Challenges reading)', `Shots dragged toward the next target, left to right: "dragged off" ${Math.round(100 * off / n)}%, "dragged on" ${Math.round(100 * on / n)}%`, off / n >= 0.7 && on / n <= 0.1);
  let off2 = 0; let on2 = 0;
  for (let i = 0; i < n; i += 1) {
    const s = { ...session(config, undefined, 5, shooters.early!), targetOrder: 'Left to right' as const };
    const ids = readSessionHits(config, [s], own(config)).readings.map((r) => r.id);
    if (ids.includes('dragged-off')) off2 += 1; if (ids.includes('dragged-on')) on2 += 1;
  }
  expect('Table Start: Empty Gun (Special Challenges reading)', `Shots broken early (back toward the target before), left to right: "dragged on" ${Math.round(100 * on2 / n)}%, "dragged off" ${Math.round(100 * off2 / n)}%`, on2 / n >= 0.7 && off2 / n <= 0.1);
}
void rate;
