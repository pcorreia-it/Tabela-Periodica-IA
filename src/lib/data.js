import nodesData from '../../data/nodes.json';
import relationsData from '../../data/relations.json';
import linesData from '../../data/lines.json';

export const nodes = nodesData.nodes;
export const relations = relationsData.relations;
export const lines = linesData.lines;

export const nodesById = new Map(nodes.map((n) => [n.id, n]));

export const LEVEL_ORDER = ['Iniciante', 'Intermediário', 'Avançado'];

export function slug(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function groupNodesByCategory(list = nodes) {
  const groups = new Map();
  for (const node of list) {
    if (!groups.has(node.category)) groups.set(node.category, []);
    groups.get(node.category).push(node);
  }
  for (const items of groups.values()) {
    items.sort(
      (a, b) =>
        LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level) ||
        a.name.localeCompare(b.name, 'pt-BR')
    );
  }
  return Array.from(groups.entries());
}

export function getRelationsFor(nodeId) {
  const dependsOn = [];
  const enables = [];
  const relatedTo = [];
  const ethical = [];
  const historical = [];

  for (const rel of relations) {
    const involved = rel.source === nodeId || rel.target === nodeId;
    if (!involved) continue;

    const otherId = rel.source === nodeId ? rel.target : rel.source;
    const otherNode = nodesById.get(otherId);
    if (!otherNode) continue;

    const direction = rel.source === nodeId ? 'outgoing' : 'incoming';
    const entry = { ...rel, node: otherNode, direction };

    if (rel.type === 'depends_on') {
      if (direction === 'outgoing') dependsOn.push(entry);
      else enables.push(entry);
    } else if (rel.type === 'enables') {
      if (direction === 'outgoing') enables.push(entry);
      else dependsOn.push(entry);
    } else if (rel.type === 'related_to') {
      relatedTo.push(entry);
    } else if (rel.type === 'ethical') {
      ethical.push(entry);
    } else if (rel.type === 'historical') {
      historical.push(entry);
    }
  }

  return { dependsOn, enables, relatedTo, ethical, historical };
}

export function getNeighborIds(nodeId) {
  const node = nodesById.get(nodeId);
  if (!node) return { dependsOn: [], enables: [], relatedTo: [] };
  return {
    dependsOn: (node.dependsOn || []).filter((id) => nodesById.has(id)),
    enables: (node.enables || []).filter((id) => nodesById.has(id)),
    relatedTo: (node.relatedTo || []).filter((id) => nodesById.has(id))
  };
}

export function computeMetroLayout({
  stationSpacing = 130,
  lineSpacing = 110,
  marginX = 90,
  marginY = 80
} = {}) {
  const positions = new Map();
  const lineRows = new Map();

  lines.forEach((line, idx) => {
    lineRows.set(line.id, marginY + idx * lineSpacing);
  });

  const usedSlots = new Map();
  const slotOf = (x) => Math.round((x - marginX) / stationSpacing);

  for (const line of lines) {
    const row = lineRows.get(line.id);
    let cursorSlot = 0;
    const lineSlots = [];

    for (const stationId of line.stations) {
      let pos = positions.get(stationId);
      if (pos) {
        const existingSlot = slotOf(pos.x);
        cursorSlot = Math.max(cursorSlot, existingSlot + 1);
        lineSlots.push(existingSlot);
        continue;
      }

      let slot = cursorSlot;
      const slotUsage = usedSlots.get(row) || new Set();
      while (slotUsage.has(slot)) slot += 1;
      slotUsage.add(slot);
      usedSlots.set(row, slotUsage);

      positions.set(stationId, {
        x: marginX + slot * stationSpacing,
        y: row,
        primaryLine: line.id
      });
      lineSlots.push(slot);
      cursorSlot = slot + 1;
    }
  }

  const linePaths = lines.map((line) => ({
    ...line,
    points: line.stations
      .map((id) => positions.get(id))
      .filter(Boolean)
      .map((p) => ({ x: p.x, y: p.y }))
  }));

  const maxX = Math.max(...Array.from(positions.values()).map((p) => p.x), marginX);
  const maxY = Math.max(...Array.from(positions.values()).map((p) => p.y), marginY);

  return {
    positions,
    linePaths,
    lineRows,
    width: maxX + marginX,
    height: maxY + marginY
  };
}
