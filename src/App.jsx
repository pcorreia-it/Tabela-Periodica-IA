import { useState } from 'react';
import ClassificationView from './views/ClassificationView.jsx';
import MetroMapView from './views/MetroMapView.jsx';
import DetailPanel from './components/DetailPanel.jsx';
import { nodes, relations, nodesById } from './lib/data.js';

const VIEWS = [
  { id: 'classification', label: 'Tabela' },
  { id: 'metro', label: 'Mapa Metroviário' }
];

export default function App() {
  const [view, setView] = useState('classification');
  const [selectedId, setSelectedId] = useState(null);
  const selected = selectedId ? nodesById.get(selectedId) : null;
  const panelOpen = !!selected;

  return (
    <div className={`app${panelOpen ? ' app--panel-open' : ''}`}>
      <header className="app-header">
        <h1>Tabela Periódica de IA</h1>
        <p className="subtitle">
          Duas visões complementares: <strong>classificar</strong> conceitos e{' '}
          <strong>conectá-los</strong> em trajetos de aprendizagem.
        </p>

        <nav className="view-toggle" role="tablist" aria-label="Trocar visão">
          {VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              role="tab"
              aria-selected={view === v.id}
              className={view === v.id ? 'is-active' : ''}
              onClick={() => setView(v.id)}
            >
              {v.label}
            </button>
          ))}
        </nav>
      </header>

      <div className="app-body">
        <main className="app-main">
          {view === 'classification' ? (
            <ClassificationView onSelect={setSelectedId} selectedId={selectedId} />
          ) : (
            <MetroMapView onSelect={setSelectedId} selectedId={selectedId} />
          )}
        </main>

        <DetailPanel
          node={selected}
          onClose={() => setSelectedId(null)}
          onSelect={setSelectedId}
        />
      </div>

      <footer className="app-footer">
        <p>
          {nodes.length} conceitos · {relations.length} relações · dados em{' '}
          <code>data/nodes.json</code>, <code>data/relations.json</code> e{' '}
          <code>data/lines.json</code>
        </p>
      </footer>
    </div>
  );
}
