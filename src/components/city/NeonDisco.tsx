import { useState, type CSSProperties } from 'react';
import { CityRoomFrame } from './CityRoomFrame';
import type { CityRoomProps } from './types';

const LIGHTS = [
  { id: 'violet', label: 'Violet haze' },
  { id: 'aqua', label: 'Aqua pulse' },
  { id: 'sunset', label: 'Sunset glow' },
] as const;

const SETS = ['Starlight Set', 'After Hours', 'Electric Dreams'];

export default function NeonDisco({
  onBackToCity,
  onBackToCastle,
  onExitCity,
  discoveries,
  markDiscovered,
  playEffect,
  soundEnabled,
  onToggleSound,
}: CityRoomProps) {
  const [lights, setLights] = useState<(typeof LIGHTS)[number]['id']>('violet');
  const [setIndex, setSetIndex] = useState(0);
  const [dancing, setDancing] = useState(false);

  const startDance = () => {
    setDancing(true);
    markDiscovered('disco-first-dance');
    playEffect(true);
  };

  return (
    <CityRoomFrame
      id="neon-disco"
      name="NEON DISCO"
      tagline="A rooftop dance floor where the skyline keeps time with the beat."
      onBackToCity={onBackToCity}
      onBackToCastle={onBackToCastle}
      onExitCity={onExitCity}
      soundEnabled={soundEnabled}
      onToggleSound={onToggleSound}
    >
      <div className={`disco-floor disco-floor--${lights}${dancing ? ' is-dancing' : ''}`}>
        <div className="disco-laser disco-laser--one" aria-hidden="true" />
        <div className="disco-laser disco-laser--two" aria-hidden="true" />
        <div className="disco-dj-booth">
          <span className="city-eyebrow">DJ Nova • live set</span>
          <strong>{SETS[setIndex]}</strong>
          <div className="disco-equalizer" aria-label="Animated music visualizer">
            {Array.from({ length: 28 }, (_, index) => (
              <i
                key={index}
                style={{
                  height: `${7 + (index % 6) * 5}px`,
                  animationDelay: `-${index * 55}ms`,
                } satisfies CSSProperties}
              />
            ))}
          </div>
        </div>
        <div className="disco-dance-figures" aria-hidden="true"><i /><i /><i /><i /><i /></div>
        <div className="disco-floor-caption">
          <span className="city-eyebrow">Tonight's dance floor</span>
          <h3>{dancing ? 'The whole city is moving.' : 'Find your rhythm.'}</h3>
          <p>Choose the light, change the DJ set, then step into the glow.</p>
        </div>
      </div>

      <div className="city-control-grid">
        <section className="city-feature-card">
          <span className="city-eyebrow">Lighting desk</span>
          <h3>Set the room's color</h3>
          <div className="city-choice-row">
            {LIGHTS.map((light) => (
              <button
                type="button"
                key={light.id}
                className={`city-choice-button${lights === light.id ? ' is-selected' : ''}`}
                aria-pressed={lights === light.id}
                onClick={() => {
                  setLights(light.id);
                  playEffect();
                }}
              >
                {light.label}
              </button>
            ))}
          </div>
        </section>
        <section className="city-feature-card">
          <span className="city-eyebrow">DJ booth</span>
          <h3>{SETS[setIndex]}</h3>
          <div className="city-action-row">
            <button type="button" className="city-secondary-button" onClick={() => setSetIndex((setIndex + SETS.length - 1) % SETS.length)}>Previous set</button>
            <button type="button" className="city-secondary-button" onClick={() => { setSetIndex((setIndex + 1) % SETS.length); playEffect(); }}>Next set</button>
            <button type="button" className="city-primary-button" onClick={startDance}>{dancing ? 'Dance again' : 'Start dancing'}</button>
          </div>
          {discoveries.has('disco-first-dance') && <span className="city-discovery-chip">Dance floor memory discovered</span>}
        </section>
      </div>
    </CityRoomFrame>
  );
}
