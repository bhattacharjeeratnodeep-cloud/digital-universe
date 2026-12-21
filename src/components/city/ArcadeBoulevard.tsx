import { useEffect, useRef, useState } from 'react';
import { CityRoomFrame } from './CityRoomFrame';
import type { CityRoomProps } from './types';

type GameMode = 'reflex' | 'memory';
type ReflexPhase = 'idle' | 'waiting' | 'go' | 'result';

const MEMORY_SYMBOLS = ['✦', '☾', '✧', '☼'];
const HIGH_SCORE_KEY = 'ratnos-universe-mystery-city-reflex-best';

function readBestScore(): number {
  try {
    const saved = Number(window.localStorage.getItem(HIGH_SCORE_KEY));
    return Number.isFinite(saved) && saved > 0 ? saved : 0;
  } catch (error) {
    console.warn('Mystery City arcade score could not be loaded.', error);
    return 0;
  }
}

function saveBestScore(score: number): void {
  try {
    window.localStorage.setItem(HIGH_SCORE_KEY, String(score));
  } catch (error) {
    console.warn('Mystery City arcade score could not be saved.', error);
  }
}

export default function ArcadeBoulevard({
  onBackToCity,
  onBackToCastle,
  onExitCity,
  discoveries,
  markDiscovered,
  playEffect,
  soundEnabled,
  onToggleSound,
}: CityRoomProps) {
  const [mode, setMode] = useState<GameMode>('reflex');
  const [phase, setPhase] = useState<ReflexPhase>('idle');
  const [reaction, setReaction] = useState<number | null>(null);
  const [best, setBest] = useState(readBestScore);
  const [cards, setCards] = useState(() => [...MEMORY_SYMBOLS, ...MEMORY_SYMBOLS].sort(() => Math.random() - 0.5));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [memoryPoints, setMemoryPoints] = useState(0);
  const timerRef = useRef<number | null>(null);
  const goTimeRef = useRef(0);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  const startReflex = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setReaction(null);
    setPhase('waiting');
    timerRef.current = window.setTimeout(() => {
      goTimeRef.current = performance.now();
      setPhase('go');
    }, 900 + Math.random() * 1700);
    playEffect();
  };

  const clickTarget = () => {
    if (phase === 'waiting') {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      setPhase('result');
      setReaction(-1);
      playEffect();
      return;
    }
    if (phase !== 'go') return;

    const result = Math.round(performance.now() - goTimeRef.current);
    setPhase('result');
    setReaction(result);
    if (best === 0 || result < best) {
      setBest(result);
      saveBestScore(result);
    }
    markDiscovered('arcade-reflex-record');
    playEffect(true);
  };

  const resetMemory = () => {
    setCards([...MEMORY_SYMBOLS, ...MEMORY_SYMBOLS].sort(() => Math.random() - 0.5));
    setFlipped([]);
    setMatched([]);
    setMemoryPoints(0);
    playEffect();
  };

  const flipCard = (index: number) => {
    if (matched.includes(index)) return;
    if (flipped.length === 2) {
      setFlipped([index]);
      playEffect();
      return;
    }

    if (flipped.length === 1) {
      const pair = [flipped[0], index];
      setFlipped(pair);
      if (cards[pair[0]] === cards[pair[1]]) {
        const nextMatched = [...matched, ...pair];
        setMatched(nextMatched);
        if (nextMatched.length === cards.length) {
          setMemoryPoints((points) => points + 4);
          markDiscovered('arcade-memory-clear');
          playEffect(true);
          return;
        }
      } else {
        setMemoryPoints((points) => Math.max(0, points - 1));
      }
    } else {
      setFlipped([index]);
    }

    playEffect();
  };

  return (
    <CityRoomFrame
      id="arcade-boulevard"
      name="ARCADE BOULEVARD"
      tagline="A row of glowing cabinets, pocket-sized games, and friendly scoreboards."
      onBackToCity={onBackToCity}
      onBackToCastle={onBackToCastle}
      onExitCity={onExitCity}
      soundEnabled={soundEnabled}
      onToggleSound={onToggleSound}
    >
      <div className="arcade-cabinet-row">
        <button type="button" className={`arcade-cabinet${mode === 'reflex' ? ' is-selected' : ''}`} onClick={() => setMode('reflex')}>
          <span aria-hidden="true">⚡</span><strong>Neon Reflex</strong><small>Test your reaction</small>
        </button>
        <button type="button" className={`arcade-cabinet arcade-cabinet--memory${mode === 'memory' ? ' is-selected' : ''}`} onClick={() => setMode('memory')}>
          <span aria-hidden="true">✦</span><strong>Starlight Pairs</strong><small>Match the symbols</small>
        </button>
      </div>

      {mode === 'reflex' ? (
        <section className={`city-feature-card reflex-game reflex-game--${phase}`}>
          <span className="city-eyebrow">Cabinet 01 • Neon Reflex</span>
          <h3>{phase === 'waiting' ? 'Wait for the green signal…' : phase === 'go' ? 'NOW!' : 'Tap when the light turns green'}</h3>
          <button type="button" className="reflex-target" onClick={clickTarget} aria-label="Tap the reaction test target">
            {phase === 'go' ? 'TAP!' : phase === 'waiting' ? '…' : '✦'}
          </button>
          <div className="city-action-row">
            <button type="button" className="city-primary-button" onClick={startReflex}>Start / replay</button>
            <span className="city-score-chip">Best: {best ? `${best} ms` : '—'}</span>
          </div>
          {reaction !== null && <p className="city-feedback" role="status">{reaction < 0 ? 'Too soon! Wait for green and try again.' : `Your time: ${reaction} ms`}</p>}
        </section>
      ) : (
        <section className="city-feature-card memory-game">
          <div className="city-section-heading">
            <div><span className="city-eyebrow">Cabinet 02 • Starlight Pairs</span><h3>Find every matching pair</h3></div>
            <span className="city-score-chip">Score: {memoryPoints}</span>
          </div>
          <div className="memory-grid">
            {cards.map((symbol, index) => {
              const isFaceUp = flipped.includes(index) || matched.includes(index);
              return (
                <button type="button" className={`memory-tile${isFaceUp ? ' is-face-up' : ''}`} key={index} onClick={() => flipCard(index)} aria-label={isFaceUp ? `Card ${index + 1}: ${symbol}` : `Reveal card ${index + 1}`}>
                  {isFaceUp ? symbol : '?'}
                </button>
              );
            })}
          </div>
          <div className="city-action-row">
            <button type="button" className="city-secondary-button" onClick={resetMemory}>Replay memory game</button>
            {discoveries.has('arcade-memory-clear') && <span className="city-discovery-chip">Starlight set cleared</span>}
          </div>
        </section>
      )}
    </CityRoomFrame>
  );
}
