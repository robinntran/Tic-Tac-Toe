import { useCallback, useEffect, useRef, useState } from 'react';

export type SoundKind = 'move' | 'win' | 'draw';

const STORAGE_KEY = 'ttt-sound';

function getInitialEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === null) return true;
  return stored === '1';
}

function playTone(
  ctx: AudioContext,
  frequency: number,
  start: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainValue = 0.08,
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function useSound() {
  const [enabled, setEnabled] = useState(getInitialEnabled);
  const ctxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0');
  }, [enabled]);

  const ensureContext = useCallback(async () => {
    if (!ctxRef.current) {
      ctxRef.current = new AudioContext();
    }
    if (ctxRef.current.state === 'suspended') {
      await ctxRef.current.resume();
    }
    return ctxRef.current;
  }, []);

  const play = useCallback(
    async (kind: SoundKind) => {
      if (!enabled) return;
      try {
        const ctx = await ensureContext();
        const t = ctx.currentTime;
        switch (kind) {
          case 'move':
            playTone(ctx, 520, t, 0.08, 'triangle', 0.06);
            break;
          case 'win':
            playTone(ctx, 523.25, t, 0.12, 'sine', 0.09);
            playTone(ctx, 659.25, t + 0.1, 0.12, 'sine', 0.09);
            playTone(ctx, 783.99, t + 0.2, 0.18, 'sine', 0.1);
            break;
          case 'draw':
            playTone(ctx, 300, t, 0.15, 'sine', 0.06);
            playTone(ctx, 240, t + 0.12, 0.2, 'sine', 0.05);
            break;
          default: {
            const _exhaustive: never = kind;
            return _exhaustive;
          }
        }
      } catch {
        // Audio can fail in restricted contexts; ignore.
      }
    },
    [enabled, ensureContext],
  );

  function toggleSound() {
    setEnabled((v) => !v);
  }

  return { enabled, toggleSound, play };
}
