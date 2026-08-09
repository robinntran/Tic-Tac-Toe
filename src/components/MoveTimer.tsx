import { useEffect, useRef, useState } from 'react';
import type { TimerSeconds } from '../types';

interface MoveTimerProps {
  seconds: TimerSeconds;
  urgentThreshold?: number;
  onExpire: () => void;
}

export function MoveTimer({
  seconds,
  urgentThreshold = 3,
  onExpire,
}: MoveTimerProps) {
  const [remaining, setRemaining] = useState<number>(seconds);
  const onExpireRef = useRef(onExpire);
  const ratio = remaining / seconds;

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    const started = Date.now();
    const id = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - started) / 1000);
      const left = Math.max(0, seconds - elapsed);
      setRemaining(left);
      if (left === 0) {
        window.clearInterval(id);
        onExpireRef.current();
      }
    }, 200);

    return () => window.clearInterval(id);
  }, [seconds]);

  return (
    <div
      className={`timer-bar ${remaining <= urgentThreshold ? 'is-urgent' : ''}`}
      role="timer"
      aria-label={`${remaining} seconds remaining`}
    >
      <div className="timer-bar__fill" style={{ transform: `scaleX(${ratio})` }} />
      <span className="timer-bar__label">{remaining}s</span>
    </div>
  );
}
