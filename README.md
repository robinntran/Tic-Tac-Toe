# Gridlock — Tic-Tac-Toe

A lightweight React + TypeScript Tic-Tac-Toe game with classic two-player play,
a minimax AI, Ultimate mode, and polished UX (animations, sounds, themes, confetti).

## Features

- **Classic PvP** — local two-player on a 3×3 board with scoreboard
- **vs AI** — Easy / Medium / Hard (perfect minimax) difficulties
- **Ultimate Tic-Tac-Toe** — nine boards, active-board rules, meta-board wins
- **Polish** — mark/win animations, toggleable sound effects, light/dark theme, win confetti
- **Tests** — Vitest coverage for win detection, draw detection, and minimax correctness

## Requirements

- Node.js 22+ and npm 10+

## Getting started

```bash
npm ci          # or: npm install
npm run dev     # http://localhost:5173
```

Open the URL in your browser and play.

## Scripts

| Command              | Description                               |
| -------------------- | ----------------------------------------- |
| `npm run dev`        | Start Vite dev server on port 5173        |
| `npm run build`      | Type-check and build production bundle    |
| `npm run preview`    | Preview the production build              |
| `npm run lint`       | Run ESLint                                |
| `npm test`           | Run unit tests once                       |
| `npm run test:watch` | Run tests in watch mode                   |

## Project structure

```
src/
  game/
    classic.ts      # Classic board logic
    ai.ts           # Minimax + difficulty helpers
    ultimate.ts     # Ultimate mode rules
    *.test.ts       # Logic tests
  components/
    Board.tsx
    Cell.tsx
    GameControls.tsx
    Scoreboard.tsx
    UltimateBoard.tsx
    Confetti.tsx
  hooks/
    useTheme.ts
    useSound.ts
  App.tsx
```

## Cloud Agent environment

`.cursor/environment.json` installs with `npm ci` and starts `npm run dev`
(port `5173`).
