import { useCallback, useEffect, useRef, useState } from 'react';
import type { GameAudioEngine } from '../../audio/GameAudioEngine';

interface PixelObstacle {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
}

interface PixelNitroState {
  frames: number;
  score: number;
  speed: number;
  laneOffset: number;
  playerX: number;
  playerY: number;
  obstacles: PixelObstacle[];
}

interface PixelNitroGameProps {
  audio: GameAudioEngine;
  isPaused: boolean;
}

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 420;
const PLAYER_WIDTH = 38;
const PLAYER_HEIGHT = 28;
const BEST_KEY = 'ratno_arcade_nitro_best';

function readBestScore() {
  const saved = localStorage.getItem(BEST_KEY);
  return saved ? parseInt(saved, 10) || 0 : 0;
}

function drawCar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  color: string,
  isPlayer = false
) {
  ctx.fillStyle = '#090b12';
  ctx.fillRect(x + 4, y - 2, 8, 5);
  ctx.fillRect(x + width - 12, y - 2, 8, 5);
  ctx.fillRect(x + 4, y + height - 3, 8, 5);
  ctx.fillRect(x + width - 12, y + height - 3, 8, 5);
  ctx.fillStyle = color;
  ctx.fillRect(x, y + 3, width, height - 6);
  ctx.fillRect(x + 6, y, width - 12, height);
  ctx.fillStyle = isPlayer ? '#bde8ff' : '#f6d7a3';
  ctx.fillRect(x + 11, y + 6, width - 22, 7);
  ctx.fillStyle = isPlayer ? '#ffe59a' : '#ef7777';
  ctx.fillRect(x + 3, isPlayer ? y + height - 6 : y + 2, 5, 3);
  ctx.fillRect(x + width - 8, isPlayer ? y + height - 6 : y + 2, 5, 3);
}

function drawTrack(
  ctx: CanvasRenderingContext2D,
  state: PixelNitroState,
  nitroActive: boolean,
  bestScore: number
) {
  ctx.fillStyle = '#08121b';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#182431';
  ctx.fillRect(68, 0, CANVAS_WIDTH - 136, CANVAS_HEIGHT);

  ctx.fillStyle = '#d4a557';
  ctx.fillRect(68, 0, 5, CANVAS_HEIGHT);
  ctx.fillRect(CANVAS_WIDTH - 73, 0, 5, CANVAS_HEIGHT);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
  for (let y = -70 + state.laneOffset; y < CANVAS_HEIGHT; y += 86) {
    ctx.fillRect(CANVAS_WIDTH / 2 - 3, y, 6, 42);
  }

  if (nitroActive) {
    ctx.fillStyle = 'rgba(81, 194, 255, 0.72)';
    ctx.fillRect(state.playerX - 18, state.playerY + 9, 17, 5);
    ctx.fillStyle = 'rgba(255, 200, 101, 0.88)';
    ctx.fillRect(state.playerX - 24, state.playerY + 11, 9, 2);
  }

  drawCar(ctx, state.playerX, state.playerY, PLAYER_WIDTH, PLAYER_HEIGHT, '#cf4d6c', true);
  for (const obstacle of state.obstacles) {
    drawCar(ctx, obstacle.x, obstacle.y, obstacle.width, obstacle.height, obstacle.color);
  }

  ctx.fillStyle = '#f6f1e7';
  ctx.font = 'bold 16px monospace';
  ctx.fillText(`SCORE ${state.score}`, 88, 30);
  ctx.fillText(`BEST ${bestScore}`, CANVAS_WIDTH - 190, 30);
  ctx.fillStyle = '#f5dfb2';
  ctx.font = '12px monospace';
  ctx.fillText(`SPEED ${state.speed.toFixed(1)}${nitroActive ? '  NITRO' : ''}`, 88, 50);
}

export function PixelNitroGame({ audio, isPaused }: PixelNitroGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(isPaused);
  const gameOverRef = useRef(false);
  const nitroRef = useRef(false);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() => readBestScore());
  const [gameOver, setGameOver] = useState(false);
  const [nitroActive, setNitroActive] = useState(false);
  const bestScoreRef = useRef(bestScore);
  const stateRef = useRef<PixelNitroState>({
    frames: 0,
    score: 0,
    speed: 2.8,
    laneOffset: 0,
    playerX: 120,
    playerY: 190,
    obstacles: [],
  });

  useEffect(() => {
    pausedRef.current = isPaused;
    if (isPaused) setNitroActive(false);
  }, [isPaused]);

  useEffect(() => {
    nitroRef.current = nitroActive;
  }, [nitroActive]);

  const movePlayer = useCallback(
    (dx: number, dy: number) => {
      if (pausedRef.current || gameOverRef.current) return;
      const state = stateRef.current;
      state.playerX = Math.max(82, Math.min(CANVAS_WIDTH - 82 - PLAYER_WIDTH, state.playerX + dx));
      state.playerY = Math.max(52, Math.min(CANVAS_HEIGHT - 52 - PLAYER_HEIGHT, state.playerY + dy));
    },
    []
  );

  const activateNitro = useCallback(() => {
    if (pausedRef.current || gameOverRef.current) return;
    if (!nitroRef.current) audio.playSfx('catch');
    setNitroActive(true);
  }, [audio]);

  const restart = useCallback(() => {
    stateRef.current = {
      frames: 0,
      score: 0,
      speed: 2.8,
      laneOffset: 0,
      playerX: 120,
      playerY: 190,
      obstacles: [],
    };
    gameOverRef.current = false;
    nitroRef.current = false;
    setNitroActive(false);
    setScore(0);
    setGameOver(false);
    audio.playSfx('start');
  }, [audio]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (pausedRef.current || gameOverRef.current) return;
      const key = event.key.toLowerCase();
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(key)) {
        event.preventDefault();
      }
      if (key === 'arrowleft' || key === 'a') movePlayer(-24, 0);
      if (key === 'arrowright' || key === 'd') movePlayer(24, 0);
      if (key === 'arrowup' || key === 'w') movePlayer(0, -22);
      if (key === 'arrowdown' || key === 's') movePlayer(0, 22);
      if (key === ' ' || key === 'shift') activateNitro();
    };
    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.key === ' ' || event.key === 'Shift') setNitroActive(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [activateNitro, movePlayer]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let frameId = 0;
    const renderFrame = () => {
      const state = stateRef.current;
      if (!pausedRef.current && !gameOverRef.current) {
        state.frames += 1;
        state.speed = Math.min(7, 2.8 + Math.floor(state.frames / 300) * 0.35);
        const multiplier = nitroRef.current ? 1.8 : 1;
        state.laneOffset = (state.laneOffset + state.speed * multiplier) % 86;

        if (state.frames % 58 === 0) {
          state.obstacles.push({
            x: CANVAS_WIDTH + 12,
            y: 58 + Math.random() * (CANVAS_HEIGHT - 144),
            width: 38,
            height: 28,
            color: ['#5b87bd', '#7b6baa', '#b98948'][Math.floor(Math.random() * 3)],
          });
        }

        state.obstacles = state.obstacles
          .map((obstacle) => ({
            ...obstacle,
            x: obstacle.x - state.speed * multiplier,
          }))
          .filter((obstacle) => obstacle.x + obstacle.width > 68);

        const collision = state.obstacles.some(
          (obstacle) =>
            state.playerX + PLAYER_WIDTH - 4 > obstacle.x + 4 &&
            state.playerX + 4 < obstacle.x + obstacle.width - 4 &&
            state.playerY + PLAYER_HEIGHT - 3 > obstacle.y + 3 &&
            state.playerY + 3 < obstacle.y + obstacle.height - 3
        );

        if (collision) {
          gameOverRef.current = true;
          setScore(state.score);
          setGameOver(true);
          audio.playSfx('miss');
          if (state.score > bestScoreRef.current) {
            bestScoreRef.current = state.score;
            setBestScore(state.score);
            localStorage.setItem(BEST_KEY, String(state.score));
          }
        } else {
          state.score += nitroRef.current ? 2 : 1;
          if (state.frames % 6 === 0) setScore(state.score);
        }
      }

      drawTrack(ctx, state, nitroRef.current, bestScoreRef.current);
      if (!gameOverRef.current) frameId = window.requestAnimationFrame(renderFrame);
    };

    renderFrame();
    return () => window.cancelAnimationFrame(frameId);
  }, [audio, gameOver, isPaused]);

  return (
    <div className="game-inner">
      <div className="game-stats-row">
        <span>Score: <strong>{score}</strong></span>
        <span>Best: <strong>{bestScore}</strong></span>
        <span>Speed: <strong>{stateRef.current.speed.toFixed(1)}</strong></span>
      </div>

      <canvas
        ref={canvasRef}
        className="pixel-nitro-canvas"
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        aria-label="Pixel Nitro racing playfield"
      />

      <div className="arcade-touch-controls" aria-label="Racing controls">
        <button type="button" className="game-chip-btn" onClick={() => movePlayer(-30, 0)} aria-label="Steer left">
          Left
        </button>
        <button type="button" className="game-chip-btn" onClick={() => movePlayer(0, -28)} aria-label="Steer up">
          Up
        </button>
        <button type="button" className="game-chip-btn" onClick={() => movePlayer(0, 28)} aria-label="Steer down">
          Down
        </button>
        <button type="button" className="game-chip-btn" onClick={() => movePlayer(30, 0)} aria-label="Steer right">
          Right
        </button>
        <button
          type="button"
          className={`game-chip-btn ${nitroActive ? 'game-chip-btn--on' : ''}`}
          onPointerDown={(event) => {
            event.preventDefault();
            activateNitro();
          }}
          onPointerUp={() => setNitroActive(false)}
          onPointerCancel={() => setNitroActive(false)}
          onPointerLeave={() => setNitroActive(false)}
          aria-label="Activate nitro"
          aria-pressed={nitroActive}
        >
          Nitro
        </button>
      </div>

      <p className="game-control-hint">Move: arrows / WASD · Nitro: hold Space or Shift</p>

      {gameOver && (
        <div className="game-result-banner" role="status">
          Race over — score <strong>{score}</strong>
          <button type="button" className="game-chip-btn" onClick={restart}>
            Race Again
          </button>
        </div>
      )}
    </div>
  );
}
