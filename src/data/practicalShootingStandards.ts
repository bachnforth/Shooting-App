import { Drill } from '../types';

// The book's standard drills with their par times (user, 2026-12-06: "you can add these to the drills section").
// Practical Shooting Training (Ben Stoeger & Joel Park): Level 2 (B class) live fire p. 79, dry fire p. 80;
// Level 3 (Master and Grandmaster) live fire p. 141, dry fire p. 142. Times are seconds at 3, 7, 10, 15 and 25 yards
// (null where the book prints n/a). Transcribed from the user's photos in assets/resources/Practical Shooting Training.
const source = 'Practical Shooting Training (Ben Stoeger & Joel Park)';
const yards = [3, 7, 10, 15, 25];
type Times = Array<number | null>;
type Row = {
  id: string; name: string; category: Drill['category']; description: string; oneTarget?: boolean;
  steps: string[]; rounds: number; magazines: number[]; loadoutNote?: string;
  // goal draw / reload times as printed, in seconds (B class live and dry are the same on every row)
  goal: { title: string; b: string; mLive: string; mDry: string };
  bLive: Times; bDry: Times; mLive: Times; mDry: Times;
};

const rows: Row[] = [
  {
    id: 'one-per-target', name: 'One Per Target', category: 'Speed', description: 'Draw and fire one round into each of three targets.',
    steps: ['On the signal, draw and fire 1 round into each target.'], rounds: 3, magazines: [3],
    goal: { title: 'Goal draw time', b: '1.2', mLive: '1.0', mDry: '1.2' },
    bLive: [2.3, 2.5, 3, 4, 5], bDry: [2, 2.2, 2.5, 3, 3.5], mLive: [1.6, 1.8, 2, 2.5, 3], mDry: [1.6, 1.8, 2, 2.5, 3],
  },
  {
    id: 'pairs-one-target', name: 'Pairs on One Target', category: 'Speed', description: 'Draw and fire a pair into one target.', oneTarget: true,
    steps: ['On the signal, draw and fire 2 rounds into the target.'], rounds: 2, magazines: [2],
    goal: { title: 'Goal draw time', b: '1.2', mLive: '1.0', mDry: '1.2' },
    bLive: [1.4, 1.5, 1.8, 2, 2.5], bDry: [1.2, 1.4, 1.5, 1.8, 2.2], mLive: [1.2, 1.4, 1.6, 1.8, 2], mDry: [1, 1.1, 1.3, 1.6, 2],
  },
  {
    id: 'four-aces', name: '4 Aces', category: 'Reload', description: 'Draw, fire a pair into one target, reload and fire another pair.', oneTarget: true,
    steps: ['On the signal, draw and fire 2 rounds into the target.', 'Reload.', 'Fire 2 more rounds into the target.'], rounds: 4, magazines: [2, 2],
    goal: { title: 'Goal draw / reload times', b: '1.2 / 1.5', mLive: '1.2 / 1.2', mDry: '1.2 / 1.2' },
    bLive: [3.5, 3.5, 4, 4.5, 6], bDry: [3, 3.5, 3.8, 4, 5], mLive: [2.3, 2.5, 3, 3.5, 4], mDry: [2.3, 2.5, 2.8, 3.2, 3.8],
  },
  {
    id: 'bill-drill', name: 'Bill Drill', category: 'Speed', description: 'Draw and fire six rounds into one target.', oneTarget: true,
    steps: ['On the signal, draw and fire 6 rounds into the target.'], rounds: 6, magazines: [6],
    goal: { title: 'Goal draw time', b: '1.2', mLive: '1.0', mDry: '1.2' },
    bLive: [2.3, 2.5, 2.8, 4, 5], bDry: [2, 2.2, 2.5, 3, 3.5], mLive: [1.8, 2, 2.2, 2.8, 3.5], mDry: [1.6, 1.8, 2, 2.5, 3],
  },
  {
    id: 'bill-reload-bill', name: 'Bill / Reload / Bill', category: 'Reload', description: 'Draw, fire six rounds into one target, reload and fire six more.', oneTarget: true,
    steps: ['On the signal, draw and fire 6 rounds into the target.', 'Reload.', 'Fire 6 more rounds into the target.'], rounds: 12, magazines: [6, 6],
    goal: { title: 'Goal draw / reload times', b: '1.2 / 1.5', mLive: '1.2 / 1.2', mDry: '1.2 / 1.2' },
    bLive: [5.5, 6, 7.5, 9, 10], bDry: [5, 5.5, 6.5, 7, 8], mLive: [3.8, 4.3, 5, 6, 7.5], mDry: [3.5, 3.8, 4, 4.5, 5],
  },
  {
    id: 'blake-drill', name: 'Blake Drill', category: 'Speed', description: 'Draw and fire a pair into each of three targets.',
    steps: ['On the signal, draw and fire 2 rounds into each target.'], rounds: 6, magazines: [6],
    goal: { title: 'Goal draw time', b: '1.2', mLive: '1.0', mDry: '1.2' },
    bLive: [2.8, 3, 3.5, 4, 6], bDry: [2.5, 2.8, 3, 3.5, 5], mLive: [2.2, 2.5, 3, 3.5, 4], mDry: [2, 2.2, 2.5, 3, 3.8],
  },
  {
    id: 'el-prez', name: 'El Prez', category: 'Reload', description: 'Turn, draw, fire a pair into each of three targets, reload and fire another pair into each.',
    steps: ['On the signal, turn, draw and fire 2 rounds into each target.', 'Reload.', 'Fire 2 more rounds into each target.'], rounds: 12, magazines: [6, 6],
    goal: { title: 'Goal draw / reload times', b: '1.5 / 1.5', mLive: '1.2 / 1.2', mDry: '1.2 / 1.2' },
    bLive: [6, 6.5, 7.5, 9, 12], bDry: [5, 5.5, 6, 8, 10], mLive: [5, 5.5, 6, 8, 10], mDry: [4.5, 5, 5.5, 6.5, 8],
  },
  {
    id: 'criss-cross', name: 'Criss Cross', category: 'Speed', description: 'Draw and fire on the six A zones of three targets in a criss-cross pattern.',
    steps: ['On the signal, draw and engage each of the 6 A zones (the head and body A zones of the three targets) in a criss-cross pattern.'],
    rounds: 0, magazines: [], loadoutNote: 'The book does not print a round count.',
    goal: { title: 'Goal draw / reload times (to a head in brackets)', b: '1.2 (1.5) / 1.5 (2.0)', mLive: '1.0 (1.3) / 1.2 (1.5)', mDry: '1.2 (1.5) / 1.5 (2.0)' },
    bLive: [6, 10, 12, 15, null], bDry: [5, 7, 10, 12, null], mLive: [5, 6, 7, 8, null], mDry: [4.8, 5.8, 6.2, 7.5, null],
  },
  {
    id: 'strong-hand-only', name: 'Strong Hand Only', category: 'Accuracy', description: 'Draw and fire a pair into each of three targets with your strong hand only.',
    steps: ['On the signal, draw and fire 2 rounds into each target, strong hand only.'], rounds: 6, magazines: [6],
    goal: { title: 'Goal draw time', b: '1.5', mLive: '1.5', mDry: '1.5' },
    bLive: [4, 6, 7, 10, null], bDry: [3.5, 5, 6, 8, null], mLive: [3, 3.5, 3.8, 5, null], mDry: [2.5, 2.8, 3, 3.7, null],
  },
  {
    id: 'weak-hand-only', name: 'Weak Hand Only', category: 'Accuracy', description: 'Draw, pass the gun to your weak hand and fire a pair into each of three targets.',
    steps: ['On the signal, draw, transfer the handgun to your weak hand and fire 2 rounds into each target, weak hand only.'], rounds: 6, magazines: [6],
    goal: { title: 'Goal draw time with the transfer', b: '2.5', mLive: '2.2', mDry: '1.7' },
    bLive: [6, 8, 10, 12, null], bDry: [5, 7, 9, 10, null], mLive: [3.5, 3.8, 4, 5.5, null], mDry: [2.7, 3, 3.5, 4.2, null],
  },
];

const groups = [
  { key: 'bLive', label: 'B class, live fire' },
  { key: 'bDry', label: 'B class, dry fire' },
  { key: 'mLive', label: 'Master and Grandmaster, live fire' },
  { key: 'mDry', label: 'Master and Grandmaster, dry fire' },
] as const;

const shown = (times: Times) => times.map((time) => (time === null ? 'n/a' : String(time))).join(' / ');

function course(row: Row) {
  const distances = yards.filter((_, index) => row.bLive[index] !== null);
  const at = `${distances.slice(0, -1).join(', ')} or ${distances[distances.length - 1]} yards`;
  const targets = row.oneTarget ? 'Target: one USPSA target.' : 'Targets: three USPSA targets in a row with 1 yard between them.';
  const start = row.id === 'el-prez' ? 'Start at the cone with your back to the targets and the handgun holstered.' : 'Start at the cone with the handgun holstered.';
  const goalLine = `• ${row.goal.title}: B class ${row.goal.b} s; Master and Grandmaster ${row.goal.mLive === row.goal.mDry ? `${row.goal.mLive} s` : `${row.goal.mLive} s live, ${row.goal.mDry} s dry`}`;
  return `${targets} Mark the shooting position with a cone at ${at}.

String 1:
${[start, ...row.steps].map((step, index) => `${index + 1}. ${step}`).join('\n')}

Scoring: STANDARDS (par times in seconds at ${distances.join(' / ')} yards)
${groups.map((group) => `• ${group.label}: ${shown(row[group.key].slice(0, distances.length))}`).join('\n')}
${goalLine}
• Add time for the start: surrender 0.2 s, facing uprange 0.2 s, unloaded 2 s (B class); surrender 0.1 s, facing uprange 0.2 s, unloaded 1 s (Master and Grandmaster)
• At 15 yards or more, live fire: 5% less with a red dot and 5% less when scoring major (10% for both); dry fire: 10% less with a red dot
• Make the time 9 times out of 10 to show proficiency; one attempt does not mean much`;
}

export const practicalShootingStandards: Drill[] = rows.map((row) => ({
  id: `pst-${row.id}`, name: row.name, category: row.category, description: row.description,
  courseOfFire: course(row),
  distanceYards: 0, rounds: row.rounds, scoring: 'Time', builtIn: true, collection: 'Drill', targetFormat: 'USPSA/IPSC', source,
  timeStandards: groups.flatMap((group) => row[group.key].flatMap((seconds, index) => (seconds === null ? [] : [{ group: group.label, label: `${yards[index]} yd`, seconds }]))),
  loadout: [{
    title: 'Course loadout', note: row.loadoutNote,
    magazines: row.magazines.length ? row.magazines.map((rounds, index) => ({ label: row.magazines.length > 1 ? `Magazine ${index + 1}` : 'Magazine', rounds })) : [{ label: 'Magazine', rounds: 'Full' as const }],
  }],
}));

