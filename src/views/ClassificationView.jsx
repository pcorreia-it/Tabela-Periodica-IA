import { groupNodesByCategory, slug } from '../lib/data.js';

const grouped = groupNodesByCategory();

export default function ClassificationView({ onSelect, selectedId }) {
  return (
    <div className="classification">
      {grouped.map(([category, items]) => (
        <section key={category} className="category" aria-label={category}>
          <h2 className="category-title">{category}</h2>
          <div className="grid">
            {items.map((node) => (
              <button
                key={node.id}
                type="button"
                className={[
                  'node',
                  `node--${slug(node.category)}`,
                  `node--${slug(node.level)}`,
                  selectedId === node.id ? 'node--selected' : ''
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => onSelect(node.id)}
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
    </div>
  );
}
