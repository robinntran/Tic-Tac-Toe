# Tic-Tac-Toe

A modern, two-player Tic-Tac-Toe game built with React, TypeScript, and Vite.
Play in the browser, keep score across rounds, and highlight winning lines.

## Features

- Two-player local play (X and O)
- Persistent scoreboard (wins and draws) across rounds
- Winning line highlight and turn indicator
- Pure, well-tested game logic separated from the UI
- Fully typed with strict TypeScript

## Requirements

- Node.js 22+ and npm 10+

## Getting started

```bash
npm ci        # install dependencies (use `npm install` for a fresh clone)
npm run dev   # start the Vite dev server at http://localhost:5173
```

## Available scripts

| Command             | Description                                  |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | Start the development server (Vite)          |
| `npm run build`     | Type-check and build the production bundle    |
| `npm run preview`   | Preview the production build locally          |
| `npm run lint`      | Lint the project with ESLint                  |
| `npm test`          | Run the unit tests once (Vitest)             |
| `npm run test:watch`| Run the tests in watch mode                  |

## Project structure

```
src/
  game.ts        # Pure game logic (moves, win/draw detection)
  game.test.ts   # Unit tests for the game logic
  App.tsx        # Game UI and state
  App.test.tsx   # Component tests
  main.tsx       # App entry point
```

## Cloud Agent environment

This repository includes `.cursor/environment.json`, which installs dependencies
with `npm ci` and runs the dev server (`npm run dev`) in a persistent terminal.
