import { nodes, slug } from '../lib/data.js';

/**
 * Periodic-table layout for AI concepts.
 *
 * Each node in data/nodes.json carries explicit `row` and `col` (1-indexed).
 * Cells without a node stay empty — those gaps are what make the table
 * recognizable as Mendeleev-style, not just a flat list.
 *
 * Rows = abstraction layer (low → high):
 *   R1  Fundamentos matemáticos          (álgebra, cálculo, prob, info)
 *   R2  ML clássico — supervisionado raso (regressões, naive-bayes, SVM)
 *   R3  ML clássico — ensembles & não-supervisionado
 *   R4  Bases neurais (perceptron, MLP, backprop, dropout, batch-norm)
 *   R5  Arquiteturas especializadas (CNN, ResNet, RNN, atenção, transformer)
 *   R6  Modelos generativos & em larga escala (GAN, VAE, difusão, LLMs)
 *   R7  Produtos
 *   R8  Ética & Segurança         ─┐ banda de rodapé separada
 *   R9  Letramento em IA          ─┘ (estilo lantanídeos)
 *
 * Cols = functional family. Examples:
 *   C1   vetores  → perceptron → MLP
 *   C2   cálculo/gradientes → reg. linear → backprop
 *   C3   otimização/regularização → regularização → dropout
 *   C4   probabilidade → reg. logística
 *   C5   Bayes → naive-bayes
 *   C6   informação
 *   C7   kernels (SVM)
 *   C8–10 árvores e ensembles
 *   C11  aprendizado por reforço (q-learning → policy-gradient → PPO → RLHF)
 *   C12  validação cruzada
 *   C13–16 não-supervisionado: clustering e redução de dim. / autoencoders
 *   C17–18 visão neural (CNN, ResNet)
 *   C19–20 sequência / atenção / transformer
 *   C17–20 (R6) NLP — entrada (tokenização, embeddings, word2vec, BERT)
 *   C21    LLM (modelo) e chat-products (em R7)
 *   C22–25 técnicas de uso (fine-tuning, ICL, RAG, CoT) + produtos (Claude, Gemini, Llama, Mistral)
 *   C26    GitHub Copilot
 *
 * To slot a new concept:
 *   1. Pick the row that matches its abstraction level.
 *   2. Pick the column that matches its functional family — use the column
 *      already occupied by its parents/siblings where possible.
 *   3. Confirm no other node sits at that (row, col). The smoke-check script
 *      (`node scripts/smoke-check.mjs`) catches clashes.
 */

const ROW_LABELS = {
  1: { num: 'R1', name: 'Fundamentos' },
  2: { num: 'R2', name: 'ML raso' },
  3: { num: 'R3', name: 'Ensembles & não-sup.' },
  4: { num: 'R4', name: 'Bases neurais' },
  5: { num: 'R5', name: 'Arquiteturas' },
  6: { num: 'R6', name: 'Geração & LLMs' },
  7: { num: 'R7', name: 'Produtos' },
  8: { num: 'R8', name: 'Ética & Segurança' },
  9: { num: 'R9', name: 'Letramento em IA' }
};

const MAIN_ROWS = [1, 2, 3, 4, 5, 6, 7];
const FOOTER_ROWS = [8, 9];

export default function ClassificationView({ onSelect, selectedId }) {
  const mainNodes = nodes.filter((n) => MAIN_ROWS.includes(n.row));
  const footerNodes = nodes.filter((n) => FOOTER_ROWS.includes(n.row));

  const mainMaxCol = Math.max(...mainNodes.map((n) => n.col));
  const footerMaxCol = Math.max(...footerNodes.map((n) => n.col));

  return (
    <div className="periodic">
      <Section
        rows={MAIN_ROWS}
        rowOffset={0}
        maxCol={mainMaxCol}
        items={mainNodes}
        onSelect={onSelect}
        selectedId={selectedId}
        ariaLabel="Tabela periódica de IA — corpo principal"
      />

      <p className="periodic-band-hint" aria-hidden>
        ↓ Banda transversal: competências que atravessam todas as camadas ↓
      </p>

      <Section
        rows={FOOTER_ROWS}
        rowOffset={FOOTER_ROWS[0] - 1}
        maxCol={footerMaxCol}
        items={footerNodes}
        onSelect={onSelect}
        selectedId={selectedId}
        ariaLabel="Banda de Ética e Letramento"
        variant="footer"
      />
    </div>
  );
}

function Section({ rows, rowOffset, maxCol, items, onSelect, selectedId, ariaLabel, variant }) {
  return (
    <div className={`periodic-scroll${variant ? ` periodic-scroll--${variant}` : ''}`}>
      <div
        className={`periodic-grid${variant ? ` periodic-grid--${variant}` : ''}`}
        style={{ '--col-count': maxCol }}
        role="grid"
        aria-label={ariaLabel}
      >
        {rows.map((r) => (
          <div
            key={`label-${r}`}
            className="periodic-row-label"
            style={{ gridRowStart: r - rowOffset }}
          >
            <span className="row-num">{ROW_LABELS[r].num}</span>
            <span className="row-name">{ROW_LABELS[r].name}</span>
          </div>
        ))}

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
            style={{
              gridColumnStart: node.col + 1,
              gridRowStart: node.row - rowOffset
            }}
            onClick={() => onSelect(node.id)}
            aria-label={`${node.name} — ${node.category}, ${node.level}`}
            title={`${node.name} · ${node.category} · ${node.level}`}
          >
            <span className="node-symbol">{node.symbol}</span>
            <span className="node-name">{node.name}</span>
            <span className={`node-level node-level--${slug(node.level)}`} aria-hidden />
          </button>
        ))}
      </div>
    </div>
  );
}
