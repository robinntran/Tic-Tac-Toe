import type { Cell as CellValue } from '../game';

interface CellProps {
  index: number;
  value: CellValue;
  isWinning: boolean;
  disabled: boolean;
  onSelect: (index: number) => void;
  labelPrefix?: string;
}

export function Cell({
  index,
  value,
  isWinning,
  disabled,
  onSelect,
  labelPrefix = 'Cell',
}: CellProps) {
  return (
    <button
      type="button"
      className={[
        'cell',
        value ? `cell--${value}` : '',
        isWinning ? 'cell--win' : '',
        value ? 'cell--placed' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      onClick={() => onSelect(index)}
      disabled={disabled || value !== null}
      aria-label={`${labelPrefix} ${index + 1}${value ? `, ${value}` : ', empty'}`}
    >
      {value ? <span className="cell__mark">{value}</span> : null}
    </button>
  );
}
