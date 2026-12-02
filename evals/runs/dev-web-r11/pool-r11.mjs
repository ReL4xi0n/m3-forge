#!/usr/bin/env node
// Adapter (round 11): the 12 round-5 outputs (skill 1fab8a9) judged twice in ONE blind pooled pass: as before from the
// 4 main shots ('r7-main'), and with the screen states reached by an action added ('r7-states': the states the request
// names, captured from the same project by the skill's own `--states` step, light theme, 412 and 1440). The round-6
// skill outputs ('r6-skill') are the third group. The judge tools stay untouched: a state shot's `viewport` string carries
// its name ("412x915 · state: mini-player"), and the request gets one sentence saying what those shots are.
//   node evals/runs/dev-web-r11/pool-r11.mjs --r5 <round5 dir> --r6 <round4-job dir> --states <round6 dir> --state <private state dir> [--resume]
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { devCells } from '../../tools/cells.mjs';
import { cellTarget } from '../../tools/pairing.mjs';
import { judgeRequest } from '../../tools/pipeline.mjs';
import { combineSessions, renderPooled3 } from '../../tools/pooled3.mjs';
import { judgeV2 } from '../../tools/rejudge.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..', '..');
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const dest = arg('--state');
const id = 'dev-web-r11';
const n = 3;
const suffix = arg('--suffix') ?? '';
const cells = devCells();
const byId = Object.fromEntries(cells.map((c) => [c.cell, c]));
const NOTE = '\n\nAdditional screenshots of this output show screen states that the request names and that are reached by an action (their viewport text ends with "state: <name>"). Judge those states from these shots; they are not on the first screen.';

const mainShots = (dir) => (JSON.parse(readFileSync(join(dir, 'capture.json'), 'utf8')).shots ?? [])
  .map((s) => ({ ...s, file: join(dir, basename(String(s.file).replace(/\\/g, '/'))) })).filter((s) => existsSync(s.file));
// state-<name>-<theme>-<viewport>.png, light theme only. At most MAX_STATES states per output, in the order of the run's own
// states.json (the plan-check order), counting only states with a shot, so a heavy plan does not flood the judge.
const MAX_STATES = 4;
const stateShots = (runDir) => {
  const dir = join(runDir, 'states');
  if (!existsSync(dir)) return [];
  const order = existsSync(join(runDir, 'states.json')) ? (JSON.parse(readFileSync(join(runDir, 'states.json'), 'utf8')).states ?? []).map((x) => x.name) : [];
  const out = [];
  const taken = [];
  for (const name of order) {
    const files = ['412x915', '1440x900'].map((v) => [v, join(dir, `state-${name}-light-${v}.png`)]).filter(([, f]) => existsSync(f));
    if (!files.length) continue;
    if (taken.length >= MAX_STATES) break;
    taken.push(name);
    for (const [v, f] of files) out.push({ file: f, theme: 'light', viewport: `${v} · state: ${name}` });
  }
  return out;
};

const outputs = [];
const add = (srcDir, condition, withStates, statesDir) => {
  for (const name of readdirSync(srcDir).sort()) {
    const m = /^(.*)\.r(\d+)$/.exec(name);
    if (!m || !byId[m[1]]) continue;
    let shots = mainShots(join(srcDir, name, existsSync(join(srcDir, name, 'shots-vp')) ? 'shots-vp' : 'shots'));
    let extra = [];
    if (withStates) extra = stateShots(join(statesDir, name));
    if (withStates && !extra.length) { console.log(`no states: ${name}`); }
    if (!shots.length) { console.log(`no shots: ${name}`); continue; }
    const cell = byId[m[1]];
    outputs.push({ cell: cell.cell, condition, repeat: Number(m[2]), runId: `${condition}-r${m[2]}`, harness: 'run',
      request: judgeRequest(cell, root) + (extra.length ? NOTE : ''), shots: [...shots, ...extra], target: cellTarget(cell) });
  }
};
add(arg('--r6'), 'r6-skill', false);
add(arg('--r5'), 'r7-main', false);
add(arg('--r5'), 'r7-states', true, arg('--states'));
console.log(`pooled ${outputs.length} outputs, ${n} sessions`);

mkdirSync(dest, { recursive: true });
const { probeBuiltIns } = await import('../../tools/isolation.mjs');
const builtIns = probeBuiltIns();
const statePath = join(dest, 'state.json');
const resume = process.argv.includes('--resume') && existsSync(statePath);
if (!resume) for (let k = 1; k <= n; k++) rmSync(join(dest, `checkpoint-s${k}.json`), { force: true });
const stamp = resume ? JSON.parse(readFileSync(statePath, 'utf8')).stamp : Date.now();
if (!resume) writeFileSync(statePath, JSON.stringify({ stamp, outputs: outputs.length, startedAt: new Date().toISOString() }));
const results = [];
for (let k = 1; k <= n; k++) {
  const r = await judgeV2({ root, outputs, judgeDir: join('C:\m3-eval', 'judge-in', `pooled3-${id}-${stamp}-s${k}`),
    mappingPath: join(dest, `mapping-s${k}.json`), batchPrefix: `pooled3-${id}-${stamp}-s${k}`, builtIns, checkpoint: join(dest, `checkpoint-s${k}.json`) });
  results.push(r);
  if (r.log.some((b) => !b.ok)) { console.log(`session ${k} has a failed batch; stopping (rerun with --resume)`); process.exit(3); }
}
const sessions = results.map((r, k) => ({ mapping: JSON.parse(readFileSync(join(dest, `mapping-s${k + 1}.json`), 'utf8')), scores: r.scores }));
const rows = combineSessions(outputs, sessions);
const reasons = {};
results.forEach((r, k) => { for (const sc of r.scores) { const m = sessions[k].mapping[sc.id]; if (m) (reasons[`${m.runId}|${m.cell}`] ??= []).push({ session: k + 1, item: sc.item, score: sc.score, reason: sc.reason, gap: sc.gap }); } });
writeFileSync(join(dest, 'summary.json'), JSON.stringify({ id, judge: 'v2', sessions: n, at: new Date().toISOString(),
  outputs: outputs.map(({ shots, request, target, ...o }) => o), rows, reasons, logs: results.map((r) => r.log) }, null, 2));
writeFileSync(join(here, `judge-v2-median3${suffix}.json`), `${JSON.stringify({ id, sessions: n, failed: [], rows: rows.map(({ key, ...x }) => x) }, null, 2)}\n`);
writeFileSync(join(here, `judge-v2-median3${suffix}.md`), renderPooled3(id, rows, { sessions: n, platformOf: (c) => byId[c]?.platform ?? '?' }));
console.log(`wrote evals/runs/dev-web-r11/judge-v2-median3${suffix}.json and .md`);
