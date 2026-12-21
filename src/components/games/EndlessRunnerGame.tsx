import { useCallback, useEffect, useRef, useState } from 'react';
import type { GameAudioEngine } from '../../audio/GameAudioEngine';

interface GameProps {
  audio: GameAudioEngine;
  isPaused: boolean;
}

const BEST_KEY = 'ratno_arcade_runner_best';
const GROUND_Y = 175;
const PLAYER_X = 64;
const PLAYER_SIZE = 28;

export function EndlessRunnerGame({ audio, isPaused }: GameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(isPaused);
  const gameOverRef = useRef(false);

  const playerYRef = useRef(GROUND_Y - PLAYER_SIZE);
  const velYRef = useRef(0);
  const obstaclesRef = useRef<{ x: number; w: number; h: number }[]>([]);
  const scoreRef = useRef(0);
  const speedRef = useRef(4.2);
  const spawnTimerRef = useRef(0);

  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [bestScore, setBestScore] = useState<number>(() => {
    const saved = localStorage.getItem(BEST_KEY);
    return saved ? parseInt(saved, 10) || 0 : 0;
  });

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  const jump = useCallback(() => {
    if (pausedRef.current || gameOverRef.current) return;
    if (playerYRef.current >= GROUND_Y - PLAYER_SIZE - 1) {
      velYRef.current = -11.4;
      audio.playSfx('click');
    }
  }, [audio]);

  const restart = useCallback(() => {
    playerYRef.current = GROUND_Y - PLAYER_SIZE;
    velYRef.current = 0;
    obstaclesRef.current = [];
    scoreRef.current = 0;
    speedRef.current = 4.2;
    spawnTimerRef.current = 45;
    gameOverRef.current = false;
    setScore(0);
    setGameOver(false);
    audio.playSfx('start');
  }, [audio]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (gameOverRef.current) restart();
        else jump();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [jump, restart]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const width = canvas.width;
    const height = canvas.height;

    const loop = () => {
      if (!pausedRef.current && !gameOverRef.current) {
        // Physics
        velYRef.current += 0.58;
        playerYRef.current += velYRef.current;
        if (playerYRef.current > GROUND_Y - PLAYER_SIZE) {
          playerYRef.current = GROUND_Y - PLAYER_SIZE;
          velYRef.current = 0;
        }

        // Obstacles
        spawnTimerRef.current -= 1;
        if (spawnTimerRef.current <= 0) {
          const h = 24 + Math.random() * 24;
          obstaclesRef.current.push({ x: width + 20, w: 18 + Math.random() * 12, h });
          spawnTimerRef.current = Math.max(48, 92 - Math.floor(speedRef.current * 4));
        }

        obstaclesRef.current = obstaclesRef.current
          .map((o) => ({ ...o, x: o.x - speedRef.current }))
          .filter((o) => o.x + o.w > -20);

        // Collision
        for (const o of obstaclesRef.current) {
          const hitX = PLAYER_X + PLAYER_SIZE - 4 > o.x && PLAYER_X + 4 < o.x + o.w;
          const hitY = playerYRef.current + PLAYER_SIZE - 2 > GROUND_Y - o.h;
          if (hitX && hitY) {
            gameOverRef.current = true;
            setGameOver(true);
            audio.playSfx('miss');
            const final = Math.floor(scoreRef.current);
            setBestScore((prev) => {
              const next = Math.max(prev, final);
              localStorage.setItem(BEST_KEY, String(next));
              return next;
            });
            break;
          }
        }

        scoreRef.current += 0.2;
        speedRef.current = Math.min(9.5, 4.2 + scoreRef.current * 0.004);
        setScore(Math.floor(scoreRef.current));
      }

      // Draw sky
      ctx.fillStyle = '#0e0c1c';
      ctx.fillRect(0, 0, width, height);

      // Ground
      ctx.fillStyle = '#2a223a';
      ctx.fillRect(0, GROUND_Y, width, height - GROUND_Y);
      ctx.fillStyle = '#d9b46d';
      ctx.fillRect(0, GROUND_Y, width, 2);

      // Player (golden starlight runner)
      ctx.fillStyle = '#f5d694';
      ctx.fillRect(PLAYER_X, playerYRef.current, PLAYER_SIZE, PLAYER_SIZE);
      ctx.fillStyle = '#181426';
      ctx.fillRect(PLAYER_X + 18, playerYRef.current + 7, 5, 5);

      // Obstacles
      ctx.fillStyle = '#c45b6b';
      for (const o of obstaclesRef.current) {
        ctx.fillRect(o.x, GROUND_Y - o.h, o.w, o.h);
      }

      if (!pausedRef.current && !gameOverRef.current) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    loop();
    return () => window.cancelAnimationFrame(rafId);
  }, [audio, gameOver, isPaused]);

  return (
    <div className="game-inner">
      <div className="game-stats-row">
        <span>Score: <strong>{score}</strong></span>
        <span>Best: <strong>{bestScore}</strong></span>
        <button type="button" className="game-chip-btn" onClick={restart}>Restart</button>
      </div>

      <canvas
        ref={canvasRef}
        width={640}
        height={220}
        className="runner-canvas"
        onClick={gameOver ? restart : jump}
      />

      <div className="game-subcontrols">
        <button
          type="button"
          className="chamber-action-btn chamber-action-btn--gold"
          onClick={gameOver ? restart : jump}
        >
          {gameOver ? 'Play Again' : 'Tap / Space to Jump'}
        </button>
      </div>
    </div>
  );
}
