# Tic-Tac-Toe

A local two-player Tic-Tac-Toe app with Classic and Ultimate modes, undo/redo,
an optional move timer, animated scoreboard stats, and a replayable game history.
Built with React, TypeScript, and Vite.

## Features

- **Classic** 3×3 and **Ultimate** (3×3 of 3×3) modes
- Undo / redo move history within a game
- Optional move timer with auto-forfeit
- Win / loss / draw records per player (localStorage)
- Game history log with move-by-move replay
- Animated scoreboard pulses on results

### Ultimate rules (short)

Play on a 3×3 grid of tic-tac-toe boards. Winning a small board claims that cell
on the large board. The cell you play determines which board your opponent must
play in next. If that board is already finished, they may play on any open board.
First to win the large board wins the match.

## Requirements

- Node.js 22+ and npm 10+

## Getting started

```bash
npm ci        # install dependencies (use `npm install` for a fresh clone)
npm run dev   # start the Vite dev server at http://localhost:5173
```

## Available scripts

| Command              | Description                                |
| -------------------- | ------------------------------------------ |
| `npm run dev`        | Start the development server (Vite)        |
| `npm run build`      | Type-check and build the production bundle |
| `npm run preview`    | Preview the production build locally       |
| `npm run lint`       | Lint the project with ESLint               |
| `npm test`           | Run the unit tests once (Vitest)           |
| `npm run test:watch` | Run the tests in watch mode                |

## Project structure

```
src/
  game.ts / ultimate.ts / session.ts  # Pure game logic
  storage.ts                          # localStorage stats + history
  useGameController.ts                # UI state, undo/redo, timer
  components/                         # Board, scoreboard, history/replay
  App.tsx                             # Shell UI
```

## Cloud Agent environment

`.cursor/environment.json` installs dependencies with `npm ci` and runs
`npm run dev` in a persistent terminal on port 5173.
