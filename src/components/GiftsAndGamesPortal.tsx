import { useState } from 'react';
import { ArcadeRealm } from './ArcadeRealm';
import { GiftChamber } from './GiftChamber';

interface PortalViewProps {
  onBack: () => void;
}

type GiftsGamesSubView = 'hub' | 'gift-chamber' | 'arcade-realm';

export function GiftsAndGamesPortal({ onBack }: PortalViewProps) {
  const [subView, setSubView] = useState<GiftsGamesSubView>('hub');

  if (subView === 'gift-chamber') {
    return <GiftChamber onBack={() => setSubView('hub')} />;
  }

  if (subView === 'arcade-realm') {
    return <ArcadeRealm onBack={() => setSubView('hub')} />;
  }

  return (
    <section className="portal-view" aria-label="Gifts and Games Chamber">
      <button type="button" className="back-to-castle-btn" onClick={onBack}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
          <path d="M10.828 12 15.778 16.95l-1.414 1.414L8 12l6.364-6.364 1.414 1.414z" />
        </svg>
        Back to Castle
      </button>

      <div className="portal-chamber-panel">
        <span className="chamber-eyebrow">Portal I • Complete</span>
        <h1 className="chamber-heading">GIFTS &amp; GAMES</h1>
        <p className="chamber-intro">
          Step inside the treasury and arcade wing of the castle. Browse 22 digital treasures with
          your castle soundtrack playing, or enter the Arcade Realm to play all eight games with
          isolated game audio.
        </p>

        <div className="chamber-grid chamber-grid--two">
          <article className="chamber-subcard chamber-subcard--selected">
            <div className="chamber-subcard-head">
              <h2 className="chamber-subcard-title">The Gift Chamber</h2>
              <span className="chamber-status-chip">22 Treasures</span>
            </div>
            <p className="chamber-subcard-desc">
              Every little surprise holds a little happiness. Explore appreciation cards, posters,
              messages, mini-puzzles, and hidden keepsakes.
            </p>
            <button
              type="button"
              className="chamber-action-btn chamber-action-btn--gold"
              onClick={() => setSubView('gift-chamber')}
            >
              Enter Gift Chamber
            </button>
          </article>

          <article className="chamber-subcard chamber-subcard--selected">
            <div className="chamber-subcard-head">
              <h2 className="chamber-subcard-title">The Arcade Realm</h2>
              <span className="chamber-status-chip">8 Games</span>
            </div>
            <p className="chamber-subcard-desc">
              Memory Match, Color Match, Escape Maze, Reaction Challenge, The Last Night, Pixel
              Nitro, Operation Ironfall, and Shadow Blade—with independent audio and local high
              scores.
            </p>
            <button
              type="button"
              className="chamber-action-btn chamber-action-btn--gold"
              onClick={() => setSubView('arcade-realm')}
            >
              Enter Arcade Realm
            </button>
          </article>
        </div>
      </div>
    </section>
  );
}
