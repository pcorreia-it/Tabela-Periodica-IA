import { getRelationsFor } from '../lib/data.js';

const SECTION_LABELS = {
  dependsOn: 'Depende de',
  enables: 'Habilita',
  relatedTo: 'Relacionado a',
  ethical: 'Dimensão ética',
  historical: 'Marco histórico'
};

export default function DetailPanel({ node, onClose, onSelect }) {
  if (!node) return null;
  const rels = getRelationsFor(node.id);

  return (
    <div
      className="panel-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="panel-title"
      onClick={onClose}
    >
      <aside className="panel" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="panel-close" onClick={onClose} aria-label="Fechar">
          ×
        </button>

        <p className="panel-category">{node.category}</p>
        <h3 id="panel-title">
          <span className="panel-symbol">{node.symbol}</span>
          {node.name}
        </h3>
        <p className="panel-level">{node.level}</p>
        <p className="panel-desc">{node.shortDescription}</p>

        {Object.entries(SECTION_LABELS).map(([key, label]) => {
          const items = rels[key];
          if (!items?.length) return null;
          return (
            <section key={key} className="panel-section">
              <h4>{label}</h4>
              <ul>
                {items.map((rel) => (
                  <li key={`${key}-${rel.source}-${rel.target}`}>
                    <button type="button" onClick={() => onSelect(rel.node.id)}>
                      <span className="panel-station">{rel.node.symbol}</span>
                      <span className="panel-rel-name">{rel.node.name}</span>
                      {rel.label && <span className="panel-rel-label">{rel.label}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </aside>
    </div>
  );
}
