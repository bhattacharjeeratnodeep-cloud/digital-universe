import { useEffect, useState } from 'react';
import type { GameAudioEngine } from '../../audio/GameAudioEngine';

interface GameProps {
  audio: GameAudioEngine;
  isPaused: boolean;
}

const PALETTE = [
  { name: 'Gold', hex: '#e8b959' },
  { name: 'Crimson', hex: '#d9534f' },
  { name: 'Sapphire', hex: '#4a90e2' },
  { name: 'Emerald', hex: '#3cb371' },
  { name: 'Amethyst', hex: '#9b6bdc' },
  { name: 'Coral', hex: '#f28b66' },
  { name: 'Cyan', hex: '#3ec7c7' },
  { name: 'Rose', hex: '#e072a4' },
];

const BEST_KEY = 'ratno_arcade_color_best';

function makeRound(level: number) {
  const count = Math.min(8, Math.max(4, 3 + Math.ceil(level / 2)));
  const pool = [...PALETTE].sort(() => Math.random() - 0.5).slice(0, count);
  const target = pool[Math.floor(Math.random() * pool.length)];
  const decoy = pool[Math.floor(Math.random() * pool.length)];
  return {
    choices: pool,
    target,
    textColor: level >= 2 ? decoy.hex : target.hex,
  };
}

export function ColorMatchGame({ audio, isPaused }: GameProps) {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [level, setLevel] = useState(1);
  const [round, setRound] = useState(() => makeRound(1));
  const [feedback, setFeedback] = useState('Pick the matching colour!');
  const [gameOver, setGameOver] = useState(false);
  const [bestScore, setBestScore] = useState<number>(() => {
    const saved = localStorage.getItem(BEST_KEY);
    return saved ? parseInt(saved, 10) || 0 : 0;
  });

  useEffect(() => {
    if (isPaused || gameOver) return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        return Math.max(0, t - 1);
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPaused, gameOver]);

  useEffect(() => {
    if (timeLeft === 0) setGameOver(true);
  }, [timeLeft]);

  const handlePick = (name: string) => {
    if (isPaused || gameOver) return;
    if (name === round.target.name) {
      audio.playSfx('catch');
      const nextScore = score + 10 * level;
      const nextLevel = 1 + Math.floor(nextScore / 60);
      setScore(nextScore);
      setLevel(nextLevel);
      setFeedback(`Matched! +${10 * level}`);
      setRound(makeRound(nextLevel));
      if (nextScore > bestScore) {
        setBestScore(nextScore);
        localStorage.setItem(BEST_KEY, String(nextScore));
      }
    } else {
      audio.playSfx('miss');
      setTimeLeft((t) => Math.max(0, t - 2));
      setFeedback(`Wrong! That was ${name} (-2s)`);
    }
  };

  const restart = () => {
    audio.playSfx('start');
    setScore(0);
    setTimeLeft(30);
    setLevel(1);
    setRound(makeRound(1));
    setFeedback('Pick the matching colour!');
    setGameOver(false);
  };

  return (
    <div className="game-inner">
      <div className="game-stats-row">
        <span>Score: <strong>{score}</strong></span>
        <span>Time: <strong>{timeLeft}s</strong></span>
        <span>Level: <strong>{level}</strong></span>
        <span>Best: <strong>{bestScore}</strong></span>
      </div>

      <div className="color-target-box">
        <span className="color-target-label">MATCH THE WORD</span>
        <strong className="color-target-word" style={{ color: round.textColor }}>
          {round.target.name}
        </strong>
        <p className="color-feedback">{feedback}</p>
      </div>

      <div className="color-choices-grid">
        {round.choices.map((item) => (
          <button
            key={item.name}
            type="button"
            className="color-choice-btn"
            style={{ backgroundColor: item.hex }}
            onClick={() => handlePick(item.name)}
            disabled={isPaused || gameOver}
            aria-label={item.name}
          >
            <span className="sr-only-text">{item.name}</span>
          </button>
        ))}
      </div>

      <div className="game-subcontrols">
        <button type="button" className="game-chip-btn" onClick={restart}>
          {gameOver ? 'Play Again' : 'Restart'}
        </button>
      </div>

      {gameOver && (
        <div className="game-result-banner">
          Time’s up! Final score: <strong>{score}</strong>
        </div>
      )}
    </div>
  );
}
