#!/usr/bin/env node
// Adapter (round 9): the 12 pass-1 outputs of the round-6 skill (viewport capture + look-step defect check; the generator
// ran its own screenshot step) pooled in ONE blind pass with the 24 viewport outputs of round 8 (r4-vp, selfcrit-vp, selfcrit-vp2).
//   node evals/runs/dev-web-r9/pool-r9.mjs --new <r4 dir> --new2 <selfcrit dir> --new3 <selfcrit-vp dir> --new4 <round-6 skill dir> --state <dir> [--resume]
// Earlier note (round 8): // plus the 8 round-3 outputs (self-critique with viewport screenshots, 'selfcrit-vp2') pooled in ONE blind pass. Original r7 note: the 16 dev-web outputs of rounds r5 (round-4 skill) and r6 (visual
// self-critique), re-captured viewport-only (harness/web/capture-viewport.mjs, fullPage: false) into <run>/shots-vp,
// scored alone with the unmodified pooled3 / judge v2 tools: 3 blind sessions, score of record = median per output and item.
//   node evals/runs/dev-web-r8/pool-r8.mjs --new <round-4 dir> --new2 <self-critique dir> --new3 <self-critique-vp dir> --state <private state dir> [--suffix -clean] [--resume]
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
const id = 'dev-web-r9';
const n = 3;
const suffix = arg('--suffix') ?? '';
const cells = devCells();
const byId = Object.fromEntries(cells.map((c) => [c.cell, c]));

const outputs = [];
for (const [srcDir, condition] of [[arg('--new'), 'r4-vp'], [arg('--new2'), 'selfcrit-vp'], [arg('--new3'), 'selfcrit-vp2'], [arg('--new4'), 'r6-skill']])
for (const name of readdirSync(srcDir).sort()) {
  const m = /^(.*)\.r(\d+)$/.exec(name);
  if (!m || !byId[m[1]]) continue;
  const dir = existsSync(join(srcDir, name, 'shots-vp')) ? join(srcDir, name, 'shots-vp') : join(srcDir, name, 'shots');
  const shots = (JSON.parse(readFileSync(join(dir, 'capture.json'), 'utf8')).shots ?? [])
    .map((s) => ({ ...s, file: join(dir, basename(String(s.file).replace(/\\/g, '/'))) }))
    .filter((s) => existsSync(s.file));
  if (!shots.length) { console.log(`no shots: ${name}`); continue; }
  const cell = byId[m[1]];
  outputs.push({ cell: cell.cell, condition, repeat: Number(m[2]), runId: `${condition}-r${m[2]}`, harness: 'run', request: judgeRequest(cell, root), shots, target: cellTarget(cell) });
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
writeFileSync(join(here, `judge-v2-median3${suffix}.json`), `${JSON.stringify({ id, sessions: n, failed: [], rows: rows.map(({ key, ...x }) => x) }, null, 2)}\n`);
writeFileSync(join(here, `judge-v2-median3${suffix}.md`), renderPooled3(id, rows, { sessions: n, platformOf: (c) => byId[c]?.platform ?? '?' }));
console.log(`wrote evals/runs/dev-web-r9/judge-v2-median3${suffix}.json and .md`);
