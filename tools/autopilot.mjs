// tools/autopilot.mjs — balance check: play full runs headlessly.
// Usage: node tools/autopilot.mjs [runs-per-difficulty]
import { autopilotRun } from '../game/src/autopilot.js';

const runs = Number(process.argv[2] || 300);
for (const difficulty of ['ember', 'flame', 'inferno']) {
  let wins = 0;
  let floors = 0;
  let scores = 0;
  for (let i = 0; i < runs; i++) {
    const result = autopilotRun('seed-' + i, difficulty);
    if (result.won) wins++;
    floors += result.floor;
    scores += result.score;
  }
  console.log(
    difficulty.padEnd(8),
    'win ' + Math.round(wins / runs * 100) + '%',
    'avg floor ' + (floors / runs).toFixed(1),
    'avg score ' + Math.round(scores / runs),
    '(' + runs + ' runs)',
  );
}
