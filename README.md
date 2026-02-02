# LL(1) Parser Visualizer

## Project Overview

This project is a small LL(1) parser visualizer written in TypeScript. It reads a grammar, computes FIRST and FOLLOW sets, constructs an LL(1) parse table, runs a parser on input strings producing parse states and a parse tree, and renders the parser state and tables in the UI for step-by-step inspection.

## How it works (high level)

- Parse a grammar text into an internal grammar representation.
- Compute FIRST sets for nonterminals and terminals.
- Compute FOLLOW sets for nonterminals.
- Build the LL(1) parse table from FIRST and FOLLOW sets.
- Run the LL(1) parser using the parse table to produce parser states and a parse tree.
- Lay out and render the parse tree and UI tables to visualize parser actions and state transitions.

## Project Organization

- `index.html`: App entry page that loads the compiled `src` bundle and mounts the UI.
- `styles.css`: Styles for the UI.
- `tsconfig.json`: TypeScript compiler configuration.
- `src/index.ts`: Application bootstrap (wires UI, parser and tree components).

Folders under `src/`:

- `grammar/` — grammar analysis utilities:
  - `parseGrammar.ts`: Parses textual grammar input into the internal grammar `types` used across the app.
  - `types.ts`: Shared types and interfaces for grammar, productions, terminals and nonterminals.
  - `first.ts`: Computes FIRST sets for grammar symbols.
  - `follow.ts`: Computes FOLLOW sets for nonterminals.
  - `table.ts`: Builds the LL(1) parse table from FIRST/FOLLOW sets.

- `parser/` — parsing runtime and state:
  - `ll1.ts`: Implements the LL(1) parsing algorithm. Drives the parse process using the parse table and input token stream and emits parser steps/state for visualization.
  - `state.ts`: Defines parser state shapes (stack, input buffer, current action) and helpers to advance or snapshot parser execution.

- `tree/` — parse tree construction and rendering support:
  - `compute.ts`: Builds the parse tree data structure from parser traces or from the parser's derivations.
  - `layout.ts`: Computes positions/geometry for tree nodes to be rendered.
  - `render.ts`: Renders the tree (to canvas or DOM) according to the computed layout.

- `ui/` — user interface components and views:
  - `stateView.ts`: Shows the current parser stack, the input buffer, and highlights current actions/productions.
  - `tables.ts`: Renders FIRST/FOLLOW sets and the parse table; supports highlighting the active table cell for the current step.

## Key responsibilities / functions

Below are the main responsibilities each module provides (function names may vary — these are conceptual):

- Grammar parsing (`parseGrammar.ts`):
  - Parse grammar text into `{ nonterminals, terminals, productions, startSymbol }`.

- FIRST computation (`first.ts`):
  - Compute FIRST sets for all grammar symbols and provide utilities to query FIRST(X) or FIRST of a sequence.

- FOLLOW computation (`follow.ts`):
  - Compute FOLLOW sets for nonterminals, used for constructing parse table entries.

- Parse table construction (`table.ts`):
  - Build a mapping `table[nonterminal][terminal] -> production` that the LL(1) parser uses to decide expansions.

- LL(1) parser (`parser/ll1.ts`):
  - Expose a function or class that, given a grammar and input tokens, steps through parsing producing a sequence of parser states (stack, remaining input, output actions) suitable for visualization.

- Parser state model (`parser/state.ts`):
  - Utilities to represent and snapshot parser state; helpers for stepping, checking acceptance, and signaling errors.

- Parse tree construction (`tree/compute.ts`):
  - Build a concrete parse tree (nodes with children) from parser actions/productions.

- Tree layout & rendering (`tree/layout.ts`, `tree/render.ts`):
  - Compute node positions and render the tree to the UI, with highlighting and animation support.

- UI components (`ui/*.ts`):
  - Render FIRST/FOLLOW sets and the parse table; show parser stack/input and the rendered tree; wire step/continue controls for the user.

## Common development tasks

- Compile TypeScript once:

```bash
npx tsc
```

- Compile and watch for changes:

```bash
npx tsc --watch
```

- Serve the project locally (quick static server):

```bash
npx http-server . -c-1
# or
# npx serve .
```

- Open the app in your browser (Windows):

```powershell
start index.html
```

## Notes and next steps

- If you want, I can add more API-level documentation with exact exported function names and type signatures by scanning the `src/` code and listing the real function names and signatures.
- I can also add a minimal `package.json` and npm scripts for build/serve if you prefer an npm-based workflow.

---

Generated README for the LL(1) parser visualizer. If you'd like more detail (function signatures, examples of grammars supported, or sample screenshots), tell me which section to expand.
