import { useCallback, useEffect, useRef, useState } from 'react';
import type { GameAudioEngine } from '../../audio/GameAudioEngine';

interface Platform {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface BladeEnemy {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface ShadowState {
  frame: number;
  score: number;
  playerX: number;
  playerY: number;
  velocityY: number;
  onGround: boolean;
  shadowEnergy: number;
  platforms: Platform[];
  enemies: BladeEnemy[];
}

interface ShadowBladeGameProps {
  audio: GameAudioEngine;
  isPaused: boolean;
}

const WIDTH = 800;
const HEIGHT = 420;
const GROUND_LINE = 360;
const PLAYER_WIDTH = 24;
const PLAYER_HEIGHT = 34;
const BEST_KEY = 'ratno_arcade_shadow_best';

function initialPlatforms(): Platform[] {
  return [
    { x: 0, y: GROUND_LINE, width: 220, height: 18 },
    { x: 270, y: 310, width: 160, height: 18 },
    { x: 490, y: 260, width: 150, height: 18 },
    { x: 700, y: 220, width: 180, height: 18 },
  ];
}

function initialEnemies(): BladeEnemy[] {
  return [
    { x: 322, y: 278, width: 24, height: 30 },
    { x: 548, y: 228, width: 24, height: 30 },
  ];
}

function readBestScore() {
  const saved = localStorage.getItem(BEST_KEY);
  return saved ? parseInt(saved, 10) || 0 : 0;
}

function overlaps(first: BladeEnemy, second: BladeEnemy) {
  return (
    first.x < second.x + second.width &&
    first.x + first.width > second.x &&
    first.y < second.y + second.height &&
    first.y + first.height > second.y
  );
}

function drawShadowBlade(
  ctx: CanvasRenderingContext2D,
  state: ShadowState,
  bestScore: number,
  shadowActive: boolean
) {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, '#11152c');
  sky.addColorStop(0.62, '#302747');
  sky.addColorStop(1, '#171421');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.fillStyle = 'rgba(242, 220, 184, 0.82)';
  ctx.beginPath();
  ctx.arc(670, 82, 28, 0, Math.PI * 2);
  ctx.fill();

  for (let index = 0; index < 8; index += 1) {
    const towerX = index * 118 - ((state.score * 0.18) % 118);
    ctx.fillStyle = index % 2 === 0 ? '#202239' : '#242238';
    ctx.fillRect(towerX, 215 + (index % 3) * 18, 82, 205);
    ctx.fillStyle = 'rgba(218, 180, 109, 0.32)';
    ctx.fillRect(towerX + 16, 246 + (index % 3) * 18, 7, 18);
    ctx.fillRect(towerX + 52, 246 + (index % 3) * 18, 7, 18);
  }

  for (const platform of state.platforms) {
    ctx.fillStyle = '#352f42';
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
    ctx.fillStyle = '#c9a05e';
    ctx.fillRect(platform.x, platform.y, platform.width, 3);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.fillRect(platform.x + 8, platform.y + 8, Math.max(0, platform.width - 16), 2);
  }

  for (const enemy of state.enemies) {
    ctx.fillStyle = '#8f4b69';
    ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
    ctx.fillStyle = '#f2d2a0';
    ctx.fillRect(enemy.x + 5, enemy.y + 8, 4, 4);
    ctx.fillRect(enemy.x + 15, enemy.y + 8, 4, 4);
  }

  ctx.fillStyle = shadowActive ? '#8b85a8' : '#f5dfb2';
  ctx.fillRect(state.playerX + 4, state.playerY, 16, 13);
  ctx.fillStyle = shadowActive ? '#36334d' : '#6e6385';
  ctx.fillRect(state.playerX, state.playerY + 13, PLAYER_WIDTH, 16);
  ctx.fillStyle = '#171421';
  ctx.fillRect(state.playerX + 2, state.playerY + 29, 8, 5);
  ctx.fillRect(state.playerX + 15, state.playerY + 29, 8, 5);

  if (shadowActive) {
    ctx.strokeStyle = 'rgba(173, 165, 219, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(state.playerX + PLAYER_WIDTH / 2, state.playerY + PLAYER_HEIGHT / 2, 28, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#f6f1e7';
  ctx.font = 'bold 16px monospace';
  ctx.fillText(`DISTANCE ${state.score}`, 18, 28);
  ctx.fillText(`BEST ${bestScore}`, WIDTH - 165, 28);
}

export function ShadowBladeGame({ audio, isPaused }: ShadowBladeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(isPaused);
  const gameOverRef = useRef(false);
  const shadowHeldRef = useRef(false);
  const shadowActiveRef = useRef(false);
  const inputRef = useRef({ left: false, right: false });
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() => readBestScore());
  const [shadowEnergy, setShadowEnergy] = useState(100);
  const [shadowActive, setShadowActive] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const bestScoreRef = useRef(bestScore);
  const stateRef = useRef<ShadowState>({
    frame: 0,
    score: 0,
    playerX: 48,
    playerY: GROUND_LINE - PLAYER_HEIGHT,
    velocityY: 0,
    onGround: true,
    shadowEnergy: 100,
    platforms: initialPlatforms(),
    enemies: initialEnemies(),
  });

  useEffect(() => {
    pausedRef.current = isPaused;
    if (isPaused) {
      inputRef.current = { left: false, right: false };
      shadowHeldRef.current = false;
      shadowActiveRef.current = false;
      setShadowActive(false);
    }
  }, [isPaused]);

  const jump = useCallback(() => {
    if (pausedRef.current || gameOverRef.current) return;
    const state = stateRef.current;
    if (!state.onGround) return;
    state.velocityY = -12;
    state.onGround = false;
    audio.playSfx('click');
  }, [audio]);

  const restart = useCallback(() => {
    stateRef.current = {
      frame: 0,
      score: 0,
      playerX: 48,
      playerY: GROUND_LINE - PLAYER_HEIGHT,
      velocityY: 0,
      onGround: true,
      shadowEnergy: 100,
      platforms: initialPlatforms(),
      enemies: initialEnemies(),
    };
    gameOverRef.current = false;
    shadowHeldRef.current = false;
    shadowActiveRef.current = false;
    inputRef.current = { left: false, right: false };
    setScore(0);
    setShadowEnergy(100);
    setShadowActive(false);
    setGameOver(false);
    audio.playSfx('start');
  }, [audio]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (pausedRef.current || gameOverRef.current) return;
      const key = event.key.toLowerCase();
      if (['arrowleft', 'arrowright', 'arrowup', ' '].includes(key)) {
        event.preventDefault();
      }
      if (key === 'arrowleft' || key === 'a') inputRef.current.left = true;
      if (key === 'arrowright' || key === 'd') inputRef.current.right = true;
      if (key === 'arrowup' || key === 'w') jump();
      if (key === ' ' || key === 'shift') shadowHeldRef.current = true;
    };
    const handleKeyUp = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (key === 'arrowleft' || key === 'a') inputRef.current.left = false;
      if (key === 'arrowright' || key === 'd') inputRef.current.right = false;
      if (key === ' ' || key === 'shift') shadowHeldRef.current = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [jump]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let frameId = 0;
    const finishRun = () => {
      if (gameOverRef.current) return;
      gameOverRef.current = true;
      setScore(stateRef.current.score);
      setGameOver(true);
      audio.playSfx('miss');
      if (stateRef.current.score > bestScoreRef.current) {
        bestScoreRef.current = stateRef.current.score;
        setBestScore(stateRef.current.score);
        localStorage.setItem(BEST_KEY, String(stateRef.current.score));
      }
    };

    const renderFrame = () => {
      const state = stateRef.current;
      if (!pausedRef.current && !gameOverRef.current) {
        state.frame += 1;
        const oldBottom = state.playerY + PLAYER_HEIGHT;
        state.playerX += inputRef.current.left ? -4.4 : inputRef.current.right ? 4.4 : 0;
        state.playerX = Math.max(0, Math.min(WIDTH * 0.72, state.playerX));

        const usingShadow = shadowHeldRef.current && state.shadowEnergy > 0;
        shadowActiveRef.current = usingShadow;
        state.shadowEnergy = Math.min(
          100,
          state.shadowEnergy + (usingShadow ? -1.15 : 0.38)
        );
        if (state.frame % 6 === 0) {
          setShadowEnergy(Math.round(state.shadowEnergy));
          setShadowActive(usingShadow);
        }

        state.velocityY = Math.min(13, state.velocityY + 0.58);
        state.playerY += state.velocityY;
        state.onGround = false;

        for (const platform of state.platforms) {
          const crossesPlatform =
            state.velocityY >= 0 &&
            oldBottom <= platform.y &&
            state.playerY + PLAYER_HEIGHT >= platform.y &&
            state.playerX + PLAYER_WIDTH > platform.x &&
            state.playerX < platform.x + platform.width;
          if (crossesPlatform) {
            state.playerY = platform.y - PLAYER_HEIGHT;
            state.velocityY = 0;
            state.onGround = true;
            break;
          }
        }

        if (state.playerX > WIDTH * 0.53) {
          const scroll = state.playerX - WIDTH * 0.53;
          state.playerX = WIDTH * 0.53;
          state.score += Math.floor(scroll);
          state.platforms = state.platforms.map((platform) => ({
            ...platform,
            x: platform.x - scroll,
          }));
          state.enemies = state.enemies.map((enemy) => ({ ...enemy, x: enemy.x - scroll }));
        }

        const lastPlatform = state.platforms[state.platforms.length - 1];
        if (lastPlatform && lastPlatform.x + lastPlatform.width < WIDTH + 120) {
          const width = 130 + Math.random() * 55;
          const nextPlatform: Platform = {
            x: lastPlatform.x + lastPlatform.width + 48 + Math.random() * 34,
            y: Math.max(205, Math.min(340, lastPlatform.y + (Math.random() * 90 - 45))),
            width,
            height: 18,
          };
          state.platforms.push(nextPlatform);
          if (Math.random() > 0.44) {
            state.enemies.push({
              x: nextPlatform.x + 38 + Math.random() * Math.max(10, width - 65),
              y: nextPlatform.y - 30,
              width: 24,
              height: 30,
            });
          }
        }

        state.platforms = state.platforms.filter((platform) => platform.x + platform.width > -40);
        state.enemies = state.enemies.filter((enemy) => enemy.x + enemy.width > -30);

        const playerBounds = {
          x: state.playerX,
          y: state.playerY,
          width: PLAYER_WIDTH,
          height: PLAYER_HEIGHT,
        };
        const enemyIndex = state.enemies.findIndex((enemy) => overlaps(playerBounds, enemy));
        if (enemyIndex >= 0) {
          if (usingShadow) {
            state.enemies.splice(enemyIndex, 1);
            state.score += 50;
            audio.playSfx('catch');
          } else {
            finishRun();
          }
        }

        if (state.playerY > HEIGHT + 20) finishRun();
        if (state.frame % 6 === 0) setScore(state.score);
      }

      drawShadowBlade(ctx, state, bestScoreRef.current, shadowActiveRef.current);
      if (!gameOverRef.current) frameId = window.requestAnimationFrame(renderFrame);
    };

    renderFrame();
    return () => window.cancelAnimationFrame(frameId);
  }, [audio, gameOver, isPaused]);

  return (
    <div className="game-inner">
      <div className="game-stats-row">
        <span>Distance: <strong>{score}</strong></span>
        <span>Best: <strong>{bestScore}</strong></span>
        <span>Shadow: <strong>{shadowEnergy}%</strong></span>
      </div>

      <canvas
        ref={canvasRef}
        className="shadow-blade-canvas"
        width={WIDTH}
        height={HEIGHT}
        aria-label="Shadow Blade platform playfield"
      />

      <div className="arcade-touch-controls shadow-blade-controls" aria-label="Shadow Blade controls">
        <button
          type="button"
          className="game-chip-btn"
          onPointerDown={(event) => {
            event.preventDefault();
            inputRef.current.left = true;
          }}
          onPointerUp={() => {
            inputRef.current.left = false;
          }}
          onPointerCancel={() => {
            inputRef.current.left = false;
          }}
          onPointerLeave={() => {
            inputRef.current.left = false;
          }}
          aria-label="Move left"
        >
          Left
        </button>
        <button type="button" className="game-chip-btn" onClick={jump} aria-label="Jump">
          Jump
        </button>
        <button
          type="button"
          className="game-chip-btn"
          onPointerDown={(event) => {
            event.preventDefault();
            inputRef.current.right = true;
          }}
          onPointerUp={() => {
            inputRef.current.right = false;
          }}
          onPointerCancel={() => {
            inputRef.current.right = false;
          }}
          onPointerLeave={() => {
            inputRef.current.right = false;
          }}
          aria-label="Move right"
        >
          Right
        </button>
        <button
          type="button"
          className={`game-chip-btn ${shadowActive ? 'game-chip-btn--on' : ''}`}
          onPointerDown={(event) => {
            event.preventDefault();
            if (!pausedRef.current && !gameOverRef.current) shadowHeldRef.current = true;
          }}
          onPointerUp={() => {
            shadowHeldRef.current = false;
          }}
          onPointerCancel={() => {
            shadowHeldRef.current = false;
          }}
          onPointerLeave={() => {
            shadowHeldRef.current = false;
          }}
          aria-label="Use shadow ability"
          aria-pressed={shadowActive}
        >
          Shadow
        </button>
      </div>

      <p className="game-control-hint">Move: arrows / A-D · Jump: W / Up · Shadow: hold Space</p>

      {gameOver && (
        <div className="game-result-banner" role="status">
          Shadow lost — distance <strong>{score}</strong>
          <button type="button" className="game-chip-btn" onClick={restart}>
            Restart Shadow
          </button>
        </div>
      )}
    </div>
  );
}
