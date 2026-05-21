import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');

const nodes = JSON.parse(readFileSync(resolve(root, 'data/nodes.json'), 'utf8')).nodes;
const relations = JSON.parse(readFileSync(resolve(root, 'data/relations.json'), 'utf8')).relations;
const lines = JSON.parse(readFileSync(resolve(root, 'data/lines.json'), 'utf8')).lines;

const ids = new Set(nodes.map((n) => n.id));
const problems = [];

const positions = new Map();
for (const n of nodes) {
  if (!Number.isInteger(n.row) || !Number.isInteger(n.col)) {
    problems.push(`node ${n.id}: missing row/col`);
    continue;
  }
  const key = `${n.row},${n.col}`;
  if (positions.has(key)) {
    problems.push(`grid clash at (${key}): ${positions.get(key)} vs ${n.id}`);
  }
  positions.set(key, n.id);
}

for (const n of nodes) {
  for (const id of n.dependsOn || []) {
    if (!ids.has(id)) problems.push(`${n.id}.dependsOn -> unknown id "${id}"`);
  }
  for (const id of n.enables || []) {
    if (!ids.has(id)) problems.push(`${n.id}.enables -> unknown id "${id}"`);
  }
  for (const id of n.relatedTo || []) {
    if (!ids.has(id)) problems.push(`${n.id}.relatedTo -> unknown id "${id}"`);
  }
}

for (const r of relations) {
  if (!ids.has(r.source)) problems.push(`relation source missing: "${r.source}"`);
  if (!ids.has(r.target)) problems.push(`relation target missing: "${r.target}"`);
}

for (const line of lines) {
  for (const id of line.stations) {
    if (!ids.has(id)) problems.push(`line ${line.id} station missing: "${id}"`);
  }
}

const referenced = new Set();
for (const n of nodes) {
  (n.dependsOn || []).forEach((id) => { referenced.add(id); referenced.add(n.id); });
  (n.enables || []).forEach((id) => { referenced.add(id); referenced.add(n.id); });
  (n.relatedTo || []).forEach((id) => { referenced.add(id); referenced.add(n.id); });
}
for (const r of relations) { referenced.add(r.source); referenced.add(r.target); }
for (const line of lines) line.stations.forEach((id) => referenced.add(id));
for (const id of ids) {
  if (!referenced.has(id)) problems.push(`orphan node (no relation, line, or neighbor): "${id}"`);
}

if (problems.length === 0) {
  console.log(`OK: ${nodes.length} nodes, ${relations.length} relations, ${lines.length} lines, 0 problems`);
  process.exit(0);
} else {
  console.error(`${problems.length} problem(s):`);
  for (const p of problems) console.error(' - ' + p);
  process.exit(1);
}
