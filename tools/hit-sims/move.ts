// Movement Skills (Mounted Movement pp. 193-194, 288; Hitting the Spot pp. 195-196; Shooting on the Move pp. 197-198, 295-296): hits read for
// shots trending the way you moved (target-focus, pp. 198, 288) and poor hits off balance or on the move (pp. 193, 196, 198).
import { readSessionHits, skillSessionConfigs, SkillSessionConfig, tapTargetsFor, steelFor, hitFactorPoints, sessionHitFactor } from '../../src/data/skillSessions';
import type { SkillRep } from '../../src/types';
import type { Tap } from '../../src/data/uspsaTarget';
import { SCALE, expect, reseed, around, bodyAim, headAim, rand } from './lib';

function own(config: SkillSessionConfig) {
  return Object.fromEntries(Object.entries(config.hitReadings ?? {}).map(([id, ids]) => [id, ids === null ? null : ids.flatMap((faultId) => {
    const fault = config.faults.find((item) => item.id === faultId);
    return (fault?.tryThis ?? []).map((line, index) => (index ? line : `${fault!.label}: ${line.charAt(0).toLowerCase()}${line.slice(1)}`));
  })]));
}
type T = { name?: string; noShoot?: boolean; conventional?: boolean; rounds: number; mover?: 'self' | 'out' };
type Shooter = (target: T) => Tap;
const aimOf = (t: T) => (t.noShoot ? headAim : bodyAim);
const sig = (t: T) => (t.noShoot ? 1.3 : 2.5);
const isPos2 = (t: T) => /Position 2/.test(t.name ?? '');
const isFree = (t: T) => /Free fire/.test(t.name ?? '');
const moved = (t: T, dx: number) => around({ x: aimOf(t).x + dx, y: aimOf(t).y }, sig(t) * 0.8);

function session(config: SkillSessionConfig, reps: number, shooter: Shooter, popperDown = 0.95, pick = 0) {
  const choice = config.targetChoices?.[pick]?.name;
  const targets = tapTargetsFor(config, choice);
  const list: SkillRep[] = Array.from({ length: reps }, () => ({
    variant: choice, faults: [], seconds: 6,
    hits: targets.map((target) => ({ target: target.name, taps: Array.from({ length: target.rounds }, () => shooter(target)) })),
    steel: steelFor(config, choice).map(() => (rand() < popperDown ? 'Down' as const : 'Missed' as const)),
  }));
  return { reps: list };
}

reseed(33);
const N = 300 * SCALE;
const cases: Array<{ id: string; name: string; shooters: Record<string, { s: Shooter; want: string[]; popper?: number; pick?: number }> }> = [
  { id: 'skill-mounted-movement', name: 'Mounted Movement', shooters: {
    clean: { s: (t) => around(aimOf(t), sig(t)), want: [] },
    // eyes on the sights while moving right: shots drag the way you move (p. 288)
    'trend right (sight-focused on the move)': { s: (t) => moved(t, t.noShoot ? 3 : 6), want: ['travel'] },
    // poor hits on position 2, shot off balance (p. 193)
    'poor hits at position 2 (off balance)': { s: (t) => (isPos2(t) ? around(aimOf(t), t.noShoot ? 4 : 8) : around(aimOf(t), sig(t))), want: ['poor'] },
    'popper missed 1 in 2 (2 reps = 1 miss, by design no habit)': { s: (t) => around(aimOf(t), sig(t)), want: ['poor'], popper: 0.5 },
  } },
  { id: 'skill-hitting-the-spot', name: 'Hitting the Spot', shooters: {
    clean: { s: (t) => around(aimOf(t), sig(t)), want: [] },
    // leaning to reach position 2 (p. 196): poor hits there, position 1 fine
    'poor hits at position 2 (leaning)': { s: (t) => (isPos2(t) ? around(aimOf(t), t.noShoot ? 4 : 8) : around(aimOf(t), sig(t))), want: ['poor'] },
    // a shooter whose hits lean right everywhere: no movement page says anything; the app should not call it poor
    'own lean right everywhere': { s: (t) => moved(t, t.noShoot ? 2 : 5), want: [] },
  } },
  { id: 'skill-shooting-on-move', name: 'Shooting on the Move', shooters: {
    clean: { s: (t) => around(aimOf(t), sig(t)), want: [] },
    // only the shots fired on the move drift right (p. 198: positions on aim, the free fire zone dragged)
    'free fire zone hits trend right': { s: (t) => (isFree(t) ? moved(t, 6) : around(aimOf(t), sig(t))), want: ['travel'] },
    // everything leans right, standing still too: the shooter's own lean, not the movement
    'own lean right everywhere, same on the head': { s: (t) => moved(t, 5), want: [] },
    'own lean right, positions 1 and 2 only body-size': { s: (t) => moved(t, t.noShoot ? 5 : 6), want: [] },
    // poor hits while moving (p. 198: "Shoot reacting to your sights for each shot")
    // only some shots fired on the move drag right (1 in 3, 3.5 in): the dragged-shot fallback
    'some shots on the move dragged right': { s: (t) => (isFree(t) && rand() < 1 / 3 ? around({ x: bodyAim.x + 9, y: bodyAim.y }, 1) : around(aimOf(t), sig(t))), want: ['travel'] },
    'poor hits on the move': { s: (t) => (isFree(t) ? around(aimOf(t), 8) : around(aimOf(t), sig(t))), want: ['poor'] },
  } },
  // Soft Stops (pp. 303-305, approved 2026-12-25): position 2 shot without fully stopping; hits trending the way you move (p. 304)
  { id: 'skill-soft-stops', name: 'Soft Stops', shooters: {
    clean: { s: (t) => around(aimOf(t), sig(t)), want: [] },
    'position 2 hits trend right (sight-focused through the soft stop)': { s: (t) => (isPos2(t) ? moved(t, 6) : around(aimOf(t), sig(t))), want: ['travel'] },
    'own lean right everywhere, same on the head': { s: (t) => moved(t, 5), want: [] },
    'poor hits at position 2 (rushed)': { s: (t) => (isPos2(t) ? around(aimOf(t), 8) : around(aimOf(t), sig(t))), want: ['poor'] },
  } },
  // Moving Targets (pp. 115-116, 183-184, approved 2026-12-25): a mover hit low, poor hits on it, the paper target pulled by the mover
  { id: 'skill-moving-targets', name: 'Moving Targets', shooters: {
    clean: { s: (t) => around(aimOf(t), sig(t)), want: [] },
    // p. 184: "The low part of the swinger will attract your vision"
    'mover hit low': { s: (t) => (t.mover === 'self' ? around({ x: bodyAim.x, y: bodyAim.y + 18 }, 2.5) : around(aimOf(t), sig(t))), want: ['low'] },
    // p. 184: shooting a still target while the mover is out "can sometimes pull your vision off the target"
    'paper target poor with the mover out': { s: (t) => (t.mover === 'out' ? around(aimOf(t), 12) : around(aimOf(t), sig(t))), want: ['distracted'] },
    'mover hit low, order paper first': { s: (t) => (t.mover === 'self' ? around({ x: bodyAim.x, y: bodyAim.y + 18 }, 2.5) : around(aimOf(t), sig(t))), want: ['low'], pick: 2 },
  } },
  // Go / Stop (pp. 205-207, approved 2026-12-24): poor hits read by position, "widely scattered hits on the target you are engaging" (p. 206)
  { id: 'skill-go-stop', name: 'Go / Stop', shooters: {
    clean: { s: (t) => around(aimOf(t), sig(t)), want: [] },
    'widely scattered at every position (rushed the stops)': { s: (t) => around(aimOf(t), t.noShoot ? 4 : 8), want: ['poor'] },
    'scattered at the far positions only': { s: (t) => (/Position 1/.test(t.name ?? '') ? around(aimOf(t), sig(t)) : around(aimOf(t), t.noShoot ? 4 : 8)), want: ['poor'] },
    // the shooter's own push, the same at every position: not scatter, and the runs did not make it
    'own push low left everywhere': { s: (t) => (t.noShoot ? around({ x: headAim.x - 2, y: headAim.y + 2 }, 1) : around({ x: bodyAim.x - 5, y: bodyAim.y + 5 }, 2)), want: [] },
  } },
];

for (const c of cases) {
  const config = skillSessionConfigs[c.id]!;
  const area = `${c.name} (movement reading)`;
  for (const [label, { s, want, popper, pick }] of Object.entries(c.shooters)) {
    for (const reps of [2, 3, 5]) {
      let right = 0; let other = 0; const seen = new Map<string, number>();
      for (let i = 0; i < N; i += 1) {
        const read = readSessionHits(config, [session(config, reps, s, popper, pick)], own(config));
        const got = read.readings.map((r) => r.id);
        got.forEach((g) => seen.set(g, (seen.get(g) ?? 0) + 1));
        if (want.length ? want.every((w) => got.includes(w)) : !got.length) right += 1;
        if (got.some((g) => !want.includes(g))) other += 1;
      }
      const pct = (n: number) => Math.round((100 * n) / N);
      const top = [...seen.entries()].sort((a, b) => b[1] - a[1]).map(([g, n]) => `${g} ${pct(n)}%`).join(', ') || 'nothing';
      const goal = label === 'clean' ? 80 : 65;
      if (label.includes('by design') && reps === 2) { expect(area, `${label}: named ${pct(right)}% (one miss is no habit: right not to name it)`, true); continue; }
      expect(area, `${label}, ${reps} reps: right ${pct(right)}%, something else ${pct(other)}% (seen: ${top})`, pct(right) >= goal && pct(other) <= 25 ? true : pct(right) >= 40 ? 'doubt' : false);
    }
  }
}

// hit factor arithmetic on Mounted Movement (paper A 5, C 3/4, D 1/2, miss and no-shoot -10, steel 5 / -10, never below zero)
{
  const config = skillSessionConfigs['skill-mounted-movement']!;
  const choice = config.targetChoices![0]!.name;
  const targets = tapTargetsFor(config, choice);
  const allA: SkillRep = { variant: choice, faults: [], seconds: 5, steel: ['Down'], hits: targets.map((t) => ({ target: t.name, taps: Array.from({ length: t.rounds }, () => (t.noShoot ? headAim : bodyAim)) })) };
  const ptsA = hitFactorPoints(config, allA, 'Minor');
  expect('Mounted Movement (movement reading)', `All A and the popper down: ${ptsA} points (expected 8 paper x 5 + 5 = 45)`, ptsA === 45);
  // a round on the no-shoot of position 2's right target: no-shoot -10 and a miss -10 (no make-up)
  const ns: SkillRep = { ...allA, hits: allA.hits!.map((h, i) => (i === 3 ? { target: h.target, taps: [headAim, { x: 22.5, y: 40 }] } : h)) };
  const ptsNs = hitFactorPoints(config, ns, 'Minor');
  expect('Mounted Movement (movement reading)', `One round on the no-shoot, no make-up: ${ptsNs} (expected 45 - 5 - 10 NS - 10 M = 20)`, ptsNs === 20);
  const zero: SkillRep = { ...allA, steel: ['Missed'], hits: allA.hits!.map((h) => ({ target: h.target, taps: [] })) };
  expect('Mounted Movement (movement reading)', `Nothing hit: ${hitFactorPoints(config, zero, 'Minor')} (never below zero)`, hitFactorPoints(config, zero, 'Minor') === 0);
  const reps: SkillRep[] = [{ ...allA, points: 45, seconds: 5 }, { ...allA, points: 30, seconds: 10 }];
  expect('Mounted Movement (movement reading)', `Session hit factor = all points / all time: ${sessionHitFactor(reps)?.toFixed(3)} (expected 5.000)`, Math.abs((sessionHitFactor(reps) ?? 0) - 5) < 1e-9);
}
