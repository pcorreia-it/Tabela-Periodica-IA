import { useMemo } from 'react';
import { nodes, lines, computeMetroLayout, getNeighborIds } from '../lib/data.js';

const STATION_RADIUS = 14;
const INTERCHANGE_RADIUS = 18;

export default function MetroMapView({ selectedId, onSelect }) {
  const layout = useMemo(() => computeMetroLayout(), []);

  const lineCountByStation = useMemo(() => {
    const counts = new Map();
    for (const line of lines) {
      for (const id of line.stations) {
        counts.set(id, (counts.get(id) || 0) + 1);
      }
    }
    return counts;
  }, []);

  const highlight = useMemo(() => {
    if (!selectedId) return null;
    const neigh = getNeighborIds(selectedId);
    return {
      selected: selectedId,
      dependsOn: new Set(neigh.dependsOn),
      enables: new Set(neigh.enables),
      relatedTo: new Set(neigh.relatedTo)
    };
  }, [selectedId]);

  const isDimmed = (id) => {
    if (!highlight) return false;
    if (id === highlight.selected) return false;
    return !(
      highlight.dependsOn.has(id) ||
      highlight.enables.has(id) ||
      highlight.relatedTo.has(id)
    );
  };

  const isLineDimmed = (line) => {
    if (!highlight) return false;
    const inLine = line.stations.includes(highlight.selected);
    return !inLine;
  };

  return (
    <div className="metro-wrapper">
      <ul className="metro-legend">
        {lines.map((line) => (
          <li key={line.id}>
            <span className="metro-legend-swatch" style={{ background: line.color }} />
            {line.name}
          </li>
        ))}
      </ul>

      <div className="metro-scroll">
        <svg
          className="metro-svg"
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          role="img"
          aria-label="Mapa metroviário de conceitos de IA"
        >
          <g className="metro-lines">
            {layout.linePaths.map((line) => {
              if (line.points.length < 2) return null;
              const d = line.points
                .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
                .join(' ');
              return (
                <path
                  key={line.id}
                  d={d}
                  fill="none"
                  stroke={line.color}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={isLineDimmed(line) ? 0.18 : 1}
                />
              );
            })}
          </g>

          <g className="metro-stations">
            {nodes.map((node) => {
              const pos = layout.positions.get(node.id);
              if (!pos) return null;
              const interchange = (lineCountByStation.get(node.id) || 1) > 1;
              const r = interchange ? INTERCHANGE_RADIUS : STATION_RADIUS;
              const dimmed = isDimmed(node.id);
              const selected = highlight?.selected === node.id;

              return (
                <g
                  key={node.id}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  className={[
                    'metro-station',
                    selected ? 'is-selected' : '',
                    dimmed ? 'is-dimmed' : ''
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => onSelect(node.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelect(node.id);
                    }
                  }}
                  aria-label={`${node.name} — ${node.category}`}
                >
                  <circle
                    r={r + 4}
                    className="metro-station-halo"
                    fill="none"
                  />
                  <circle
                    r={r}
                    fill={interchange ? '#fff' : '#0b1020'}
                    stroke="#fff"
                    strokeWidth={interchange ? 3 : 2.5}
                  />
                  <text
                    className="metro-station-symbol"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={interchange ? '#0b1020' : '#fff'}
                  >
                    {node.symbol}
                  </text>
                  <text
                    className="metro-station-name"
                    y={r + 18}
                    textAnchor="middle"
                  >
                    {node.name}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      <p className="metro-hint">
        Toque em uma estação para ver dependências, próximos passos e relações.
        Estações brancas grandes são <strong>baldeações</strong> entre linhas.
      </p>
    </div>
  );
}
