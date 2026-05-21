import { useMemo, useState } from 'react';
import nodesData from '../data/nodes.json';
import relationsData from '../data/relations.json';

const LEVEL_ORDER = ['Iniciante', 'Intermediário', 'Avançado'];

function groupByCategory(nodes) {
  const groups = new Map();
  for (const node of nodes) {
    if (!groups.has(node.category)) groups.set(node.category, []);
    groups.get(node.category).push(node);
  }
  for (const list of groups.values()) {
    list.sort(
      (a, b) =>
        LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level) ||
        a.name.localeCompare(b.name, 'pt-BR')
    );
  }
  return Array.from(groups.entries());
}

function findRelations(nodeId, relations, nodesById) {
  const incoming = [];
  const outgoing = [];
  for (const rel of relations) {
    if (rel.from === nodeId && nodesById.has(rel.to)) {
      outgoing.push({ ...rel, node: nodesById.get(rel.to) });
    }
    if (rel.to === nodeId && nodesById.has(rel.from)) {
      incoming.push({ ...rel, node: nodesById.get(rel.from) });
    }
  }
  return { incoming, outgoing };
}

export default function App() {
  const [selectedId, setSelectedId] = useState(null);

  const nodes = nodesData.nodes;
  const relations = relationsData.relations;

  const nodesById = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const grouped = useMemo(() => groupByCategory(nodes), [nodes]);

  const selected = selectedId ? nodesById.get(selectedId) : null;
  const selectedRels = selected
    ? findRelations(selected.id, relations, nodesById)
    : null;

  return (
    <div className="app">
      <header className="app-header">
        <h1>Tabela Periódica de IA</h1>
        <p className="subtitle">
          Um atlas interativo para aprender Inteligência Artificial conceito por conceito.
        </p>
      </header>

      <main className="app-main">
        {grouped.map(([category, items]) => (
          <section key={category} className="category" aria-label={category}>
            <h2 className="category-title">{category}</h2>
            <div className="grid">
              {items.map((node) => (
                <button
                  key={node.id}
                  type="button"
                  className={`node node--${slug(node.category)} node--${slug(node.level)}`}
                  onClick={() => setSelectedId(node.id)}
                  aria-label={`${node.name} — ${node.level}`}
                >
                  <span className="node-symbol">{node.symbol}</span>
                  <span className="node-name">{node.name}</span>
                  <span className="node-level">{node.level}</span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </main>

      {selected && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          onClick={() => setSelectedId(null)}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setSelectedId(null)}
              aria-label="Fechar"
            >
              ×
            </button>
            <p className="modal-category">{selected.category}</p>
            <h3 id="modal-title">
              <span className="modal-symbol">{selected.symbol}</span> {selected.name}
            </h3>
            <p className="modal-level">{selected.level}</p>
            <p className="modal-desc">{selected.description}</p>

            {selectedRels.incoming.length > 0 && (
              <RelList
                title="Pré-requisitos e bases"
                items={selectedRels.incoming}
                onPick={setSelectedId}
              />
            )}
            {selectedRels.outgoing.length > 0 && (
              <RelList
                title="Leva a"
                items={selectedRels.outgoing}
                onPick={setSelectedId}
              />
            )}
          </div>
        </div>
      )}

      <footer className="app-footer">
        <p>
          {nodes.length} conceitos · {relations.length} relações · dados em{' '}
          <code>data/nodes.json</code> e <code>data/relations.json</code>
        </p>
      </footer>
    </div>
  );
}

function RelList({ title, items, onPick }) {
  return (
    <div className="rel-list">
      <h4>{title}</h4>
      <ul>
        {items.map((rel) => (
          <li key={`${rel.from}-${rel.to}`}>
            <button type="button" onClick={() => onPick(rel.node.id)}>
              <span className={`rel-tag rel-tag--${rel.type}`}>{rel.type}</span>
              {rel.node.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function slug(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
