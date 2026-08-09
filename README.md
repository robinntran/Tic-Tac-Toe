# TACTOE

An advanced tic-tac-toe web app with local multiplayer and a minimax AI.

## Features

- Classic 3×3 board with responsive UI (mobile and desktop)
- **Player vs Player** (same device) and **Player vs AI**
- AI difficulties:
  - **Easy** — random valid moves
  - **Medium** — depth-limited minimax with occasional mistakes
  - **Hard** — full minimax (unbeatable)
- Win / draw detection with a highlighted winning line
- Clear turn and game-state messaging

## Quick start

```bash
npm install
npm run dev
```

## Scripts

| Command        | Description                |
| -------------- | -------------------------- |
| `npm run dev`  | Start Vite dev server      |
| `npm run build`| Typecheck and production build |
| `npm run test` | Run unit tests             |
| `npm run preview` | Preview production build |

## Stack

React 19 · TypeScript · Vite · Vitest
