import { checkWinner, getEmptyIndices, getOpponent, isBoardFull } from './logic'
import type { Board, Difficulty, Player } from './types'

export interface AiMoveOptions {
  difficulty: Difficulty
  /** Random source for easy / medium imperfect play. Inject for tests. */
  random?: () => number
}

interface ScoredMove {
  index: number
  score: number
}

function randomChoice<T>(items: T[], random: () => number): T {
  const i = Math.floor(random() * items.length)
  return items[Math.min(i, items.length - 1)]!
}

/**
 * Classic minimax for tic-tac-toe.
 * Maximizing player is `aiPlayer`; scores are from AI's perspective.
 * @param depthLimit remaining depth; `null` = unbounded (perfect play)
 */
function minimax(
  board: Board,
  aiPlayer: Player,
  current: Player,
  depth: number,
  depthLimit: number | null,
  alpha: number,
  beta: number,
): number {
  const win = checkWinner(board)
  if (win) {
    if (win.winner === aiPlayer) return 10 - depth
    return depth - 10
  }
  if (isBoardFull(board)) return 0
  if (depthLimit !== null && depth >= depthLimit) return 0

  const empties = getEmptyIndices(board)
  const maximizing = current === aiPlayer

  if (maximizing) {
    let best = -Infinity
    for (const index of empties) {
      const next = [...board]
      next[index] = current
      const score = minimax(
        next,
        aiPlayer,
        getOpponent(current),
        depth + 1,
        depthLimit,
        alpha,
        beta,
      )
      best = Math.max(best, score)
      alpha = Math.max(alpha, best)
      if (beta <= alpha) break
    }
    return best
  }

  let best = Infinity
  for (const index of empties) {
    const next = [...board]
    next[index] = current
    const score = minimax(
      next,
      aiPlayer,
      getOpponent(current),
      depth + 1,
      depthLimit,
      alpha,
      beta,
    )
    best = Math.min(best, score)
    beta = Math.min(beta, best)
    if (beta <= alpha) break
  }
  return best
}

function scoreAllMoves(
  board: Board,
  aiPlayer: Player,
  depthLimit: number | null,
): ScoredMove[] {
  const empties = getEmptyIndices(board)
  return empties.map((index) => {
    const next = [...board]
    next[index] = aiPlayer
    const score = minimax(
      next,
      aiPlayer,
      getOpponent(aiPlayer),
      0,
      depthLimit,
      -Infinity,
      Infinity,
    )
    return { index, score }
  })
}

function bestMoves(scored: ScoredMove[]): ScoredMove[] {
  let bestScore = -Infinity
  for (const move of scored) {
    if (move.score > bestScore) bestScore = move.score
  }
  return scored.filter((m) => m.score === bestScore)
}

/** Medium: depth-2 minimax with ~30% chance to pick a suboptimal empty cell. */
const MEDIUM_DEPTH = 2
const MEDIUM_MISTAKE_RATE = 0.3

/**
 * Choose an AI move for the given board.
 * Caller must ensure the board is not terminal and it is `aiPlayer`'s turn.
 */
export function chooseAiMove(
  board: Board,
  aiPlayer: Player,
  options: AiMoveOptions,
): number {
  const random = options.random ?? Math.random
  const empties = getEmptyIndices(board)

  if (empties.length === 0) {
    throw new Error('No valid moves')
  }

  switch (options.difficulty) {
    case 'easy':
      return randomChoice(empties, random)

    case 'medium': {
      if (random() < MEDIUM_MISTAKE_RATE) {
        return randomChoice(empties, random)
      }
      const scored = scoreAllMoves(board, aiPlayer, MEDIUM_DEPTH)
      const best = bestMoves(scored)
      return randomChoice(best, random).index
    }

    case 'hard': {
      const scored = scoreAllMoves(board, aiPlayer, null)
      const best = bestMoves(scored)
      return randomChoice(best, random).index
    }

    default: {
      const _exhaustive: never = options.difficulty
      return _exhaustive
    }
  }
}
