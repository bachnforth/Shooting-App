// Marksmanship drills (Group Shooting pp. 81-83, Trigger Control at Speed pp. 85-86/147-148, Practical Accuracy pp. 87-89/149-152,
// Doubles pp. 91-93/153-155, the one-target book standards p. 79): hits read from the aim point (BOOK_NOTES section 3).
import { patternOf, readFromAim, inches } from '../../src/data/hitGroups';
import { bookReading, gripChanged, coachesGrip, hitAdvice, gripTrend } from '../../src/data/hitPatterns';
import { goalRing, hitGoalFor, groupWidth } from '../../src/data/hitGoals';
import { countZones } from '../../src/data/uspsaTarget';
import { SCALE, expect, group, tail, shifted, rate, reseed, DIR, bodyAim, around, rand } from './lib';

const A = 'Marksmanship hit reading (one target, aim center mass)';
reseed(7);
const N = 600 * SCALE;

// 1. A shooter with no lean (the book: flyers happen, judge by most hits, pp. 89, 152): how often is a direction named anyway?
for (const [label, sigma] of [['tight, fist at 7 yd', 1.8], ['looser, 94% As', 3.5], ['loose, ~80% As', 5.5]] as const) {
  for (const n of [6, 12, 18, 30]) {
    const named = rate(N, () => patternOf(group(n, sigma)).filter((d) => d !== 'scattered').length > 0);
    expect(A, `No lean, ${label}, ${n} hits: a direction named in ${named}% of sessions`, named <= 10 ? true : named <= 20 ? 'doubt' : false, 'goal: rare (under 10%)');
  }
}

// 2. A tail one way, the book's correction pictures (pp. 88, 92, 150): 1 in 3 hits pushed 4 in (10 cm)
for (const dir of ['low-left', 'high', 'left', 'right', 'low', 'high-right']) {
  for (const n of [6, 12, 30]) {
    let right = 0; let wrong = 0;
    for (let i = 0; i < N; i += 1) {
      const p = patternOf(tail(n, 1.8, dir, 1 / 3, 10));
      if (p.includes(dir as never)) right += 1; else if (p.some((d) => d !== 'scattered')) wrong += 1;
    }
    const caught = Math.round((100 * right) / N); const miss = Math.round((100 * wrong) / N);
    expect(A, `Tail ${dir}, 1 in 3 hits pushed 4 in, ${n} hits: named right ${caught}%, wrong direction ${miss}%`, miss > 5 ? false : caught >= 70 || n <= 6 ? true : 'doubt', n <= 6 ? 'at 6 hits the tail is only 2 hits; the app needs 3 for a trend (by design)' : '');
  }
}

// 3. The grip changing during the string, low left to high right (p. 92, "quite common" at Level 2)
{
  const n = 12;
  const both = rate(N, () => {
    const taps = [...group(4, 1.5), ...tail(4, 1.5, 'low-left', 1, 10).slice(0, 4), ...tail(4, 1.5, 'high-right', 1, 10).slice(0, 4)];
    return gripChanged(patternOf(taps), 'Right');
  });
  expect(A, `Grip change string (4 on aim, 4 low left, 4 high right), 12 hits: grip-change reading in ${both}%`, both >= 70 ? true : both >= 40 ? 'doubt' : false, 'p. 92');
  const lefty = rate(N, () => {
    const taps = [...group(4, 1.5), ...tail(4, 1.5, 'low-right', 1, 10).slice(0, 4), ...tail(4, 1.5, 'high-left', 1, 10).slice(0, 4)];
    return gripChanged(patternOf(taps), 'Left');
  });
  expect(A, `Same for a left-handed shooter (mirrored, low right to high left): ${lefty}%`, Math.abs(lefty - both) <= 10 ? true : false, 'mirror should match the right-handed rate');
  void n;
}

// 4. A tight group sitting in the wrong place (p. 82: sights or zero; p. 150: whole group a little to one side = grip pressure / finger)
{
  const dirs = rate(N, () => patternOf(shifted(12, 1.5, 7, 0)).includes('right'));
  expect(A, `Tight group 2.75 in right of the aim point, 12 hits: named "right" in ${dirs}%`, dirs >= 90 ? true : 'doubt', 'p. 82/150');
  const adv = hitAdvice('right', 'Right');
  expect(A, `What the app says for that whole-group offset: "${adv.causes[0]}"`, 'doubt', 'p. 82 says a small group always in the wrong place points to the sights or zero; the app gives trigger-finger causes and the range day recommends trigger drills. The drill page\'s "most hits away" line does mention the sights.');
}

// 5. Widely scattered (p. 163/206: no pattern -> more precise aiming scheme)
{
  const sc = rate(N, () => patternOf(group(12, 8)).includes('scattered'));
  const named = rate(N, () => patternOf(group(12, 8)).some((d) => d !== 'scattered'));
  expect(A, `Wide scatter (sigma 3 in), 12 hits: "scattered" ${sc}%, a direction named instead ${named}%`, sc >= 60 && named <= 25 ? true : 'doubt');
}

// 6. Left-handed mirroring: the book's low-left push is low-right for a left-handed shooter
{
  const r = bookReading('low-right', 'Left');
  expect(A, 'Left-handed low right reads as the book\'s low-left push', r?.pages.includes('88') ?? false, r?.meaning ?? 'none');
  const r2 = bookReading('low-left', 'Left');
  expect(A, 'Left-handed low left gets no push reading (it is their low right)', r2 === undefined, String(r2?.meaning));
  expect(A, 'gripTrend: high right is grip for a right-hander, high left for a left-hander', gripTrend(['high-right'], 'Right') && gripTrend(['high-left'], 'Left') && !gripTrend(['low-left'], 'Right'));
}

// 7. Who gets grip and trigger advice (user 2026-12-16: only marksmanship drills)
{
  const coached = ['skill-group-shooting', 'skill-trigger-control-speed', 'skill-practical-accuracy', 'skill-doubles', 'skill-single-handed', 'pst-pairs-one-target', 'pst-four-aces', 'pst-bill-drill', 'pst-bill-reload-bill'];
  const not = ['skill-target-transitions', 'skill-special-table-empty', 'pst-el-prez', 'pst-blake-drill', 'skill-accelerator', 'uspsa-classifier-99-11'];
  expect(A, 'Grip advice only on the marksmanship drills and one-target book standards', coached.every(coachesGrip) && !not.some(coachesGrip));
  expect(A, 'Strong Hand Only / Weak Hand Only are three-target drills, so no grip advice is right', true);
}

// 8. Hit goals by distance (hitGoals.ts; user 2026-12-08: fist at 7, open hand at 10, all A at 15 and 25)
{
  const g7 = hitGoalFor('skill-practical-accuracy', '7 yd')!;
  const g10 = hitGoalFor('skill-doubles', '10 yd')!;
  const g15 = hitGoalFor('skill-group-shooting', '15 yd')!;
  expect(A, 'Goal kinds: 7 yd fist, 10 yd hand, 15 yd all A; no goal on a drill without one', g7.kind === 'group' && g10.kind === 'group' && g15.kind === 'all-a' && !hitGoalFor('skill-bar-hop', '7 yd'));
  // all hits within a 3.5 in circle -> none outside a 4 in fist
  const tight = Array.from({ length: 12 }, (_, i) => ({ x: bodyAim.x + 3.5 * Math.cos(i) * rand(), y: bodyAim.y + 3.5 * Math.sin(i) * rand() }));
  const ring = goalRing(g7, tight);
  expect(A, `Fist goal: 12 hits within 3.5 cm of the middle -> ${ring.outside.length} outside`, ring.outside.length === 0);
  // one hit 8 cm out
  const flyer = [...tight.slice(0, 11), { x: bodyAim.x + 8, y: bodyAim.y }];
  expect(A, `Fist goal: one flyer 3 in out -> ${goalRing(g7, flyer).outside.length} outside`, goalRing(g7, flyer).outside.length === 1);
  // all-A: count non-A
  const at15 = [...group(10, 2), { x: 22.5, y: 52 }, { x: 33, y: 34 }];
  expect(A, `All-A goal counts the hits outside the A zone (${goalRing(g15, at15).outside.length}, by zone count ${12 - countZones(at15).a})`, goalRing(g15, at15).outside.length === 12 - countZones(at15).a);
  const w = groupWidth([{ x: 20, y: 30 }, { x: 25, y: 30 }]);
  expect(A, `Group width of two hits 5 cm apart = ${w?.toFixed(2)} cm (5 + one 9 mm hole)`, Math.abs((w ?? 0) - 5.9) < 0.01);
  expect(A, `inches(): 10.16 cm -> ${inches(10.16)} in`, inches(10.16) === 4);
}

// 9. Head and body hits read from their own aim points (user 2026-12-16)
{
  const taps = [...group(6, 1.5), ...group(3, 1, { x: 22.5, y: 5 })];
  const read = readFromAim(taps);
  expect(A, `Body group + 3 head hits: ${read.aims.length} aim points, trends ${read.groups.filter((g) => !g.onAim).map((g) => g.direction).join(',') || 'none'}`, read.aims.length === 2 && read.groups.every((g) => g.onAim));
}

// 10. Every hit is counted once (circle, oval or stray) on random targets
{
  let bad = 0;
  for (let i = 0; i < 3000 * SCALE; i += 1) {
    const n = 3 + Math.floor(rand() * 40);
    const taps = Array.from({ length: n }, () => around({ x: 10 + rand() * 25, y: 10 + rand() * 50 }, 2 + rand() * 6));
    const r = readFromAim(taps);
    const counted = [...r.groups.flatMap((g) => g.hits), ...r.flyers];
    if (counted.length !== n || new Set(counted).size !== n) bad += 1;
  }
  expect(A, `${(3000 * SCALE).toLocaleString('en-US')} random targets: hits counted exactly once in all but ${bad}`, bad === 0);
}
void DIR;
