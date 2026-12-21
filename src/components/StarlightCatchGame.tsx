import { useCallback, useEffect, useRef, useState } from 'react';
import { GameAudioEngine } from '../audio/GameAudioEngine';
import { useAudioManager } from './AudioManager';

interface StarOrb {
  id: number;
  xPct: number;
  yPct: number;
  speed: number;
}

interface StarlightCatchGameProps {
  onExit: () => void;
}

export function StarlightCatchGame({ onExit }: StarlightCatchGameProps) {
  const { enterGame, setGamePaused, exitGame } = useAudioManager();

  const engineRef = useRef<GameAudioEngine | null>(null);
  const orbIdRef = useRef(1);
  const exitedRef = useRef(false);
  const pausedRef = useRef(false);

  const [isPaused, setIsPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [orbs, setOrbs] = useState<StarOrb[]>([]);
  const [gameVolume, setGameVolume] = useState(0.7);
  const [gameMuted, setGameMuted] = useState(false);
  const [gameMusicOn, setGameMusicOn] = useState(true);
  const [lastSfxLabel, setLastSfxLabel] = useState('Ready');

  // Lock homepage BGM on mount and initialize isolated game audio engine.
  useEffect(() => {
    enterGame();
    const engine = new GameAudioEngine();
    engineRef.current = engine;
    engine.playSfx('start');
    engine.startMusicLoop();

    return () => {
      engine.destroy();
      engineRef.current = null;
      if (!exitedRef.current) {
        exitedRef.current = true;
        exitGame();
      }
    };
  }, [enterGame, exitGame]);

  // Spawn and animate falling starlight orbs when active (not paused).
  useEffect(() => {
    pausedRef.current = isPaused;
    if (isPaused) return;

    const spawnInitial = (): StarOrb => ({
      id: orbIdRef.current++,
      xPct: 14 + Math.random() * 72,
      yPct: 8 + Math.random() * 14,
      speed: 0.48 + Math.random() * 0.35,
    });

    setOrbs((prev) => (prev.length === 0 ? [spawnInitial(), spawnInitial()] : prev));

    const tick = window.setInterval(() => {
      if (pausedRef.current) return;
      setOrbs((prev) => {
        const updated = prev
          .map((orb) => ({ ...orb, yPct: orb.yPct + orb.speed }))
          .filter((orb) => {
            if (orb.yPct >= 90) {
              engineRef.current?.playSfx('miss');
              setLastSfxLabel('Star Faded');
              return false;
            }
            return true;
          });

        while (updated.length < 3) {
          updated.push({
            id: orbIdRef.current++,
            xPct: 12 + Math.random() * 76,
            yPct: 6 + Math.random() * 8,
            speed: 0.45 + Math.random() * 0.45,
          });
        }
        return updated;
      });
    }, 55);

    return () => window.clearInterval(tick);
  }, [isPaused]);

  const handleTogglePause = useCallback(() => {
    setIsPaused((prev) => {
      const next = !prev;
      setGamePaused(next);
      engineRef.current?.setPaused(next);
      engineRef.current?.playSfx(next ? 'pause' : 'resume');
      setLastSfxLabel(next ? 'Game Paused' : 'Game Resumed');
      return next;
    });
  }, [setGamePaused]);

  const handleCatchOrb = (orbId: number) => {
    if (isPaused) return;
    setOrbs((prev) => prev.filter((o) => o.id !== orbId));
    setScore((s) => s + 10);
    engineRef.current?.playSfx('catch');
    setLastSfxLabel('Star Caught (+10)');
  };

  const handleTestSfx = () => {
    engineRef.current?.playSfx('catch');
    setLastSfxLabel('Chime SFX Played');
  };

  const handleVolumeChange = (nextVol: number) => {
    setGameVolume(nextVol);
    if (nextVol > 0 && gameMuted) {
      setGameMuted(false);
      engineRef.current?.setMuted(false);
    }
    engineRef.current?.setVolume(nextVol);
  };

  const handleToggleMute = () => {
    setGameMuted((prev) => {
      const next = !prev;
      engineRef.current?.setMuted(next);
      return next;
    });
  };

  const handleToggleGameMusic = () => {
    setGameMusicOn((prev) => {
      const next = !prev;
      engineRef.current?.setMusicEnabled(next);
      return next;
    });
  };

  const handleExitGame = () => {
    if (exitedRef.current) return;
    exitedRef.current = true;
    engineRef.current?.destroy();
    engineRef.current = null;
    exitGame();
    onExit();
  };

  return (
    <section
      className="portal-view game-stage-view"
      aria-label="Starlight Catch Game"
      data-game-state={isPaused ? 'paused' : 'active'}
    >
      <div className="game-topbar">
        <button type="button" className="back-to-castle-btn" onClick={handleExitGame}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
            <path d="M10.828 12 15.778 16.95l-1.414 1.414L8 12l6.364-6.364 1.414 1.414z" />
          </svg>
          Exit Game
        </button>

        <div className="game-hud-pills">
          <span className="game-hud-pill">Score: {score}</span>
          <span className="game-hud-pill" data-testid="game-sfx-status">
            SFX: {lastSfxLabel}
          </span>
        </div>
      </div>

      <div className="portal-chamber-panel game-chamber-card">
        <div className="game-header-row">
          <div>
            <span className="chamber-eyebrow">Arcade Preview • Isolated Game Audio</span>
            <h1 className="chamber-heading">STARLIGHT CATCH</h1>
          </div>

          <div className="game-action-buttons">
            <button
              type="button"
              className="game-control-btn"
              onClick={handleTestSfx}
            >
              Play Sound Effect
            </button>
            <button
              type="button"
              className="game-control-btn game-control-btn--accent"
              onClick={handleTogglePause}
            >
              {isPaused ? 'Resume Game' : 'Pause Game'}
            </button>
          </div>
        </div>

        {/* Independent Game Audio Controls */}
        <div className="game-audio-bar" aria-label="Game audio controls">
          <span className="game-audio-label">Game Audio</span>

          <button
            type="button"
            className={`game-chip-btn ${gameMusicOn ? 'game-chip-btn--on' : ''}`}
            onClick={handleToggleGameMusic}
            aria-pressed={gameMusicOn}
          >
            Game Music: {gameMusicOn ? 'On' : 'Off'}
          </button>

          <button
            type="button"
            className="game-chip-btn"
            onClick={handleToggleMute}
            aria-label={gameMuted ? 'Unmute game audio' : 'Mute game audio'}
          >
            {gameMuted ? 'Unmute Game' : 'Mute Game'}
          </button>

          <label className="game-volume-wrap">
            <span>Game Vol</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={gameMuted ? 0 : gameVolume}
              onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
              aria-label="Game audio volume"
            />
          </label>
        </div>

        {/* Interactive Starlight Arena */}
        <div className="game-arena" role="application" aria-label="Starlight Catch playfield">
          {orbs.map((orb) => (
            <button
              key={orb.id}
              type="button"
              className="star-orb-btn"
              style={{ left: `${orb.xPct}%`, top: `${orb.yPct}%` }}
              onClick={() => handleCatchOrb(orb.id)}
              disabled={isPaused}
              aria-label="Catch starlight orb"
            >
              <span className="star-orb-core" />
            </button>
          ))}

          {isPaused && (
            <div className="game-paused-overlay" role="status">
              <p className="game-paused-title">GAME PAUSED</p>
              <p className="game-paused-note">
                Homepage background music remains paused while gameplay is paused.
              </p>
              <button
                type="button"
                className="celestial-button"
                onClick={handleTogglePause}
              >
                RESUME GAME
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
