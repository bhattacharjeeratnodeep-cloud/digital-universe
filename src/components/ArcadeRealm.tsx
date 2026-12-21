import { useEffect, useRef, useState } from 'react';
import { GameAudioEngine } from '../audio/GameAudioEngine';
import { useAudioManager } from './AudioManager';
import { ColorMatchGame } from './games/ColorMatchGame';
import { EndlessRunnerGame } from './games/EndlessRunnerGame';
import { EscapeMazeGame } from './games/EscapeMazeGame';
import { MemoryMatchGame } from './games/MemoryMatchGame';
import { ReactionChallengeGame } from './games/ReactionChallengeGame';
import { PixelNitroGame } from './games/PixelNitroGame';
import { OperationIronfallGame } from './games/OperationIronfallGame';
import { ShadowBladeGame } from './games/ShadowBladeGame';

type GameId = 'memory' | 'color' | 'maze' | 'reaction' | 'runner' | 'nitro' | 'ironfall' | 'shadow' | null;

interface ArcadeRealmProps {
  onBack: () => void;
}

const ARCADE_GAMES: { id: Exclude<GameId, null>; title: string; desc: string; bestKey: string; unit?: string }[] = [
  {
    id: 'memory',
    title: 'Memory Match',
    desc: 'Flip glowing cards and match all pairs across 3 difficulties.',
    bestKey: 'ratno_arcade_memory_best',
  },
  {
    id: 'color',
    title: 'Color Match',
    desc: 'Beat the countdown by picking the true target colour.',
    bestKey: 'ratno_arcade_color_best',
  },
  {
    id: 'maze',
    title: 'Escape Maze',
    desc: 'Navigate a generated castle maze using keys or touch controls.',
    bestKey: 'ratno_arcade_maze_best_time',
    unit: 's',
  },
  {
    id: 'reaction',
    title: 'Reaction Challenge',
    desc: 'Wait for the random GO signal and test your reflexes.',
    bestKey: 'ratno_arcade_reaction_best',
    unit: ' ms',
  },
  {
    id: 'runner',
    title: 'The Last Night',
    desc: 'Jump over obstacles as speed rises and survive for your best run.',
    bestKey: 'ratno_arcade_runner_best',
  },
  {
    id: 'nitro',
    title: 'Pixel Nitro',
    desc: 'High-speed racing game with pixel art visuals and nitro boosts.',
    bestKey: 'ratno_arcade_nitro_best',
  },
  {
    id: 'ironfall',
    title: 'Operation Ironfall',
    desc: 'Contra-style run-and-gun with pixel art visuals and weapon upgrades.',
    bestKey: 'ratno_arcade_ironfall_best',
  },
  {
    id: 'shadow',
    title: 'Shadow Blade',
    desc: 'Stealth-action platformer with pixel art visuals and shadow abilities.',
    bestKey: 'ratno_arcade_shadow_best',
  },
];

function ActiveGameShell({
  gameId,
  onExit,
}: {
  gameId: Exclude<GameId, null>;
  onExit: () => void;
}) {
  const { enterGame, setGamePaused, exitGame } = useAudioManager();
  const engineRef = useRef<GameAudioEngine | null>(null);
  const exitedRef = useRef(false);

  const [isPaused, setIsPaused] = useState(false);
  const [gameVolume, setGameVolume] = useState(0.7);
  const [gameMuted, setGameMuted] = useState(false);
  const [gameMusicOn, setGameMusicOn] = useState(true);
  const [audioInstance, setAudioInstance] = useState<GameAudioEngine | null>(null);

  useEffect(() => {
    exitedRef.current = false;
    enterGame();
    const engine = new GameAudioEngine();
    engineRef.current = engine;
    setAudioInstance(engine);
    engine.playSfx('start');
    engine.startMusicLoop();

    return () => {
      engine.destroy();
      engineRef.current = null;
      setAudioInstance(null);
      if (!exitedRef.current) {
        exitedRef.current = true;
        exitGame();
      }
    };
  }, [enterGame, exitGame]);

  const handleTogglePause = () => {
    const next = !isPaused;
    setIsPaused(next);
    setGamePaused(next);
    engineRef.current?.setPaused(next);
    engineRef.current?.playSfx(next ? 'pause' : 'resume');
  };

  const handleExit = () => {
    if (exitedRef.current) return;
    exitedRef.current = true;
    engineRef.current?.destroy();
    engineRef.current = null;
    exitGame();
    onExit();
  };

  const meta = ARCADE_GAMES.find((g) => g.id === gameId)!;

  return (
    <section
      className="portal-view game-stage-view"
      aria-label={meta.title}
      data-game-state={isPaused ? 'paused' : 'active'}
    >
      <div className="game-topbar">
        <button type="button" className="back-to-castle-btn" onClick={handleExit}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
            <path d="M10.828 12 15.778 16.95l-1.414 1.414L8 12l6.364-6.364 1.414 1.414z" />
          </svg>
          Exit Game
        </button>

        <button
          type="button"
          className="game-control-btn game-control-btn--accent"
          onClick={handleTogglePause}
          aria-pressed={isPaused}
        >
          {isPaused ? 'Resume Game' : 'Pause Game'}
        </button>
      </div>

      <div className="portal-chamber-panel game-chamber-card">
        <div className="game-header-row">
          <div>
            <span className="chamber-eyebrow">The Arcade Realm • Isolated Game Audio</span>
            <h1 className="chamber-heading">{meta.title}</h1>
          </div>
        </div>

        <div className="game-audio-bar" aria-label="Game audio controls">
          <span className="game-audio-label">Game Audio</span>
          <button
            type="button"
            className={`game-chip-btn ${gameMusicOn ? 'game-chip-btn--on' : ''}`}
            aria-pressed={gameMusicOn}
            onClick={() => {
              const next = !gameMusicOn;
              setGameMusicOn(next);
              engineRef.current?.setMusicEnabled(next);
            }}
          >
            Music: {gameMusicOn ? 'On' : 'Off'}
          </button>
          <button
            type="button"
            className="game-chip-btn"
            aria-pressed={gameMuted}
            onClick={() => {
              const next = !gameMuted;
              setGameMuted(next);
              engineRef.current?.setMuted(next);
            }}
          >
            {gameMuted ? 'Unmute Game' : 'Mute Game'}
          </button>
          <label className="game-volume-wrap">
            <span>Vol</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={gameMuted ? 0 : gameVolume}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                setGameVolume(v);
                if (v > 0 && gameMuted) {
                  setGameMuted(false);
                  engineRef.current?.setMuted(false);
                }
                engineRef.current?.setVolume(v);
              }}
              aria-label="Game audio volume"
            />
          </label>
        </div>

        {audioInstance && (
          <div className="game-play-area">
            {gameId === 'memory' && <MemoryMatchGame audio={audioInstance} isPaused={isPaused} />}
            {gameId === 'color' && <ColorMatchGame audio={audioInstance} isPaused={isPaused} />}
            {gameId === 'maze' && <EscapeMazeGame audio={audioInstance} isPaused={isPaused} />}
            {gameId === 'reaction' && (
              <ReactionChallengeGame audio={audioInstance} isPaused={isPaused} />
            )}
            {gameId === 'runner' && <EndlessRunnerGame audio={audioInstance} isPaused={isPaused} />}
            {gameId === 'nitro' && (
              <PixelNitroGame audio={audioInstance} isPaused={isPaused} />
            )}
            {gameId === 'ironfall' && (
              <OperationIronfallGame audio={audioInstance} isPaused={isPaused} />
            )}
            {gameId === 'shadow' && (
              <ShadowBladeGame audio={audioInstance} isPaused={isPaused} />
            )}
            {isPaused && (
              <div className="game-paused-overlay" role="status">
                <p className="game-paused-title">GAME PAUSED</p>
                <p className="game-paused-note">
                  Homepage background music stays paused until you exit this game.
                </p>
                <button type="button" className="celestial-button" onClick={handleTogglePause}>
                  RESUME GAME
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export function ArcadeRealm({ onBack }: ArcadeRealmProps) {
  const [activeGame, setActiveGame] = useState<GameId>(null);

  if (activeGame) {
    return <ActiveGameShell gameId={activeGame} onExit={() => setActiveGame(null)} />;
  }

  return (
    <section className="portal-view" aria-label="The Arcade Realm">
      <button type="button" className="back-to-castle-btn" onClick={onBack}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
          <path d="M10.828 12 15.778 16.95l-1.414 1.414L8 12l6.364-6.364 1.414 1.414z" />
        </svg>
        Back to Gifts &amp; Games
      </button>

      <div className="portal-chamber-panel">
        <span className="chamber-eyebrow">8 Playable Games • Local High Scores</span>
        <h1 className="chamber-heading">THE ARCADE REALM</h1>
        <p className="chamber-intro">Step inside. Play freely. Beat your own high score.</p>

        <div className="chamber-grid chamber-grid--three">
          {ARCADE_GAMES.map((game) => {
            const best = localStorage.getItem(game.bestKey);
            return (
              <article key={game.id} className="chamber-subcard chamber-subcard--selected">
                <div className="chamber-subcard-head">
                  <h2 className="chamber-subcard-title">{game.title}</h2>
                  <span className="chamber-status-chip">Playable</span>
                </div>
                <p className="chamber-subcard-desc">{game.desc}</p>
                <p className="arcade-best-label">
                  Best: <strong>{best ? `${best}${game.unit ?? ''}` : '—'}</strong>
                </p>
                <button
                  type="button"
                  className="chamber-action-btn chamber-action-btn--gold"
                  onClick={() => setActiveGame(game.id)}
                >
                  Play Now
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
