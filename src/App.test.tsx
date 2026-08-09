import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';
import { clearPersistedData } from './storage';

describe('<App />', () => {
  beforeEach(() => {
    clearPersistedData();
    vi.stubGlobal(
      'localStorage',
      (() => {
        const store = new Map<string, string>();
        return {
          getItem: (key: string) => store.get(key) ?? null,
          setItem: (key: string, value: string) => {
            store.set(key, value);
          },
          removeItem: (key: string) => {
            store.delete(key);
          },
          clear: () => store.clear(),
        };
      })(),
    );
  });

  it('renders the brand, board, and initial turn', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /tic tac toe/i })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent("Player X's turn");
    expect(screen.getAllByRole('button', { name: /^Cell / })).toHaveLength(9);
  });

  it('lets X win across the top row and updates the scoreboard', () => {
    render(<App />);
    const cell = (n: number) =>
      screen.getByRole('button', { name: new RegExp(`^Cell ${n}\\b`) });

    fireEvent.click(cell(1));
    fireEvent.click(cell(4));
    fireEvent.click(cell(2));
    fireEvent.click(cell(5));
    fireEvent.click(cell(3));

    expect(screen.getByRole('status')).toHaveTextContent('Player X wins!');
    expect(screen.getByTestId('score-x-wins')).toHaveTextContent('1');
    expect(screen.getByTestId('score-o-wins')).toHaveTextContent('0');
  });

  it('supports undo and redo during a classic game', () => {
    render(<App />);
    const cell = (n: number) =>
      screen.getByRole('button', { name: new RegExp(`^Cell ${n}\\b`) });

    fireEvent.click(cell(1));
    expect(cell(1)).toHaveTextContent('X');

    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(cell(1)).toHaveTextContent('');

    fireEvent.click(screen.getByRole('button', { name: 'Redo' }));
    expect(cell(1)).toHaveTextContent('X');
  });

  it('switches into ultimate mode with nine mini-boards', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Ultimate' }));
    expect(screen.getByRole('grid', { name: /ultimate/i })).toBeInTheDocument();
    expect(
      screen.getAllByRole('button', { name: /Board \d+, cell \d+/i }),
    ).toHaveLength(81);
  });

  it('logs finished games into history for replay', () => {
    render(<App />);
    const cell = (n: number) =>
      screen.getByRole('button', { name: new RegExp(`^Cell ${n}\\b`) });

    fireEvent.click(cell(1));
    fireEvent.click(cell(4));
    fireEvent.click(cell(2));
    fireEvent.click(cell(5));
    fireEvent.click(cell(3));

    const history = screen.getByLabelText('Game history');
    expect(within(history).getByText(/X won/i)).toBeInTheDocument();

    fireEvent.click(within(history).getByRole('button', { name: /X won/i }));
    expect(screen.getByLabelText('Game replay')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Prev' }));
    expect(screen.getByText(/Move 4 \/ 5/)).toBeInTheDocument();
  });
});
