import { Drill } from '../types';

// The book's standard drills (user, 2026-12-06: "you can add these to the drills section"), from Practical Shooting Training
// (Ben Stoeger & Joel Park), pp. 79-80 and 141-142. No par times (user, 2026-12-06: "This isn't really a dryfire app, so let's
// remove those par times. Additionally, the b class/master/grand master selections are unnecessary for the app. Those are just
// targets the book uses for progression."; then chose "No par times"). Hit-factor scoring (user, 2026-12-06: "The drill uses USPSA
// style targets, so let's use HF scoring."): Score a run is the shared hit-factor scorecard with a Distance choice, and Your progress
// draws one line per distance. Distances are those the book prints times for (no 25 yd where it prints n/a).
const source = 'Practical Shooting Training (Ben Stoeger & Joel Park)';
type Row = {
  id: string; name: string; category: Drill['category']; description: string; oneTarget?: boolean;
  steps: string[]; rounds: number; magazines: number[]; yards: number[];
};
const allYards = [3, 7, 10, 15, 25];
const to15 = [3, 7, 10, 15];

const rows: Row[] = [
  {
    id: 'one-per-target', name: 'One Per Target', category: 'Speed', description: 'Draw and fire one round into each of three targets.',
    steps: ['On the signal, draw and fire 1 round into each target.'], rounds: 3, magazines: [3], yards: allYards,
  },
  {
    id: 'pairs-one-target', name: 'Pairs on One Target', category: 'Speed', description: 'Draw and fire a pair into one target.', oneTarget: true,
    steps: ['On the signal, draw and fire 2 rounds into the target.'], rounds: 2, magazines: [2], yards: allYards,
  },
  {
    id: 'four-aces', name: '4 Aces', category: 'Reload', description: 'Draw, fire a pair into one target, reload and fire another pair.', oneTarget: true,
    steps: ['On the signal, draw and fire 2 rounds into the target.', 'Reload.', 'Fire 2 more rounds into the target.'], rounds: 4, magazines: [2, 2], yards: allYards,
  },
  {
    id: 'bill-drill', name: 'Bill Drill', category: 'Speed', description: 'Draw and fire six rounds into one target.', oneTarget: true,
    steps: ['On the signal, draw and fire 6 rounds into the target.'], rounds: 6, magazines: [6], yards: allYards,
  },
  {
    id: 'bill-reload-bill', name: 'Bill / Reload / Bill', category: 'Reload', description: 'Draw, fire six rounds into one target, reload and fire six more.', oneTarget: true,
    steps: ['On the signal, draw and fire 6 rounds into the target.', 'Reload.', 'Fire 6 more rounds into the target.'], rounds: 12, magazines: [6, 6], yards: allYards,
  },
  {
    id: 'blake-drill', name: 'Blake Drill', category: 'Speed', description: 'Draw and fire a pair into each of three targets.',
    steps: ['On the signal, draw and fire 2 rounds into each target.'], rounds: 6, magazines: [6], yards: allYards,
  },
  {
    id: 'el-prez', name: 'El Prez', category: 'Reload', description: 'Turn, draw, fire a pair into each of three targets, reload and fire another pair into each.',
    steps: ['On the signal, turn, draw and fire 2 rounds into each target.', 'Reload.', 'Fire 2 more rounds into each target.'], rounds: 12, magazines: [6, 6], yards: allYards,
  },
  {
    // 12 rounds and one reload (user, 2026-12-06, a screenshot: "Round count: 12 rounds", "Reloads: 1", "two passes across the targets,
    // alternating between the upper and lower A-zones, with a mandatory reload between passes", "four rounds per target"); the book
    // prints only "Engage each of the 6 A zones in a criss cross pattern" and a goal reload time. Two rounds per A zone is our reading.
    id: 'criss-cross', name: 'Criss Cross', category: 'Reload', description: 'Draw and fire a pair into each of the six A\u00A0zones of three targets in a criss-cross pattern, with a reload halfway.',
    steps: [
      'On the signal, draw and fire 2 rounds into one A\u00A0zone of each target, alternating head and body A\u00A0zones from target to target.',
      'Reload.',
      'Fire 2 rounds into the other A\u00A0zone of each target, again alternating head and body.',
    ],
    rounds: 12, magazines: [6, 6], yards: to15,
  },
  {
    id: 'strong-hand-only', name: 'Strong Hand Only', category: 'Accuracy', description: 'Draw and fire a pair into each of three targets with your strong hand only.',
    steps: ['On the signal, draw and fire 2 rounds into each target, strong hand only.'], rounds: 6, magazines: [6], yards: to15,
  },
  {
    id: 'weak-hand-only', name: 'Weak Hand Only', category: 'Accuracy', description: 'Draw, pass the gun to your weak hand and fire a pair into each of three targets.',
    steps: ['On the signal, draw, transfer the handgun to your weak hand and fire 2 rounds into each target, weak hand only.'], rounds: 6, magazines: [6], yards: to15,
  },
];

function course(row: Row) {
  // the three-target drills have a setup drawing (targets, 1 yd spacing, distances) and no setup text; no cone (user, 2026-12-07:
  // "Remove the 'mark the shooting position with a cone' blurb", "COF should read something like 'start at the desired distance...'").
  // The one-target drills have no "Target:" line either; their description says to move back, as on the Skills (app review S2, user
  // 2026-12-12: "search the app for other places this target line appears and adjust it to be uniform with our fix earlier")
  const start = row.id === 'el-prez' ? 'Start at the desired distance with your back to the targets and the handgun holstered.' : 'Start at the desired distance with the handgun holstered.';
  // the Scoring card as on the book's other hit-factor drills (Accelerator, MXAD, Track the A Zone)
  return `String 1:
${[start, ...row.steps].map((step, index) => `${index + 1}. ${step}`).join('\n')}

Scoring: HIT FACTOR
• Hit factor: total points divided by raw time`;
}

export const practicalShootingStandards: Drill[] = rows.map((row) => ({
  id: `pst-${row.id}`, name: row.name, category: row.category,
  description: row.oneTarget ? `${row.description} Start at ${row.yards[0]} yards, and move back as you become proficient at closer ranges, out to ${row.yards[row.yards.length - 1]} yards.` : row.description,
  courseOfFire: course(row),
  distanceYards: 0, rounds: row.rounds, scoring: 'Hit Factor', builtIn: true, collection: 'Drill', targetFormat: 'USPSA/IPSC', source,
  distanceChoices: row.yards.map((yards) => `${yards} yd`),
  loadout: [{
    title: 'Course loadout',
    magazines: row.magazines.map((rounds, index) => ({ label: row.magazines.length > 1 ? `Magazine ${index + 1}` : 'Magazine', rounds })),
  }],
}));
