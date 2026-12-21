import type { ReactNode } from 'react';
import type { CityLocationId } from './types';

interface CityRoomFrameProps {
  id: CityLocationId;
  name: string;
  tagline: string;
  soundEnabled: boolean;
  onBackToCity: () => void;
  onBackToCastle: () => void;
  onExitCity: () => void;
  onToggleSound: () => void;
  children: ReactNode;
}

export function CityRoomFrame({
  id,
  name,
  tagline,
  soundEnabled,
  onBackToCity,
  onBackToCastle,
  onExitCity,
  onToggleSound,
  children,
}: CityRoomFrameProps) {
  return (
    <section className={`city-room city-room--${id}`} aria-label={name}>
      <div className={`city-room-scene city-room-scene--${id}`} aria-hidden="true">
        <span className="city-scene-glow" />
        <span className="city-scene-orb city-scene-orb--one" />
        <span className="city-scene-orb city-scene-orb--two" />
        <span className="city-scene-silhouette" />
      </div>
      <header className="city-room-toolbar">
        <button type="button" className="city-secondary-button" onClick={onBackToCity}>
          <span aria-hidden="true">←</span> City map
        </button>
        <div className="city-room-heading">
          <span className="city-eyebrow">Mystery City • District experience</span>
          <h2>{name}</h2>
          <p>{tagline}</p>
        </div>
        <div className="city-room-toolbar-actions">
          <button
            type="button"
            className="city-secondary-button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
          >
            {soundEnabled ? 'Ambience on' : 'Ambience off'}
          </button>
          <button type="button" className="city-secondary-button city-exit-button" onClick={onExitCity}>
            EXIT THE CITY
          </button>
          <button type="button" className="city-secondary-button" onClick={onBackToCastle}>
            Castle
          </button>
        </div>
      </header>
      <div className="city-room-content">{children}</div>
    </section>
  );
}
