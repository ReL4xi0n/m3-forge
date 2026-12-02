#!/usr/bin/env node
// Adapter (round 6): pools the 8 visual self-critique outputs (--new2) with the 19 outputs of dev-web-r5
// private/) with the recorded outputs of evals/runs/dev-web-pooled-r4 and scores them with the unmodified
// pooled3 / judge v2 tools: 3 blind sessions, score of record = median per output and item.
//   node evals/runs/dev-web-r6/pool-r6.mjs --new <round-4 dir> --new2 <self-critique dir> --state <private state dir> [--resume]
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { devCells } from '../../tools/cells.mjs';
import { cellTarget } from '../../tools/pairing.mjs';
import { judgeRequest } from '../../tools/pipeline.mjs';
import { shotsOfRecord, combineSessions, renderPooled3 } from '../../tools/pooled3.mjs';
import { judgeV2 } from '../../tools/rejudge.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..', '..');
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const newDir = arg('--new');
const dest = arg('--state');
const id = 'dev-web-r6';
const n = 3;
const cells = devCells();
const byId = Object.fromEntries(cells.map((c) => [c.cell, c]));

// Earlier outputs: exactly the run specs of evals/runs/dev-web-pooled-r4.
const OLD = [['dev-2026-11-18-web-r3', 'skill-r3'], ['dev-2026-11-18-web-r4', 'skill-r4'], ['dev-2026-11-18-webnonode-r2', 'skill-r4-nonode'], ['dev-2026-11-18-webbase-r1', 'baseline']];
const outputs = [];
for (const [runId, condition] of OLD) {
  const priv = join(root, 'private', 'evals', 'runs', runId);
  for (const cell of cells.filter((c) => existsSync(join(priv, c.cell)))) {
    const { shots, harness } = shotsOfRecord(priv, cell.cell);
    if (!shots.length) { console.log(`no shots: ${runId} ${cell.cell}`); continue; }
    outputs.push({ cell: cell.cell, condition, repeat: 1, runId, harness, request: judgeRequest(cell, root), shots, target: cellTarget(cell) });
  }
}
const newDir2 = arg('--new2');
for (const [srcDir, condition, prefix] of [[newDir, 'skill-r5', 'dev-web-r5-r'], [newDir2, 'skill-r5-selfcrit', 'dev-web-r6-sc-r']])
for (const name of readdirSync(srcDir).sort()) {
  const m = /^(.*)\.r(\d+)$/.exec(name);
  if (!m || !byId[m[1]]) continue;
  const dir = join(srcDir, name);
  const shots = (JSON.parse(readFileSync(join(dir, 'capture.json'), 'utf8')).shots ?? [])
    .map((s) => ({ ...s, file: join(dir, 'shots', basename(String(s.file).replace(/\\/g, '/'))) }))
    .filter((s) => existsSync(s.file));
  if (!shots.length) { console.log(`no shots: ${name}`); continue; }
  const cell = byId[m[1]];
  outputs.push({ cell: cell.cell, condition, repeat: Number(m[2]), runId: `${prefix}${m[2]}`, harness: 'run', request: judgeRequest(cell, root), shots, target: cellTarget(cell) });
}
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
  const r = await judgeV2({ root, outputs, judgeDir: join('C:\\m3-eval', 'judge-in', `pooled3-${id}-${stamp}-s${k}`),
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
writeFileSync(join(here, 'judge-v2-median3.json'), `${JSON.stringify({ id, sessions: n, failed: [], rows: rows.map(({ key, ...x }) => x) }, null, 2)}\n`);
writeFileSync(join(here, 'judge-v2-median3.md'), renderPooled3(id, rows, { sessions: n, platformOf: (c) => byId[c]?.platform ?? '?' }));
console.log('wrote evals/runs/dev-web-r6/judge-v2-median3.json and .md');
