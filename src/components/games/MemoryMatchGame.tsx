import { useEffect, useRef, useState } from 'react';
import type { GameAudioEngine } from '../../audio/GameAudioEngine';

interface GameProps {
  audio: GameAudioEngine;
  isPaused: boolean;
}

type Difficulty = 'easy' | 'medium' | 'hard';

const SYMBOLS = ['✦', '☾', '♛', '❖', '✿', '☀', '♪', '⚡', '♦', '♥'];
const DIFFICULTY_PAIRS: Record<Difficulty, number> = {
  easy: 6,
  medium: 8,
  hard: 10,
};

interface Card {
  uid: number;
  symbol: string;
  flipped: boolean;
  matched: boolean;
}

function createDeck(pairs: number): Card[] {
  const chosen = SYMBOLS.slice(0, pairs);
  const deck = [...chosen, ...chosen].map((symbol, idx) => ({
    uid: idx,
    symbol,
    flipped: false,
    matched: false,
  }));
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

const BEST_KEY = 'ratno_arcade_memory_best';

export function MemoryMatchGame({ audio, isPaused }: GameProps) {
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [cards, setCards] = useState<Card[]>(() => createDeck(DIFFICULTY_PAIRS.easy));
  const [openIndexes, setOpenIndexes] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [score, setScore] = useState(0);
  const [locked, setLocked] = useState(false);
  const [won, setWon] = useState(false);
  const mismatchTimerRef = useRef<number | null>(null);
  const mismatchIndexesRef = useRef<number[]>([]);
  const [bestScore, setBestScore] = useState<number>(() => {
    const saved = localStorage.getItem(BEST_KEY);
    return saved ? parseInt(saved, 10) || 0 : 0;
  });

  useEffect(() => {
    if (isPaused || won) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [isPaused, won]);

  useEffect(() => {
    if (isPaused || !locked || mismatchIndexesRef.current.length !== 2) return;

    const [first, second] = mismatchIndexesRef.current;
    const timerId = window.setTimeout(() => {
      mismatchTimerRef.current = null;
      mismatchIndexesRef.current = [];
      setCards((current) =>
        current.map((card, index) =>
          index === first || index === second ? { ...card, flipped: false } : card
        )
      );
      setOpenIndexes([]);
      setLocked(false);
    }, 650);
    mismatchTimerRef.current = timerId;

    return () => {
      window.clearTimeout(timerId);
      if (mismatchTimerRef.current === timerId) mismatchTimerRef.current = null;
    };
  }, [isPaused, locked]);

  const restart = (nextDiff: Difficulty = difficulty) => {
    if (mismatchTimerRef.current !== null) {
      window.clearTimeout(mismatchTimerRef.current);
      mismatchTimerRef.current = null;
    }
    mismatchIndexesRef.current = [];
    setDifficulty(nextDiff);
    setCards(createDeck(DIFFICULTY_PAIRS[nextDiff]));
    setOpenIndexes([]);
    setMoves(0);
    setSeconds(0);
    setScore(0);
    setLocked(false);
    setWon(false);
    audio.playSfx('start');
  };

  const handleFlip = (index: number) => {
    if (isPaused || locked || won) return;
    const card = cards[index];
    if (!card || card.flipped || card.matched) return;

    audio.playSfx('click');
    const nextCards = cards.map((c, i) => (i === index ? { ...c, flipped: true } : c));
    const nextOpen = [...openIndexes, index];
    setCards(nextCards);
    setOpenIndexes(nextOpen);

    if (nextOpen.length === 2) {
      setMoves((m) => m + 1);
      const [aIdx, bIdx] = nextOpen;
      if (nextCards[aIdx].symbol === nextCards[bIdx].symbol) {
        audio.playSfx('catch');
        const matched = nextCards.map((c, i) =>
          i === aIdx || i === bIdx ? { ...c, matched: true } : c
        );
        setCards(matched);
        setOpenIndexes([]);
        const nextScore = score + 100;
        setScore(nextScore);

        if (matched.every((c) => c.matched)) {
          const finalScore = Math.max(nextScore, nextScore + Math.max(0, 200 - seconds * 2 - moves * 5));
          setScore(finalScore);
          setWon(true);
          if (finalScore > bestScore) {
            setBestScore(finalScore);
            localStorage.setItem(BEST_KEY, String(finalScore));
          }
        }
      } else {
        mismatchIndexesRef.current = [aIdx, bIdx];
        setLocked(true);
        audio.playSfx('miss');
      }
    }
  };

  const colsClass =
    difficulty === 'hard' ? 'memory-grid--5' : 'memory-grid--4';

  return (
    <div className="game-inner">
      <div className="game-stats-row">
        <span>Moves: <strong>{moves}</strong></span>
        <span>Time: <strong>{seconds}s</strong></span>
        <span>Score: <strong>{score}</strong></span>
        <span>Best: <strong>{bestScore}</strong></span>
      </div>

      <div className="game-subcontrols">
        {(['easy', 'medium', 'hard'] as Difficulty[]).map((level) => (
          <button
            key={level}
            type="button"
            className={`game-chip-btn ${difficulty === level ? 'game-chip-btn--on' : ''}`}
            onClick={() => restart(level)}
          >
            {level.charAt(0).toUpperCase() + level.slice(1)}
          </button>
        ))}
        <button type="button" className="game-chip-btn" onClick={() => restart(difficulty)}>
          Restart
        </button>
      </div>

      <div className={`memory-grid ${colsClass}`}>
        {cards.map((card, index) => (
          <button
            key={card.uid}
            type="button"
            className={`memory-card ${card.flipped || card.matched ? 'memory-card--open' : ''} ${
              card.matched ? 'memory-card--matched' : ''
            }`}
            onClick={() => handleFlip(index)}
            disabled={isPaused}
            aria-label={card.flipped || card.matched ? card.symbol : 'Hidden card'}
          >
            {card.flipped || card.matched ? card.symbol : '✧'}
          </button>
        ))}
      </div>

      {won && (
        <div className="game-result-banner">
          Cleared in {moves} moves &amp; {seconds}s! Final score: <strong>{score}</strong>
        </div>
      )}
    </div>
  );
}
