import { useEffect, useRef, useState } from 'react';
import type { GameAudioEngine } from '../../audio/GameAudioEngine';

interface GameProps {
  audio: GameAudioEngine;
  isPaused: boolean;
}

type Phase = 'idle' | 'waiting' | 'go' | 'tooSoon' | 'result';
const BEST_KEY = 'ratno_arcade_reaction_best';

export function ReactionChallengeGame({ audio, isPaused }: GameProps) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [reactionMs, setReactionMs] = useState<number | null>(null);
  const [bestMs, setBestMs] = useState<number | null>(() => {
    const saved = localStorage.getItem(BEST_KEY);
    return saved ? parseInt(saved, 10) || null : null;
  });

  const timerRef = useRef<number | null>(null);
  const goTimeRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (isPaused && (phase === 'waiting' || phase === 'go')) {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setPhase('idle');
      setReactionMs(null);
    }
  }, [isPaused, phase]);

  const startRound = () => {
    if (isPaused) return;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setPhase('waiting');
    setReactionMs(null);
    audio.playSfx('click');

    const delay = 1400 + Math.floor(Math.random() * 2600);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      goTimeRef.current = performance.now();
      setPhase('go');
      audio.playSfx('catch');
    }, delay);
  };

  const handlePadClick = () => {
    if (isPaused) return;
    if (phase === 'idle' || phase === 'tooSoon' || phase === 'result') {
      startRound();
      return;
    }
    if (phase === 'waiting') {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      audio.playSfx('miss');
      setPhase('tooSoon');
      return;
    }
    if (phase === 'go') {
      const ms = Math.round(performance.now() - goTimeRef.current);
      setReactionMs(ms);
      setPhase('result');
      audio.playSfx('start');
      if (bestMs === null || ms < bestMs) {
        setBestMs(ms);
        localStorage.setItem(BEST_KEY, String(ms));
      }
    }
  };

  const label =
    phase === 'idle'
      ? 'Tap to Start'
      : phase === 'waiting'
        ? 'Wait for GO...'
        : phase === 'go'
          ? 'TAP NOW!'
          : phase === 'tooSoon'
            ? 'False Start! Tap to Retry'
            : `${reactionMs} ms — Tap Again`;

  return (
    <div className="game-inner">
      <div className="game-stats-row">
        <span>Last: <strong>{reactionMs !== null ? `${reactionMs} ms` : '—'}</strong></span>
        <span>Best: <strong>{bestMs !== null ? `${bestMs} ms` : '—'}</strong></span>
      </div>

      <button
        type="button"
        className={`reaction-pad reaction-pad--${phase}`}
        onClick={handlePadClick}
        disabled={isPaused}
      >
        <span className="reaction-pad-text">{label}</span>
      </button>
    </div>
  );
}
