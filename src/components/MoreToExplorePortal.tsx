import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { CitySoundscape } from '../audio/CitySoundscape';
import { GreetingCardCreator } from './GreetingCardCreator';
import './MysteryCity.css';
import { FarewellChamber } from './city/FarewellChamber';
import type { CityLocationId, CityRoomProps } from './city/types';

interface PortalViewProps {
  onBack: () => void;
}

export const UPCOMING_REALMS = [
  {
    name: 'The Midnight Pub',
    detail: 'Order a moonlit drink, meet the bartender, and solve a local riddle.',
  },
  {
    name: 'Neon Disco',
    detail: 'Change the lights, choose a DJ set, and dance above the skyline.',
  },
  {
    name: 'Royal Restaurant',
    detail: 'Choose a candlelit table, preview the menu, and send a virtual order.',
  },
  {
    name: 'Grand Cinema',
    detail: 'Watch original animated visual stories with pause, seek, and replay controls.',
  },
  {
    name: 'Arcade Boulevard',
    detail: 'Play two original arcade challenges, beat your record, and replay.',
  },
  {
    name: 'Secret Mystery House',
    detail: 'Solve a riddle, find hidden objects, and open the secret vault.',
  },
] as const;

const CityMidnightPub = lazy(() => import('./city/MidnightPub'));
const CityNeonDisco = lazy(() => import('./city/NeonDisco'));
const CityRoyalRestaurant = lazy(() => import('./city/RoyalRestaurant'));
const CityGrandCinema = lazy(() => import('./city/GrandCinema'));
const CityArcadeBoulevard = lazy(() => import('./city/ArcadeBoulevard'));
const CitySecretMysteryHouse = lazy(() => import('./city/SecretMysteryHouse'));

const CITY_ROOMS = {
  'midnight-pub': CityMidnightPub,
  'neon-disco': CityNeonDisco,
  'royal-restaurant': CityRoyalRestaurant,
  'grand-cinema': CityGrandCinema,
  'arcade-boulevard': CityArcadeBoulevard,
  'secret-mystery-house': CitySecretMysteryHouse,
};

const LOCATIONS: {
  id: CityLocationId;
  name: string;
  shortName: string;
  summary: string;
  icon: string;
  x: number;
  y: number;
}[] = [
  {
    id: 'midnight-pub',
    name: 'THE MIDNIGHT PUB',
    shortName: 'Midnight Pub',
    summary: 'A timbered hideaway with a lively menu and a riddle behind the bar.',
    icon: '♜',
    x: 16,
    y: 29,
  },
  {
    id: 'neon-disco',
    name: 'NEON DISCO',
    shortName: 'Neon Disco',
    summary: 'Rooftop lights, a live visualizer, and a dance floor you can control.',
    icon: '✹',
    x: 43,
    y: 19,
  },
  {
    id: 'royal-restaurant',
    name: 'ROYAL RESTAURANT',
    shortName: 'Royal Restaurant',
    summary: 'A candlelit dining room with selectable tables and a previewable menu.',
    icon: '♛',
    x: 75,
    y: 31,
  },
  {
    id: 'grand-cinema',
    name: 'GRAND CINEMA',
    shortName: 'Grand Cinema',
    summary: 'A velvet-curtain theatre screening three original animated stories.',
    icon: '▰',
    x: 21,
    y: 69,
  },
  {
    id: 'arcade-boulevard',
    name: 'ARCADE BOULEVARD',
    shortName: 'Arcade Boulevard',
    summary: 'Two responsive mini-games with scores, records, and replay buttons.',
    icon: '⌘',
    x: 53,
    y: 78,
  },
  {
    id: 'secret-mystery-house',
    name: 'SECRET MYSTERY HOUSE',
    shortName: 'Mystery House',
    summary: 'A hidden study, a code riddle, three objects, and a vault to unlock.',
    icon: '⌂',
    x: 83,
    y: 68,
  },
];

const DISCOVERIES_KEY = 'ratnos-universe-mystery-city-discoveries';

function readDiscoveries(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const saved = window.localStorage.getItem(DISCOVERIES_KEY);
    if (!saved) return new Set();
    const parsed: unknown = JSON.parse(saved);
    if (Array.isArray(parsed) && parsed.every((value) => typeof value === 'string')) {
      return new Set(parsed);
    }
    console.warn('Mystery City discovery data was invalid and has been ignored.');
  } catch (error) {
    console.warn('Mystery City discovery data could not be loaded.', error);
  }
  return new Set();
}

export function MoreToExplorePortal({ onBack }: PortalViewProps) {
  const [activeLocation, setActiveLocation] = useState<CityLocationId | null>(null);
  const [isFarewell, setIsFarewell] = useState(false);
  const [isCreatingGreeting, setIsCreatingGreeting] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<CityLocationId>('midnight-pub');
  const [view, setView] = useState<'map' | 'districts'>('map');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [soundNotice, setSoundNotice] = useState('');
  const [discoveries, setDiscoveries] = useState(readDiscoveries);
  const soundscapeRef = useRef(new CitySoundscape());
  const selected = LOCATIONS.find((location) => location.id === selectedLocation) ?? LOCATIONS[0];
  const ActiveRoom = activeLocation ? CITY_ROOMS[activeLocation] : null;

  useEffect(() => {
    try {
      window.localStorage.setItem(DISCOVERIES_KEY, JSON.stringify([...discoveries]));
    } catch (error) {
      console.warn('Mystery City discoveries could not be saved.', error);
    }
  }, [discoveries]);

  useEffect(() => () => soundscapeRef.current.destroy(), []);

  const markDiscovered = useCallback((key: string) => {
    setDiscoveries((previous) => {
      if (previous.has(key)) return previous;
      const next = new Set(previous);
      next.add(key);
      return next;
    });
  }, []);

  const enterLocation = (id: CityLocationId) => {
    setSelectedLocation(id);
    setActiveLocation(id);
    markDiscovered(`location:${id}`);
    setSoundNotice('');
    if (soundEnabled && !soundscapeRef.current.start(id)) {
      setSoundEnabled(false);
      setSoundNotice('Ambient audio is not available in this browser.');
    }
  };

  const returnToCity = () => {
    soundscapeRef.current.stop();
    setSoundEnabled(false);
    setActiveLocation(null);
  };

  const returnToCastle = () => {
    soundscapeRef.current.destroy();
    setSoundEnabled(false);
    onBack();
  };

  const exitToFarewell = () => {
    soundscapeRef.current.destroy();
    setSoundEnabled(false);
    setActiveLocation(null);
    setIsFarewell(true);
  };

  const toggleSound = () => {
    setSoundNotice('');
    if (soundEnabled) {
      soundscapeRef.current.stop();
      setSoundEnabled(false);
      return;
    }
    if (activeLocation && soundscapeRef.current.start(activeLocation)) {
      setSoundEnabled(true);
    } else {
      setSoundNotice('Ambient audio is not available in this browser.');
    }
  };

  const playEffect = (success = false) => soundscapeRef.current.playEffect(success);

  const roomProps: CityRoomProps = {
    onBackToCity: returnToCity,
    onBackToCastle: returnToCastle,
    onExitCity: exitToFarewell,
    discoveries,
    markDiscovered,
    playEffect,
    soundEnabled,
    onToggleSound: toggleSound,
  };

  if (isCreatingGreeting) {
    return (
      <GreetingCardCreator
        onBack={() => setIsCreatingGreeting(false)}
        onBackToFarewell={() => setIsCreatingGreeting(false)}
        backLabel="Back to Farewell"
      />
    );
  }

  if (isFarewell) {
    return (
      <FarewellChamber
        onCreateGreeting={() => setIsCreatingGreeting(true)}
        onReturnHome={onBack}
        onExploreAgain={() => setIsFarewell(false)}
      />
    );
  }

  return (
    <section className="portal-view mystery-city-portal" aria-label="The Mystery City">
      {!activeLocation ? (
        <>
          <div className="city-top-actions">
            <button type="button" className="back-to-castle-btn" onClick={onBack}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                <path d="M10.828 12 15.778 16.95l-1.414 1.414L8 12l6.364-6.364 1.414-1.414z" />
              </svg>
              Back to Castle
            </button>
            <button type="button" className="city-exit-button" onClick={exitToFarewell}>
              EXIT THE CITY
            </button>
            <span className="city-discovery-total">{discoveries.size} discoveries saved</span>
          </div>

          <header className="city-title-block">
            <span className="city-eyebrow">Destination IV • After dark</span>
            <h1>THE MYSTERY CITY</h1>
            <p>Every street has a story. Every door hides a discovery.</p>
          </header>

          <div className="city-hub-toolbar">
            <p>Choose a district to preview it, then step inside.</p>
            <div className="city-view-switch" role="group" aria-label="City navigation view">
              <button type="button" className={view === 'map' ? 'is-selected' : ''} aria-pressed={view === 'map'} onClick={() => setView('map')}>City map</button>
              <button type="button" className={view === 'districts' ? 'is-selected' : ''} aria-pressed={view === 'districts'} onClick={() => setView('districts')}>District list</button>
            </div>
          </div>

          <div className="city-hub-layout">
            {view === 'map' ? (
              <div className="city-map" aria-label="Interactive Mystery City map">
                <svg className="city-map-streets" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M-20 240 C180 180 260 360 430 280 S700 160 1020 230" />
                  <path d="M250 -20 C290 100 380 160 460 260 S550 390 640 520" />
                  <path d="M780 -20 C720 120 750 240 650 320 S430 400 300 520" />
                  <path d="M-20 410 C180 340 350 470 530 390 S820 330 1020 380" />
                </svg>
                <div className="city-map-grid" aria-hidden="true" />
                {LOCATIONS.map((location) => (
                  <button
                    type="button"
                    key={location.id}
                    className={`city-map-pin city-map-pin--${location.id}${selectedLocation === location.id ? ' is-selected' : ''}`}
                    style={{ left: `${location.x}%`, top: `${location.y}%` }}
                    onClick={() => setSelectedLocation(location.id)}
                    onFocus={() => setSelectedLocation(location.id)}
                    aria-pressed={selectedLocation === location.id}
                    aria-label={`Preview ${location.name}`}
                  >
                    <span className="city-map-pin-icon" aria-hidden="true">{location.icon}</span>
                    <span>{location.shortName}</span>
                    {discoveries.has(`location:${location.id}`) && <i aria-label="Visited">✓</i>}
                  </button>
                ))}
                <div className="city-map-label city-map-label--north">NORTH LANTERN DISTRICT</div>
                <div className="city-map-label city-map-label--south">THE OLD CITY</div>
                <span className="city-map-compass" aria-hidden="true">N<br />✦</span>
              </div>
            ) : (
              <div className="city-district-list">
                {LOCATIONS.map((location) => (
                  <article className={`city-district-card${selectedLocation === location.id ? ' is-selected' : ''}`} key={location.id}>
                    <button type="button" className="city-district-select" onClick={() => setSelectedLocation(location.id)} aria-pressed={selectedLocation === location.id}>
                      <span className={`city-district-art city-district-art--${location.id}`} aria-hidden="true">{location.icon}</span>
                      <span><strong>{location.name}</strong><small>{location.summary}</small></span>
                    </button>
                    <button type="button" className="city-mini-button" onClick={() => enterLocation(location.id)}>Enter</button>
                  </article>
                ))}
              </div>
            )}

            <aside className="city-preview-panel" aria-live="polite">
              <div className={`city-preview-art city-preview-art--${selected.id}`} aria-hidden="true">
                <span className="city-preview-window city-preview-window--one" />
                <span className="city-preview-window city-preview-window--two" />
                <span className="city-preview-sign">{selected.icon}</span>
                <span className="city-preview-ground" />
              </div>
              <div className="city-preview-copy">
                <span className="city-eyebrow">District preview</span>
                <h2>{selected.name}</h2>
                <p>{selected.summary}</p>
                <button type="button" className="city-primary-button" onClick={() => enterLocation(selected.id)}>
                  Enter location <span aria-hidden="true">→</span>
                </button>
              </div>
              <div className="city-discovery-progress">
                <span>Districts visited</span>
                <strong>{LOCATIONS.filter((location) => discoveries.has(`location:${location.id}`)).length} / {LOCATIONS.length}</strong>
                <div className="city-progress-track"><i style={{ width: `${(LOCATIONS.filter((location) => discoveries.has(`location:${location.id}`)).length / LOCATIONS.length) * 100}%` }} /></div>
              </div>
            </aside>
          </div>
          <p className="city-hub-footnote">Your discoveries are saved on this device. Choose any district to begin; the hidden rooms are yours to find.</p>
        </>
      ) : (
        <Suspense fallback={<div className="city-room-loading" role="status">Opening the district…</div>}>
          {ActiveRoom && (
            <ActiveRoom
              {...roomProps}
              key={activeLocation}
            />
          )}
        </Suspense>
      )}
      {soundNotice && <p className="city-sound-notice" role="status">{soundNotice}</p>}
    </section>
  );
}
