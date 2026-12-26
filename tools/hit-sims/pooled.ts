// Scorecards that pool every target's taps on one picture (classifiers, multi-target standards): what does a clean or dragging shooter get?
import { patternOf } from '../../src/data/hitGroups';
import { SCALE, expect, rate, reseed, around, bodyAim, rand } from './lib';
reseed(77);
const A = 'Scorecards with tapped hits (all targets on one picture)';
// El Prez: 2 on each of 3 targets left to right, reload, 2 on each again; a shooter who drags the last shot off each target half the time
const elprez = (drag: boolean) => Array.from({ length: 12 }, (_, i) => {
  const t = Math.floor(i / 2) % 3; const last = i % 2 === 1;
  return drag && last && t < 2 && rand() < 0.5 ? around({ x: bodyAim.x + 9, y: bodyAim.y }, 1.2) : around(bodyAim, 2.5);
});
const cleanNamed = rate(500 * SCALE, () => patternOf(elprez(false)).length > 0);
expect(A, `El Prez, clean shooter: a pattern saved in ${cleanNamed}% of runs`, cleanNamed <= 10);
const dragNamed = rate(500 * SCALE, () => patternOf(elprez(true)).some((d) => d.includes('right')));
expect(A, `El Prez, last shot dragged off toward the next target half the time: History says a "right" pattern in ${dragNamed}% of runs`, 'doubt', 'pooled taps cannot tell which target a hit was on, so a drag shows only as a direction with no transition meaning; no grip advice is given (correct), but History\'s Pattern line names it');
