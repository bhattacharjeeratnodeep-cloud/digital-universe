import { useCallback, useEffect, useState } from 'react';
import type { GameAudioEngine } from '../../audio/GameAudioEngine';

interface GameProps {
  audio: GameAudioEngine;
  isPaused: boolean;
}

const SIZE = 9;
const BEST_KEY = 'ratno_arcade_maze_best_time';

interface Cell {
  top: boolean;
  right: boolean;
  bottom: boolean;
  left: boolean;
  visited: boolean;
}

function generateMaze(size: number): Cell[][] {
  const grid: Cell[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => ({
      top: true,
      right: true,
      bottom: true,
      left: true,
      visited: false,
    }))
  );

  const stack: [number, number][] = [[0, 0]];
  grid[0][0].visited = true;

  while (stack.length > 0) {
    const [r, c] = stack[stack.length - 1];
    const neighbors: [number, number, keyof Cell, keyof Cell][] = [];

    if (r > 0 && !grid[r - 1][c].visited) neighbors.push([r - 1, c, 'top', 'bottom']);
    if (c < size - 1 && !grid[r][c + 1].visited) neighbors.push([r, c + 1, 'right', 'left']);
    if (r < size - 1 && !grid[r + 1][c].visited) neighbors.push([r + 1, c, 'bottom', 'top']);
    if (c > 0 && !grid[r][c - 1].visited) neighbors.push([r, c - 1, 'left', 'right']);

    if (neighbors.length === 0) {
      stack.pop();
    } else {
      const [nr, nc, wall, opp] = neighbors[Math.floor(Math.random() * neighbors.length)];
      grid[r][c][wall] = false;
      grid[nr][nc][opp] = false;
      grid[nr][nc].visited = true;
      stack.push([nr, nc]);
    }
  }

  return grid;
}

export function EscapeMazeGame({ audio, isPaused }: GameProps) {
  const [maze, setMaze] = useState<Cell[][]>(() => generateMaze(SIZE));
  const [pos, setPos] = useState<[number, number]>([0, 0]);
  const [seconds, setSeconds] = useState(0);
  const [won, setWon] = useState(false);
  const [bestTime, setBestTime] = useState<number | null>(() => {
    const saved = localStorage.getItem(BEST_KEY);
    return saved ? parseInt(saved, 10) || null : null;
  });

  const move = useCallback(
    (dir: 'up' | 'down' | 'left' | 'right') => {
      if (isPaused || won) return;
      const [r, c] = pos;
      const cell = maze[r][c];
      let nr = r;
      let nc = c;

      if (dir === 'up' && !cell.top) nr -= 1;
      else if (dir === 'down' && !cell.bottom) nr += 1;
      else if (dir === 'left' && !cell.left) nc -= 1;
      else if (dir === 'right' && !cell.right) nc += 1;
      else {
        audio.playSfx('miss');
        return;
      }

      setPos([nr, nc]);
      if (nr === SIZE - 1 && nc === SIZE - 1) {
        setWon(true);
        audio.playSfx('catch');
        if (bestTime === null || seconds < bestTime) {
          setBestTime(seconds);
          localStorage.setItem(BEST_KEY, String(seconds));
        }
      } else {
        audio.playSfx('click');
      }
    },
    [audio, bestTime, isPaused, maze, pos, seconds, won]
  );

  useEffect(() => {
    if (isPaused || won) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [isPaused, won]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') move('up');
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') move('down');
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') move('left');
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') move('right');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move]);

  const restart = () => {
    setPos([0, 0]);
    setSeconds(0);
    setWon(false);
    audio.playSfx('start');
  };

  const newMaze = () => {
    setMaze(generateMaze(SIZE));
    setPos([0, 0]);
    setSeconds(0);
    setWon(false);
    audio.playSfx('start');
  };

  return (
    <div className="game-inner">
      <div className="game-stats-row">
        <span>Time: <strong>{seconds}s</strong></span>
        <span>Best: <strong>{bestTime !== null ? `${bestTime}s` : '—'}</strong></span>
        <button type="button" className="game-chip-btn" onClick={restart}>Restart</button>
        <button type="button" className="game-chip-btn" onClick={newMaze}>New Maze</button>
      </div>

      <div
        className="maze-board"
        style={{ gridTemplateColumns: `repeat(${SIZE}, 1fr)` }}
        aria-label="Escape Maze grid"
      >
        {maze.flatMap((row, r) =>
          row.map((cell, c) => {
            const isPlayer = pos[0] === r && pos[1] === c;
            const isExit = r === SIZE - 1 && c === SIZE - 1;
            return (
              <div
                key={`${r}-${c}`}
                className="maze-cell"
                style={{
                  borderTopColor: cell.top ? 'rgba(245, 223, 178, 0.55)' : 'transparent',
                  borderRightColor: cell.right ? 'rgba(245, 223, 178, 0.55)' : 'transparent',
                  borderBottomColor: cell.bottom ? 'rgba(245, 223, 178, 0.55)' : 'transparent',
                  borderLeftColor: cell.left ? 'rgba(245, 223, 178, 0.55)' : 'transparent',
                }}
              >
                {isPlayer && <span className="maze-player" />}
                {isExit && !isPlayer && <span className="maze-exit" />}
              </div>
            );
          })
        )}
      </div>

      <div className="maze-dpad" aria-label="Touch maze controls">
        <button type="button" className="dpad-btn dpad-up" onClick={() => move('up')} aria-label="Move up">▲</button>
        <div className="dpad-mid">
          <button type="button" className="dpad-btn" onClick={() => move('left')} aria-label="Move left">◀</button>
          <button type="button" className="dpad-btn" onClick={() => move('down')} aria-label="Move down">▼</button>
          <button type="button" className="dpad-btn" onClick={() => move('right')} aria-label="Move right">▶</button>
        </div>
      </div>

      {won && (
        <div className="game-result-banner">
          You escaped the castle maze in <strong>{seconds}s</strong>!
        </div>
      )}
    </div>
  );
}
