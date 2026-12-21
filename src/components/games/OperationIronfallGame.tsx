import { useCallback, useEffect, useRef, useState } from 'react';
import type { GameAudioEngine } from '../../audio/GameAudioEngine';

type EnemyType = 'ground' | 'air' | 'boss';
type PowerUpType = 'spread' | 'laser' | 'missile';

interface IronfallEnemy {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  health: number;
  type: EnemyType;
}

interface IronfallBullet {
  x: number;
  y: number;
  width: number;
  height: number;
  damage: number;
}

interface IronfallPowerUp {
  id: number;
  x: number;
  y: number;
  type: PowerUpType;
}

interface IronfallState {
  frame: number;
  score: number;
  playerX: number;
  playerY: number;
  weaponLevel: number;
  weaponTimer: number;
  nextShotFrame: number;
  bullets: IronfallBullet[];
  enemies: IronfallEnemy[];
  powerUps: IronfallPowerUp[];
}

interface OperationIronfallGameProps {
  audio: GameAudioEngine;
  isPaused: boolean;
}

const WIDTH = 800;
const HEIGHT = 420;
const PLAYER_WIDTH = 28;
const PLAYER_HEIGHT = 36;
const BEST_KEY = 'ratno_arcade_ironfall_best';

function readBestScore() {
  const saved = localStorage.getItem(BEST_KEY);
  return saved ? parseInt(saved, 10) || 0 : 0;
}

function overlaps(
  first: { x: number; y: number; width: number; height: number },
  second: { x: number; y: number; width: number; height: number }
) {
  return (
    first.x < second.x + second.width &&
    first.x + first.width > second.x &&
    first.y < second.y + second.height &&
    first.y + first.height > second.y
  );
}

function drawIronfall(
  ctx: CanvasRenderingContext2D,
  state: IronfallState,
  bestScore: number
) {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, '#11152d');
  sky.addColorStop(0.7, '#30233c');
  sky.addColorStop(1, '#161b25');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  for (let index = 0; index < 14; index += 1) {
    const buildingX = index * 64;
    const buildingHeight = 65 + ((index * 47) % 95);
    ctx.fillStyle = index % 2 === 0 ? '#1b2036' : '#20223a';
    ctx.fillRect(buildingX, HEIGHT - 52 - buildingHeight, 48, buildingHeight);
    ctx.fillStyle = 'rgba(242, 197, 116, 0.38)';
    for (let windowY = HEIGHT - 68 - buildingHeight; windowY < HEIGHT - 68; windowY += 18) {
      ctx.fillRect(buildingX + 10, windowY, 5, 6);
      ctx.fillRect(buildingX + 28, windowY, 5, 6);
    }
  }

  ctx.fillStyle = '#17171d';
  ctx.fillRect(0, HEIGHT - 50, WIDTH, 50);
  ctx.fillStyle = '#c99b53';
  ctx.fillRect(0, HEIGHT - 50, WIDTH, 3);

  ctx.fillStyle = '#65d2c2';
  ctx.fillRect(state.playerX + 4, state.playerY, 20, 12);
  ctx.fillStyle = '#d9b46d';
  ctx.fillRect(state.playerX, state.playerY + 11, PLAYER_WIDTH, 19);
  ctx.fillStyle = '#c75d6b';
  ctx.fillRect(state.playerX + 3, state.playerY + 30, 8, 6);
  ctx.fillRect(state.playerX + 18, state.playerY + 30, 8, 6);

  for (const bullet of state.bullets) {
    ctx.fillStyle = bullet.damage > 1 ? '#82e8ff' : '#ffe08a';
    ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
  }

  for (const enemy of state.enemies) {
    ctx.fillStyle = enemy.type === 'boss' ? '#a64872' : enemy.type === 'air' ? '#586aa5' : '#b9554b';
    ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
    ctx.fillStyle = '#f2d2a0';
    ctx.fillRect(enemy.x + 5, enemy.y + 6, 5, 4);
    ctx.fillRect(enemy.x + enemy.width - 10, enemy.y + 6, 5, 4);
  }

  for (const powerUp of state.powerUps) {
    ctx.fillStyle =
      powerUp.type === 'spread' ? '#f5d694' : powerUp.type === 'laser' ? '#84e6ff' : '#d69cff';
    ctx.fillRect(powerUp.x, powerUp.y, 18, 18);
    ctx.fillStyle = '#191626';
    ctx.fillRect(powerUp.x + 6, powerUp.y + 4, 6, 10);
  }

  ctx.fillStyle = '#f6f1e7';
  ctx.font = 'bold 16px monospace';
  ctx.fillText(`SCORE ${state.score}`, 18, 28);
  ctx.fillText(`BEST ${bestScore}`, WIDTH - 170, 28);
  ctx.font = '12px monospace';
  ctx.fillStyle = '#f5dfb2';
  ctx.fillText(`WEAPON ${state.weaponLevel}`, 18, 48);
}

export function OperationIronfallGame({ audio, isPaused }: OperationIronfallGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(isPaused);
  const gameOverRef = useRef(false);
  const fireRef = useRef(false);
  const nextIdRef = useRef(0);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() => readBestScore());
  const [weaponLevel, setWeaponLevel] = useState(1);
  const [gameOver, setGameOver] = useState(false);
  const [isFiring, setIsFiring] = useState(false);
  const bestScoreRef = useRef(bestScore);
  const stateRef = useRef<IronfallState>({
    frame: 0,
    score: 0,
    playerX: 96,
    playerY: HEIGHT - 50 - PLAYER_HEIGHT,
    weaponLevel: 1,
    weaponTimer: 0,
    nextShotFrame: 0,
    bullets: [],
    enemies: [],
    powerUps: [],
  });

  useEffect(() => {
    pausedRef.current = isPaused;
    if (isPaused) {
      fireRef.current = false;
      setIsFiring(false);
    }
  }, [isPaused]);

  const movePlayer = useCallback((dx: number, dy: number) => {
    if (pausedRef.current || gameOverRef.current) return;
    const state = stateRef.current;
    state.playerX = Math.max(12, Math.min(WIDTH - PLAYER_WIDTH - 12, state.playerX + dx));
    state.playerY = Math.max(80, Math.min(HEIGHT - 50 - PLAYER_HEIGHT, state.playerY + dy));
  }, []);

  const restart = useCallback(() => {
    stateRef.current = {
      frame: 0,
      score: 0,
      playerX: 96,
      playerY: HEIGHT - 50 - PLAYER_HEIGHT,
      weaponLevel: 1,
      weaponTimer: 0,
      nextShotFrame: 0,
      bullets: [],
      enemies: [],
      powerUps: [],
    };
    gameOverRef.current = false;
    fireRef.current = false;
    setIsFiring(false);
    setScore(0);
    setWeaponLevel(1);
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
      if (key === 'arrowleft' || key === 'a') movePlayer(-8, 0);
      if (key === 'arrowright' || key === 'd') movePlayer(8, 0);
      if (key === 'arrowup' || key === 'w') movePlayer(0, -8);
      if (key === 'arrowdown' || key === 's') movePlayer(0, 8);
      if (key === ' ' || key === 'shift') {
        fireRef.current = true;
        setIsFiring(true);
      }
    };
    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.key === ' ' || event.key === 'Shift') {
        fireRef.current = false;
        setIsFiring(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [movePlayer]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let frameId = 0;
    const renderFrame = () => {
      const state = stateRef.current;
      if (!pausedRef.current && !gameOverRef.current) {
        state.frame += 1;
        if (state.frame % 38 === 0) {
          const typeRoll = Math.random();
          const type: EnemyType = typeRoll > 0.93 ? 'boss' : typeRoll > 0.56 ? 'air' : 'ground';
          const height = type === 'boss' ? 42 : 30;
          state.enemies.push({
            id: nextIdRef.current++,
            x: WIDTH + 20,
            y:
              type === 'ground'
                ? HEIGHT - 50 - height
                : 100 + Math.random() * (HEIGHT - 190 - height),
            width: type === 'boss' ? 46 : 30,
            height,
            health: type === 'boss' ? 3 : 1,
            type,
          });
        }

        if (state.frame % 220 === 0) {
          const powerUpTypes: PowerUpType[] = ['spread', 'laser', 'missile'];
          const type = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
          state.powerUps.push({
            id: nextIdRef.current++,
            x: WIDTH + 12,
            y: 120 + Math.random() * (HEIGHT - 210),
            type,
          });
        }

        if (
          state.frame >= state.nextShotFrame &&
          (state.frame % 20 === 0 || fireRef.current)
        ) {
          const bulletY = state.playerY + PLAYER_HEIGHT / 2 - 3;
          const damage = state.weaponLevel > 1 ? 2 : 1;
          state.nextShotFrame = state.frame + (fireRef.current ? 9 : 20);
          state.bullets.push({
            x: state.playerX + PLAYER_WIDTH,
            y: bulletY,
            width: 14 + state.weaponLevel * 2,
            height: 5,
            damage,
          });
          if (state.weaponLevel > 1 && state.frame % 2 === 0) {
            state.bullets.push({
              x: state.playerX + PLAYER_WIDTH,
              y: bulletY - 8,
              width: 12,
              height: 4,
              damage,
            });
          }
        }

        state.bullets = state.bullets.map((bullet) => ({ ...bullet, x: bullet.x + 8 }));
        state.powerUps = state.powerUps.map((powerUp) => ({ ...powerUp, x: powerUp.x - 2 }));
        state.enemies = state.enemies.map((enemy) => ({
          ...enemy,
          x: enemy.x - (enemy.type === 'boss' ? 1.25 : 2.4),
        }));

        const remainingBullets: IronfallBullet[] = [];
        for (const bullet of state.bullets) {
          const hitIndex = state.enemies.findIndex((enemy) => overlaps(bullet, enemy));
          if (hitIndex < 0) {
            if (bullet.x < WIDTH + 12) remainingBullets.push(bullet);
            continue;
          }
          const enemy = state.enemies[hitIndex];
          enemy.health -= bullet.damage;
          if (enemy.health <= 0) {
            state.score += enemy.type === 'boss' ? 100 : 25;
            state.enemies.splice(hitIndex, 1);
            audio.playSfx('catch');
          }
        }
        state.bullets = remainingBullets;
        state.enemies = state.enemies.filter((enemy) => enemy.x + enemy.width > 0);

        const playerBounds = {
          x: state.playerX,
          y: state.playerY,
          width: PLAYER_WIDTH,
          height: PLAYER_HEIGHT,
        };
        const collectedPowerUps: IronfallPowerUp[] = [];
        state.powerUps = state.powerUps.filter((powerUp) => {
          const itemBounds = { x: powerUp.x, y: powerUp.y, width: 18, height: 18 };
          if (overlaps(playerBounds, itemBounds)) {
            collectedPowerUps.push(powerUp);
            return false;
          }
          return powerUp.x + 18 > 0;
        });
        if (collectedPowerUps.length > 0) {
          state.weaponLevel = Math.min(3, state.weaponLevel + collectedPowerUps.length);
          state.weaponTimer = 720;
          state.score += collectedPowerUps.length * 50;
          setWeaponLevel(state.weaponLevel);
          audio.playSfx('catch');
        }

        if (state.weaponTimer > 0) {
          state.weaponTimer -= 1;
          if (state.weaponTimer === 0) {
            state.weaponLevel = 1;
            setWeaponLevel(1);
          }
        }

        const collision = state.enemies.some((enemy) => overlaps(playerBounds, enemy));
        if (collision) {
          gameOverRef.current = true;
          fireRef.current = false;
          setIsFiring(false);
          setScore(state.score);
          setGameOver(true);
          audio.playSfx('miss');
          if (state.score > bestScoreRef.current) {
            bestScoreRef.current = state.score;
            setBestScore(state.score);
            localStorage.setItem(BEST_KEY, String(state.score));
          }
        } else if (state.frame % 6 === 0) {
          setScore(state.score);
        }
      }

      drawIronfall(ctx, state, bestScoreRef.current);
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
        <span>Weapon: <strong>{weaponLevel}</strong></span>
      </div>

      <canvas
        ref={canvasRef}
        className="operation-ironfall-canvas"
        width={WIDTH}
        height={HEIGHT}
        aria-label="Operation Ironfall run-and-gun playfield"
      />

      <div className="arcade-touch-controls" aria-label="Operation Ironfall controls">
        <button type="button" className="game-chip-btn" onClick={() => movePlayer(-28, 0)} aria-label="Move left">
          Left
        </button>
        <button type="button" className="game-chip-btn" onClick={() => movePlayer(0, -26)} aria-label="Move up">
          Up
        </button>
        <button type="button" className="game-chip-btn" onClick={() => movePlayer(0, 26)} aria-label="Move down">
          Down
        </button>
        <button type="button" className="game-chip-btn" onClick={() => movePlayer(28, 0)} aria-label="Move right">
          Right
        </button>
        <button
          type="button"
          className={`game-chip-btn ${isFiring ? 'game-chip-btn--on' : ''}`}
          onPointerDown={(event) => {
            event.preventDefault();
            if (!pausedRef.current && !gameOverRef.current) {
              fireRef.current = true;
              setIsFiring(true);
            }
          }}
          onPointerUp={() => {
            fireRef.current = false;
            setIsFiring(false);
          }}
          onPointerCancel={() => {
            fireRef.current = false;
            setIsFiring(false);
          }}
          onPointerLeave={() => {
            fireRef.current = false;
            setIsFiring(false);
          }}
          aria-label="Fire weapon"
          aria-pressed={isFiring}
        >
          Fire
        </button>
      </div>

      <p className="game-control-hint">Move: arrows / WASD · Fire: hold Space or Shift</p>

      {gameOver && (
        <div className="game-result-banner" role="status">
          Mission failed — score <strong>{score}</strong>
          <button type="button" className="game-chip-btn" onClick={restart}>
            Retry Mission
          </button>
        </div>
      )}
    </div>
  );
}
