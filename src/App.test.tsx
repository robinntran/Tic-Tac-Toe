import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import App from './App';

describe('<App /> classic PvP', () => {
  it('renders the brand, board, and initial turn', () => {
    render(<App />);
    expect(screen.getByText('Gridlock')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent("Player X's turn");
    expect(screen.getAllByRole('button', { name: /^Cell / })).toHaveLength(9);
  });

  it('lets X win across the top row and updates the score', () => {
    render(<App />);
    const cell = (n: number) =>
      screen.getByRole('button', { name: new RegExp(`^Cell ${n}`) });

    fireEvent.click(cell(1));
    fireEvent.click(cell(4));
    fireEvent.click(cell(2));
    fireEvent.click(cell(5));
    fireEvent.click(cell(3));

    expect(screen.getByRole('status')).toHaveTextContent('Player X wins!');
    const xScore = screen.getByText('Player X').parentElement;
    expect(xScore).toHaveTextContent('1');
  });

  it('switches to Ultimate mode', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Ultimate' }));
    expect(screen.getByRole('grid', { name: /Ultimate/i })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/any board/i);
  });
});

describe('<App /> vs AI', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('AI responds after the human move', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'vs AI' }));
    expect(screen.getByRole('status')).toHaveTextContent('Your turn');

    fireEvent.click(screen.getByRole('button', { name: /^Cell 1/ }));
    expect(screen.getByRole('status')).toHaveTextContent('AI is thinking');

    await act(async () => {
      vi.advanceTimersByTime(500);
    });

    const marks = screen
      .getAllByRole('button', { name: /^Cell / })
      .filter((btn) => /,\s*[XO]/.test(btn.getAttribute('aria-label') ?? ''));
    expect(marks.length).toBeGreaterThanOrEqual(2);
  });
});
