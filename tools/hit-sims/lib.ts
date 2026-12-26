// Shared helpers for the simulations: a seeded random number source and made-up shooters.
import type { Tap } from '../../src/data/uspsaTarget';
import { bodyAim, headAim } from '../../src/data/uspsaTarget';

// SIM_SCALE=5 runs five times as many made-up sessions in every check (user, 2026-12-25: "do 5x as many simulations")
export const SCALE = Number(process.env.SIM_SCALE ?? 1);

let seed = 12345;
export const reseed = (s: number) => { seed = s; };
export const rand = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
export const gauss = () => { const u = Math.max(1e-9, rand()); const v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

// y runs down the target, so "low" is +y and "left" is -x
export const DIR: Record<string, { x: number; y: number }> = {
  right: { x: 1, y: 0 }, 'high-right': { x: Math.SQRT1_2, y: -Math.SQRT1_2 }, high: { x: 0, y: -1 }, 'high-left': { x: -Math.SQRT1_2, y: -Math.SQRT1_2 },
  left: { x: -1, y: 0 }, 'low-left': { x: -Math.SQRT1_2, y: Math.SQRT1_2 }, low: { x: 0, y: 1 }, 'low-right': { x: Math.SQRT1_2, y: Math.SQRT1_2 },
};

export const around = (aim: Tap, sigma: number, sigmaY = sigma): Tap => ({ x: aim.x + gauss() * sigma, y: aim.y + gauss() * sigmaY });
// n hits round the aim point, sigma cm in each direction
export const group = (n: number, sigma: number, aim: Tap = bodyAim, sigmaY = sigma) => Array.from({ length: n }, () => around(aim, sigma, sigmaY));
// a group with a share of its hits pushed `dist` cm one way (the book's "tail")
export function tail(n: number, sigma: number, dir: string, share: number, dist: number, aim: Tap = bodyAim) {
  const pushed = Math.round(n * share);
  return [...group(n - pushed, sigma, aim), ...Array.from({ length: pushed }, () => {
    const d = dist * (0.8 + 0.4 * rand());
    return around({ x: aim.x + DIR[dir]!.x * d, y: aim.y + DIR[dir]!.y * d }, sigma * 0.6);
  })];
}
export const shifted = (n: number, sigma: number, dx: number, dy: number) => group(n, sigma, { x: bodyAim.x + dx, y: bodyAim.y + dy });
export { bodyAim, headAim };

// run a check many times and report the share where it came true
export function rate(times: number, check: () => boolean) { let yes = 0; for (let i = 0; i < times; i += 1) if (check()) yes += 1; return Math.round((100 * yes) / times); }

const results: Array<{ area: string; name: string; ok: boolean | 'doubt'; detail: string }> = [];
export function expect(area: string, name: string, ok: boolean | 'doubt', detail = '') { results.push({ area, name, ok, detail }); }
export function report() {
  const mark = (ok: boolean | 'doubt') => (ok === true ? 'PASS ' : ok === 'doubt' ? 'DOUBT' : 'FAIL ');
  let area = '';
  results.forEach((r) => { if (r.area !== area) { area = r.area; console.log(`\n== ${area}`); } console.log(`${mark(r.ok)} ${r.name}${r.detail ? ` :: ${r.detail}` : ''}`); });
  const count = (ok: boolean | 'doubt') => results.filter((r) => r.ok === ok).length;
  console.log(`\nTOTAL ${results.length}: ${count(true)} pass, ${count('doubt')} doubt, ${count(false)} fail`);
}
