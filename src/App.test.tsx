import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

describe('<App />', () => {
  it('renders the board and initial turn', () => {
    render(<App />);
    expect(screen.getByText('Tic-Tac-Toe')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent("Player X's turn");
    expect(screen.getAllByRole('button', { name: /Cell/ })).toHaveLength(9);
  });

  it('lets X win across the top row and updates the score', () => {
    render(<App />);
    const cell = (n: number) =>
      screen.getByRole('button', { name: new RegExp(`^Cell ${n}`) });

    // X: 1, O: 4, X: 2, O: 5, X: 3 -> X wins top row
    fireEvent.click(cell(1));
    fireEvent.click(cell(4));
    fireEvent.click(cell(2));
    fireEvent.click(cell(5));
    fireEvent.click(cell(3));

    expect(screen.getByRole('status')).toHaveTextContent('Player X wins!');
    const xScore = screen.getByText('Player X').parentElement;
    expect(xScore).toHaveTextContent('1');
  });
});
