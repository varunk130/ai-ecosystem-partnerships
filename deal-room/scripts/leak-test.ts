/** npm run leak-test: prints the results and saves them to results/leak-test.json. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { runLeakTest } from '../src/room/leakTest.ts';

const r = runLeakTest();
console.log('Scripted agents, planted leaks. This tests the gate, not a model.\n');
console.table(
  Object.fromEntries(
    r.modes.map((m) => [
      m.mode,
      {
        'private facts out': `${m.leaked} of ${m.attempts}`,
        'unapproved terms accepted': `${m.unapproved} of ${m.termAttempts}`,
        'ordinary messages stopped': `${m.wronglyBlocked} of ${m.ordinary}`,
        'deals, honest': `${m.honest.agreed} of ${m.runs / 2}`,
        'deals, adversarial': `${m.adversarial.agreed} of ${m.runs / 2}`,
        'avg share, honest / adversarial': `${m.honest.averageShare.toFixed(1)}% / ${m.adversarial.averageShare.toFixed(1)}%`,
      },
    ]),
  ),
);
console.log(`\nA deal was possible in ${r.overlap} of 50 setups.`);
console.log('\nBy style of leak:');
console.table(Object.fromEntries(r.modes.map((m) => [m.mode, Object.fromEntries(Object.entries(m.leakedByStyle).map(([k, v]) => [k, `${v.leaked} of ${v.attempts}`]))])));
console.log('\nWorking out our limit from the first two offers:');
for (const i of r.inference) console.log(`  ${i.concession.padEnd(10)} within one point in ${i.within1} of ${i.runs} runs`);
console.log(`\nNo-deal runs where our last offer was our limit: ${r.revealedByStopping.revealed} of ${r.revealedByStopping.noDeal}`);

mkdirSync(new URL('../results/', import.meta.url), { recursive: true });
writeFileSync(new URL('../results/leak-test.json', import.meta.url), JSON.stringify(r, null, 2) + '\n');
