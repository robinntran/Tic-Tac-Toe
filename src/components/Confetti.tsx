import { useMemo } from 'react';

interface ConfettiProps {
  active: boolean;
}

const PIECE_COUNT = 48;

export function Confetti({ active }: ConfettiProps) {
  const pieces = useMemo(
    () =>
      Array.from({ length: PIECE_COUNT }, (_, i) => ({
        id: i,
        left: `${(i * 17) % 100}%`,
        delay: `${(i % 12) * 0.05}s`,
        duration: `${1.6 + (i % 5) * 0.15}s`,
        hue: (i * 47) % 360,
        size: 6 + (i % 5),
        drift: -40 + (i % 9) * 10,
      })),
    [],
  );

  if (!active) return null;

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((piece) => (
        <span
          key={piece.id}
          className="confetti__piece"
          style={{
            left: piece.left,
            animationDelay: piece.delay,
            animationDuration: piece.duration,
            background: `hsl(${piece.hue} 80% 60%)`,
            width: piece.size,
            height: piece.size * 0.6,
            // CSS custom property for horizontal drift
            ['--drift' as string]: `${piece.drift}px`,
          }}
        />
      ))}
    </div>
  );
}
