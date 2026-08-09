import type { CellValue } from '../game/types'

interface CellProps {
  index: number
  value: CellValue
  isWinning: boolean
  disabled: boolean
  onClick: (index: number) => void
}

export function Cell({ index, value, isWinning, disabled, onClick }: CellProps) {
  const row = Math.floor(index / 3) + 1
  const col = (index % 3) + 1
  const label =
    value === null
      ? `Empty cell row ${row} column ${col}`
      : `${value} in row ${row} column ${col}`

  return (
    <button
      type="button"
      className={[
        'cell',
        value ? `cell--${value.toLowerCase()}` : 'cell--empty',
        isWinning ? 'cell--win' : '',
        value ? 'cell--filled' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      role="gridcell"
      aria-label={label}
      disabled={disabled}
      onClick={() => onClick(index)}
    >
      {value ? (
        <span className="cell__mark" aria-hidden="true">
          {value}
        </span>
      ) : null}
    </button>
  )
}
