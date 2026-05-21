# Tabela Periódica de IA

Um atlas interativo de conceitos de Inteligência Artificial — inspirado na ideia da tabela periódica, mas com **ideias** no lugar de elementos químicos.

## Propósito pedagógico

Aprender IA é difícil porque o campo é largo e os conceitos se entrelaçam. Listas lineares de tópicos não mostram **dependências** entre eles; cursos lineares não revelam **categorias** e **vizinhanças** conceituais.

Este projeto propõe um terceiro caminho:

- **Cada conceito é uma "célula"** com símbolo, nome, nível e descrição curta.
- **Cada categoria é uma família** com cor própria (Fundamentos Matemáticos, Aprendizado de Máquina, Aprendizado Profundo, Processamento de Linguagem, Aprendizado por Reforço, Ética e Segurança…).
- **Relações** explícitas indicam o que é **pré-requisito**, o que é **evolução** de uma ideia anterior, e o que está apenas **relacionado**.

A intenção é que estudantes possam:

1. **Localizar** rapidamente um conceito numa estrutura visual.
2. **Entender o caminho** até ele — quais bases precisam estar firmes antes.
3. **Descobrir vizinhos** que ainda não conheciam.
4. **Conversar sobre IA** com um vocabulário compartilhado e organizado.

## Como a base de conhecimento é estruturada

Toda a informação vive em dois arquivos JSON simples — fáceis de editar, revisar em pull requests e usar fora do app (em outros frontends, slides, exercícios).

### `data/nodes.json`

Lista de conceitos. Cada nó tem:

```json
{
  "id": "transformer",
  "name": "Transformer",
  "symbol": "Tr",
  "category": "Aprendizado Profundo",
  "level": "Avançado",
  "description": "Arquitetura baseada em atenção que revolucionou NLP e modelos generativos."
}
```

### `data/relations.json`

Lista de arestas dirigidas entre nós:

```json
{ "from": "attention", "to": "transformer", "type": "evolucao" }
```

Tipos de relação:

| tipo            | significado                                                       |
| --------------- | ----------------------------------------------------------------- |
| `prerequisito`  | É preciso entender `from` antes de estudar `to`.                  |
| `evolucao`      | `to` é uma extensão ou generalização natural de `from`.           |
| `relacionado`   | Ideias que se iluminam mutuamente, sem ordem fixa.                |

## Como rodar

Pré-requisitos: Node.js 18+.

```bash
npm install
npm run dev
```

Abra o endereço informado pelo Vite (por padrão `http://localhost:5173`). O app carrega os JSON diretamente como módulos — basta editar `data/*.json` e a página recarrega.

Build de produção:

```bash
npm run build
npm run preview
```

## Roadmap (primeira versão é deliberadamente simples)

- [x] Listagem agrupada por categoria, com nível de dificuldade.
- [x] Detalhe de cada conceito com pré-requisitos e desdobramentos.
- [x] Layout mobile-first.
- [ ] Visualização em grafo das relações.
- [ ] Trilhas de estudo sugeridas.
- [ ] Busca textual.
- [ ] Contribuições via PR no JSON.

## Como contribuir com novos conceitos

1. Adicione um objeto em `data/nodes.json` com um `id` único.
2. Crie pelo menos uma relação em `data/relations.json` ligando o novo conceito à rede existente — assim ele nunca fica órfão.
3. Mantenha as descrições **curtas** (uma ou duas frases) e **autocontidas**: o objetivo é dar ao leitor uma intuição, não substituir uma aula.
