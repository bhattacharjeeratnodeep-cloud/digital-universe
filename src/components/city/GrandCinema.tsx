import { useEffect, useState } from 'react';
import { CityRoomFrame } from './CityRoomFrame';
import type { CityRoomProps } from './types';

const FILMS = [
  {
    id: 'lantern',
    title: 'The Last Lantern',
    genre: 'A tiny story about finding your way home',
    scenes: [
      'At the edge of a sleeping city, one lantern still glows.',
      'A small paper boat carries its light across the dark river.',
      'On the far bank, a window opens. Someone was waiting.',
    ],
  },
  {
    id: 'orbit',
    title: 'Orbit of One Star',
    genre: 'A quiet tale from the edge of space',
    scenes: [
      'A lonely satellite circles a blue and silver world.',
      'A signal blinks once, then again, from the distant moon.',
      'The satellite turns toward it. The dark is not empty anymore.',
    ],
  },
  {
    id: 'train',
    title: 'The Quiet Train',
    genre: 'A midnight journey in three moments',
    scenes: [
      'The last train slips through a valley of sleeping lights.',
      'A passenger leaves a note beneath the empty seat.',
      'At dawn, a stranger finds it and smiles.',
    ],
  },
] as const;

const SECONDS_PER_SCENE = 8;

export default function GrandCinema({
  onBackToCity,
  onBackToCastle,
  onExitCity,
  discoveries,
  markDiscovered,
  playEffect,
  soundEnabled,
  onToggleSound,
}: CityRoomProps) {
  const [filmIndex, setFilmIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const film = FILMS[filmIndex];
  const duration = film.scenes.length * SECONDS_PER_SCENE;
  const sceneIndex = Math.min(film.scenes.length - 1, Math.floor(elapsed / SECONDS_PER_SCENE));

  useEffect(() => {
    if (!isPlaying) return;
    const timerId = window.setInterval(() => {
      setElapsed((current) => Math.min(duration, current + 1));
    }, 1000);
    return () => window.clearInterval(timerId);
  }, [duration, isPlaying]);

  useEffect(() => {
    if (elapsed >= duration) setIsPlaying(false);
  }, [duration, elapsed]);

  const selectFilm = (index: number) => {
    setFilmIndex(index);
    setElapsed(0);
    setIsPlaying(false);
    playEffect();
  };

  const togglePlayback = () => {
    if (elapsed >= duration) setElapsed(0);
    setIsPlaying((playing) => !playing);
    markDiscovered(`cinema-${film.id}`);
    playEffect();
  };

  const skip = (offset: number) => {
    setElapsed((current) => Math.max(0, Math.min(duration, current + offset)));
    playEffect();
  };

  return (
    <CityRoomFrame
      id="grand-cinema"
      name="GRAND CINEMA"
      tagline="A velvet-curtain theatre screening original visual stories from the city."
      onBackToCity={onBackToCity}
      onBackToCastle={onBackToCastle}
      onExitCity={onExitCity}
      soundEnabled={soundEnabled}
      onToggleSound={onToggleSound}
    >
      <div className={`cinema-screen cinema-screen--${film.id}${isPlaying ? ' is-playing' : ''}`}>
        <div className="cinema-frame-glow" aria-hidden="true" />
        <div className="cinema-story-art" aria-hidden="true">
          <span className="cinema-story-orb" />
          <span className="cinema-story-horizon" />
          <span className="cinema-story-figure">✦</span>
        </div>
        <span className="city-eyebrow">Now showing • {film.genre}</span>
        <h3>{film.title}</h3>
        <p className="cinema-scene-caption" aria-live="polite">{film.scenes[sceneIndex]}</p>
        <span className="cinema-scene-count">Scene {sceneIndex + 1} of {film.scenes.length}</span>
      </div>

      <section className="city-feature-card cinema-controls">
        <div className="city-section-heading">
          <div><span className="city-eyebrow">Original visual stories</span><h3>Choose a film</h3></div>
          <span className="city-small-note">{Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')} / 0:{duration}</span>
        </div>
        <div className="cinema-film-list">
          {FILMS.map((item, index) => (
            <button type="button" className={`cinema-film-card${filmIndex === index ? ' is-selected' : ''}`} key={item.id} onClick={() => selectFilm(index)}>
              <span className={`cinema-poster cinema-poster--${item.id}`} aria-hidden="true"><i>✦</i></span>
              <span><strong>{item.title}</strong><small>{item.genre}</small></span>
            </button>
          ))}
        </div>
        <label className="cinema-seek-control">
          <span className="sr-only">Seek through the visual story</span>
          <input
            type="range"
            min="0"
            max={duration}
            value={elapsed}
            onChange={(event) => setElapsed(Number(event.target.value))}
            aria-label="Film progress"
          />
        </label>
        <div className="city-action-row">
          <button type="button" className="city-secondary-button" onClick={() => skip(-8)}>Previous scene</button>
          <button type="button" className="city-primary-button" onClick={togglePlayback}>{isPlaying ? 'Pause story' : elapsed >= duration ? 'Replay story' : 'Play story'}</button>
          <button type="button" className="city-secondary-button" onClick={() => skip(8)}>Next scene</button>
        </div>
        {discoveries.has(`cinema-${film.id}`) && <span className="city-discovery-chip">Film added to your discoveries</span>}
      </section>
    </CityRoomFrame>
  );
}
