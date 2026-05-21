# Tabela Periódica de IA

Um atlas interativo de conceitos de Inteligência Artificial com **duas visões complementares** sobre o mesmo conhecimento.

## Propósito pedagógico

Este projeto propõe duas formas de olhar para a mesma rede de conceitos:

- **Visão de Classificação (Tabela Periódica)** — ajuda o aprendiz a organizar conceitos em categorias estáveis (Fundamentos, Aprendizado de Máquina, Aprendizado Profundo, Modelos de Linguagem, Reforço, Ética & Segurança, Produtos de IA). Boa para **enxergar o domínio inteiro de uma vez** e para revisar.
- **Visão de Mapa Metroviário (Knowledge Metro Map)** — ajuda o aprendiz a entender **relações, dependências e trajetos de aprendizagem** entre conceitos. Boa para **planejar um percurso de estudo** e para perceber como uma ideia se conecta a outras.

> O objetivo não é apenas memorizar termos de IA, mas entender **como os conceitos se conectam**.

Cada visão usa exatamente os mesmos dados — alternar entre elas é só mudar o ponto de vista.

## As duas visões

### 🧪 Tabela (Classificação)
Conceitos agrupados por categoria, com símbolo, nome e nível (Iniciante / Intermediário / Avançado). Tocar em qualquer célula abre um painel com dependências e desdobramentos.

### 🚇 Mapa Metroviário (Relações)
Cada **linha de metrô** é uma trajetória de aprendizagem:

- 🟦 Linha dos Fundamentos
- 🟢 Linha do Aprendizado de Máquina
- 🟣 Linha do Aprendizado Profundo
- 🟧 Linha dos Modelos de Linguagem
- 🟡 Linha do Aprendizado por Reforço
- 🟥 Linha da Ética e Segurança
- ⚪ Linha dos Produtos de IA

**Estações brancas grandes são baldeações** — conceitos que pertencem a mais de uma linha (ex.: `attention` e `transformer` conectam Aprendizado Profundo e Modelos de Linguagem; `llm` conecta Linguagem e Produtos).

Ao tocar uma estação, o mapa destaca **o conceito + suas dependências diretas + o que ele habilita**, e abre o painel de detalhes.

## Como a base de conhecimento é estruturada

Toda a informação vive em três arquivos JSON simples — fáceis de editar, revisar em pull requests e usar fora do app.

### `data/nodes.json`

```json
{
  "id": "transformer",
  "symbol": "Tr",
  "name": "Transformer",
  "category": "Aprendizado Profundo",
  "level": "Avançado",
  "shortDescription": "Arquitetura baseada em atenção que revolucionou NLP e modelos generativos.",
  "dependsOn": ["attention", "embeddings"],
  "enables": ["llm"],
  "relatedTo": []
}
```

| campo              | obrigatório | descrição                                                            |
| ------------------ | ----------- | -------------------------------------------------------------------- |
| `id`               | sim         | Identificador único usado em relações.                               |
| `symbol`           | sim         | Sigla curta exibida na célula da tabela e na estação do metrô.       |
| `name`             | sim         | Nome legível.                                                        |
| `category`         | sim         | Família para a Tabela de Classificação.                              |
| `level`            | sim         | `Iniciante`, `Intermediário` ou `Avançado`.                          |
| `shortDescription` | sim         | Uma ou duas frases. Intuição, não substituto de uma aula.            |
| `dependsOn`        | sim         | IDs dos conceitos que precisam ser entendidos antes.                 |
| `enables`          | sim         | IDs dos conceitos que se tornam acessíveis a partir deste.           |
| `relatedTo`        | sim         | IDs de conceitos sem ordem fixa, mas que se iluminam mutuamente.     |

### `data/relations.json`

Arestas tipadas, com rótulo explicando a relação.

```json
{ "source": "tokenizacao", "target": "embeddings", "type": "enables", "label": "prepara texto para" }
```

| tipo           | significado                                                                  |
| -------------- | ---------------------------------------------------------------------------- |
| `depends_on`   | `source` precisa ser entendido antes de `target`.                            |
| `enables`      | `source` torna `target` possível ou natural como próximo passo.              |
| `related_to`   | Conceitos que se iluminam mutuamente, sem ordem fixa.                        |
| `historical`   | Marco temporal — ressurgimento, paper seminal, mudança de paradigma.         |
| `ethical`      | Dimensão de responsabilidade entre um sistema e uma exigência ética.         |

### `data/lines.json`

Define as linhas do metrô e a ordem das estações em cada uma. Conceitos podem aparecer em múltiplas linhas (viram baldeações).

```json
{ "id": "deep-learning", "name": "Linha do Aprendizado Profundo", "color": "#b079ff",
  "stations": ["perceptron", "mlp", "cnn", "rnn", "attention", "transformer"] }
```

## Como rodar

Pré-requisitos: Node.js 18+.

```bash
npm install
npm run dev
```

Abra o endereço informado pelo Vite (por padrão `http://localhost:5173`). Os JSONs são importados como módulos — basta editar `data/*.json` e a página recarrega.

Build de produção:

```bash
npm run build
npm run preview
```

## Estrutura do código

```
src/
├── main.jsx                       # entry point
├── App.jsx                        # toggle entre visões + painel compartilhado
├── lib/data.js                    # carrega JSON e expõe helpers (layout do metrô etc.)
├── components/DetailPanel.jsx     # painel/drawer com detalhes do conceito
└── views/
    ├── ClassificationView.jsx     # tabela periódica (visão de classificação)
    └── MetroMapView.jsx           # SVG do mapa metroviário
```

Não usamos biblioteca de grafos. O mapa é SVG puro — leve, controlável, e pedagogicamente "explicável" (o aprendiz pode abrir o código e entender).

## Como contribuir com novos conceitos

1. Adicione um objeto em `data/nodes.json` com um `id` único, descrição curta e os arrays `dependsOn` / `enables` / `relatedTo` preenchidos.
2. Adicione pelo menos uma aresta em `data/relations.json` ligando o novo conceito à rede — assim ele nunca fica órfão.
3. Se o conceito pertence a uma trajetória de estudo existente, adicione-o à `stations` de alguma linha em `data/lines.json`. Se inaugura uma trajetória nova, crie uma nova linha.
4. Mantenha `shortDescription` em **uma ou duas frases**. O objetivo é dar intuição.

## Roadmap

- [x] Visão de classificação agrupada por categoria.
- [x] Visão de mapa metroviário com linhas, baldeações e destaque de vizinhos.
- [x] Painel mobile-first compartilhado entre as duas visões.
- [ ] Trilhas guiadas ("Estude na ordem X → Y → Z").
- [ ] Busca textual com filtro por categoria e nível.
- [ ] Zoom e arrastar no mapa metroviário.
- [ ] Exportar/importar a base de conhecimento.

## Limitações conhecidas (versão atual)

- O mapa metroviário usa **rolagem horizontal**, não zoom/arraste com pinça.
- A posição das estações é calculada determinísticamente a partir da ordem das linhas em `lines.json`; mudar a ordem muda o layout.
- Não há busca nem filtros.
- Sem testes automatizados ainda.
