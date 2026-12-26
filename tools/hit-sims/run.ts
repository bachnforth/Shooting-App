import { report } from './lib';
const parts = (process.argv[2] ?? 'marks').split(',');
for (const p of parts) await import(`./${p}.ts`);
report();
