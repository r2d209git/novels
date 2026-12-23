// 승률표: node tests/duel-table.js [판수] [상대,상대]  상대마다 프로세스를 나눠 동시에 잰다
import { execFile } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { survey } from './duel-sim.js';
import { FOES } from '../js/duel/foes.js';

const BOTS = ['novice', 'average', 'expert', 'masher', 'idler'];
const n = Number(process.argv[2] ?? 100);
const foes = process.argv[3]?.split(',') ?? Object.keys(FOES);

function table(foe) {
  return ['easy', 'normal', 'hard'].map((difficulty) => {
    const row = BOTS.map((bot) => survey({ foe, bot, difficulty }, n));
    const a = row[1];
    const cells = row.map((r) => String(Math.round(r.win * 100)).padStart(8)).join('');
    return `${foe.padEnd(11)}${difficulty.padEnd(7)}${cells}  ${a.median.toFixed(0).padStart(4)}초 (${a.p10.toFixed(0)}-${a.p90.toFixed(0)})  체력 ${a.hp.toFixed(0)}  셋 ${a.reserve.toFixed(1)}  미결 ${row.reduce((x, r) => x + r.timeouts, 0)}`;
  }).join('\n');
}
const child = (foe) => new Promise((ok, no) => execFile(process.execPath, [fileURLToPath(import.meta.url), n, foe], (e, out) => (e ? no(e) : ok(out.trimEnd()))));

if (foes.length === 1) console.log(table(foes[0]));
else {
  console.log(`${'상대'.padEnd(9)}${'난이도'.padEnd(4)}${BOTS.map((b) => b.padStart(8)).join('')}  average 기준`);
  const out = Array(foes.length); let next = 0;
  const lane = async () => { while (next < foes.length) { const i = next++; out[i] = await child(foes[i]); } };
  await Promise.all(Array.from({ length: Math.min(8, Math.max(1, availableParallelism() >> 1)) }, lane));
  console.log(out.join('\n'));
}
