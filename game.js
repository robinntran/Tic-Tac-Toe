const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const state = {
  board: Array(9).fill(null),
  currentPlayer: "X",
  scores: { X: 0, O: 0, draws: 0 },
  round: 1,
  gameOver: false,
  winningLine: null,
};

const boardEl = document.getElementById("board");
const cells = Array.from(document.querySelectorAll(".cell"));
const statusEl = document.getElementById("status");
const scoreXEl = document.getElementById("score-x");
const scoreOEl = document.getElementById("score-o");
const scoreDrawsEl = document.getElementById("score-draws");
const nextRoundBtn = document.getElementById("next-round");
const resetScoresBtn = document.getElementById("reset-scores");
const winLineEl = document.getElementById("win-line");
const scoreCards = {
  X: document.querySelector('.score-card[data-player="X"]'),
  O: document.querySelector('.score-card[data-player="O"]'),
  draws: document.querySelector('.score-card[data-player="draws"]'),
};

function getWinner(board) {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { player: board[a], line };
    }
  }
  return null;
}

function setStatus(message, variant = "") {
  statusEl.classList.remove("is-win", "is-draw");
  if (variant) {
    statusEl.classList.add(variant);
  }
  statusEl.textContent = message;
}

function showTurnStatus() {
  setStatus(`Round ${state.round} — Player ${state.currentPlayer}'s turn`);
}

function bumpScore(el) {
  el.classList.remove("bump");
  void el.offsetWidth;
  el.classList.add("bump");
}

function updateScoreboard() {
  scoreXEl.textContent = String(state.scores.X);
  scoreOEl.textContent = String(state.scores.O);
  scoreDrawsEl.textContent = String(state.scores.draws);

  const { X, O } = state.scores;
  scoreCards.X.classList.toggle("is-leading", X > O);
  scoreCards.O.classList.toggle("is-leading", O > X);
  scoreCards.draws.classList.remove("is-leading");
}

function placeWinLine(line) {
  const first = cells[line[0]];
  const last = cells[line[2]];
  const boardRect = boardEl.getBoundingClientRect();
  const firstRect = first.getBoundingClientRect();
  const lastRect = last.getBoundingClientRect();

  const x1 = firstRect.left + firstRect.width / 2 - boardRect.left;
  const y1 = firstRect.top + firstRect.height / 2 - boardRect.top;
  const x2 = lastRect.left + lastRect.width / 2 - boardRect.left;
  const y2 = lastRect.top + lastRect.height / 2 - boardRect.top;

  const length = Math.hypot(x2 - x1, y2 - y1);
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;

  winLineEl.hidden = false;
  winLineEl.style.width = `${length}px`;
  winLineEl.style.left = `${x1}px`;
  winLineEl.style.top = `${y1 - 1.5}px`;
  winLineEl.style.setProperty("--angle", `${angle}deg`);
}

function clearWinLine() {
  winLineEl.hidden = true;
  winLineEl.removeAttribute("style");
}

function renderBoard() {
  cells.forEach((cell, index) => {
    const mark = state.board[index];
    cell.textContent = mark ?? "";
    cell.classList.remove("mark-x", "mark-o", "winner");
    if (mark === "X") cell.classList.add("mark-x");
    if (mark === "O") cell.classList.add("mark-o");
    cell.disabled = state.gameOver || Boolean(mark);
    cell.setAttribute(
      "aria-label",
      mark ? `Cell ${index + 1}, ${mark}` : `Cell ${index + 1}, empty`
    );
  });

  if (state.winningLine) {
    state.winningLine.forEach((index) => {
      cells[index].classList.add("winner");
    });
    placeWinLine(state.winningLine);
  } else {
    clearWinLine();
  }
}

function endRound(result) {
  state.gameOver = true;
  nextRoundBtn.disabled = false;

  if (result === "draw") {
    state.scores.draws += 1;
    bumpScore(scoreDrawsEl);
    setStatus(`Round ${state.round} — Draw!`, "is-draw");
  } else {
    state.scores[result.player] += 1;
    state.winningLine = result.line;
    const scoreEl = result.player === "X" ? scoreXEl : scoreOEl;
    bumpScore(scoreEl);
    setStatus(`Round ${state.round} — Player ${result.player} wins!`, "is-win");
  }

  updateScoreboard();
  renderBoard();
}

function handleCellClick(index) {
  if (state.gameOver || state.board[index]) return;

  state.board[index] = state.currentPlayer;
  renderBoard();

  const winner = getWinner(state.board);
  if (winner) {
    endRound(winner);
    return;
  }

  if (state.board.every(Boolean)) {
    endRound("draw");
    return;
  }

  state.currentPlayer = state.currentPlayer === "X" ? "O" : "X";
  showTurnStatus();
}

function startNextRound() {
  state.round += 1;
  state.board = Array(9).fill(null);
  // Odd rounds start with X; even rounds start with O
  state.currentPlayer = state.round % 2 === 1 ? "X" : "O";
  state.gameOver = false;
  state.winningLine = null;
  nextRoundBtn.disabled = true;
  showTurnStatus();
  renderBoard();
}

function resetScores() {
  state.scores = { X: 0, O: 0, draws: 0 };
  state.round = 1;
  state.board = Array(9).fill(null);
  state.currentPlayer = "X";
  state.gameOver = false;
  state.winningLine = null;
  nextRoundBtn.disabled = true;
  showTurnStatus();
  updateScoreboard();
  renderBoard();
}

cells.forEach((cell) => {
  cell.addEventListener("click", () => {
    handleCellClick(Number(cell.dataset.index));
  });
});

nextRoundBtn.addEventListener("click", startNextRound);
resetScoresBtn.addEventListener("click", resetScores);

window.addEventListener("resize", () => {
  if (state.winningLine) {
    placeWinLine(state.winningLine);
  }
});

updateScoreboard();
renderBoard();
showTurnStatus();
