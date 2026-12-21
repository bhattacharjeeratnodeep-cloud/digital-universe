import { useState } from 'react';
import { CastleBackground } from './CastleBackground';
import { DestinationPortal, type PortalPreviewItem } from './DestinationPortal';
import { CARD_TEMPLATES } from './GreetingCardCreator';
import { GiftsAndGamesPortal } from './GiftsAndGamesPortal';
import { GreetingsPortal } from './GreetingsPortal';
import { MoreToExplorePortal, UPCOMING_REALMS } from './MoreToExplorePortal';
import { MusicPlayer } from './MusicPlayer';
import { WallpaperPortal } from './WallpaperPortal';
import { useAudioManager } from './AudioManager';
import { DIGITAL_TREASURES } from '../data/treasures';
import { WALLPAPER_ITEMS } from '../data/wallpapers';

type PortalKey = 'gifts-games' | 'wallpapers' | 'greetings' | 'explore' | null;

const treasurePreviewItems: PortalPreviewItem[] = [
  ...DIGITAL_TREASURES.slice(0, 3).map((treasure) => ({
    title: treasure.title,
    detail: treasure.message,
    background: treasure.gradient,
  })),
  ...DIGITAL_TREASURES.filter((treasure) => treasure.downloadUrl)
    .slice(0, 1)
    .map((treasure) => ({
      title: treasure.title,
      detail: treasure.subtitle,
      background: treasure.gradient,
      imagePath: treasure.downloadUrl,
    })),
];

const wallpaperPreviewItems: PortalPreviewItem[] = WALLPAPER_ITEMS.filter(
  (item) => item.category === 'Nature & Landscapes' && item.deviceType
)
  .slice(0, 8)
  .map((item) => ({
    title: item.title,
    detail: `${item.resolution} · ${item.deviceType}`,
    imagePath: item.imagePath,
  }));

const greetingPreviewItems: PortalPreviewItem[] = CARD_TEMPLATES.slice(0, 8).map((template) => ({
  title: template.name,
  detail: `${template.theme} · ${template.format} greeting card`,
  background: `linear-gradient(145deg, ${template.bgTop} 0%, ${template.bgMid} 55%, ${template.bgBottom} 100%)`,
}));

const explorePreviewItems: PortalPreviewItem[] = UPCOMING_REALMS.slice(0, 6).map((realm, index) => ({
  title: realm.name,
  detail: realm.detail,
  background: [
    'linear-gradient(145deg, #182047 0%, #3b477b 55%, #10121e 100%)',
    'linear-gradient(145deg, #101a2b 0%, #234b60 55%, #10121e 100%)',
    'linear-gradient(145deg, #2b1d16 0%, #704422 55%, #14101b 100%)',
    'linear-gradient(145deg, #24133d 0%, #8a347d 55%, #10121e 100%)',
    'linear-gradient(145deg, #17162d 0%, #3c4774 55%, #10121e 100%)',
    'linear-gradient(145deg, #142a29 0%, #3c6b5b 55%, #10121e 100%)',
  ][index],
}));

export function CastleHomepage() {
  const [activePortal, setActivePortal] = useState<PortalKey>(null);
  const { enterGame, exitGame } = useAudioManager();

  return (
    <div className="castle-home-root">
      <CastleBackground dimmed={activePortal !== null} />

      {activePortal === null ? (
        <main className="castle-hub-layout" aria-label="Ratno's Universe Homepage">
          <header className="castle-hero-header">
            <div className="castle-crest-row" aria-hidden="true">
              <span className="ornament-line" />
              <span className="castle-universe-kicker">RATNO&apos;S UNIVERSE</span>
              <span className="ornament-line" />
            </div>
            <h1 className="castle-main-heading">WELCOME TO YOUR UNIVERSE</h1>
            <p className="castle-supporting-msg">
              A little world, created with appreciation, just for you.
            </p>
          </header>

          <section className="castle-portals-dock" aria-label="Main Destinations">
            <div className="castle-portals-grid">
              <DestinationPortal
                title="GIFTS & GAMES"
                tagline="Gift discovery, digital surprises, browser games, and arcade experiences."
                badge="Portal I"
                previewItems={treasurePreviewItems}
                onOpen={() => setActivePortal('gifts-games')}
                icon={
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8" />
                    <path d="M2 7h20v5H2z" />
                    <path d="M12 22V7" />
                    <path d="M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7Z" />
                    <path d="M12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7Z" />
                  </svg>
                }
              />

              <DestinationPortal
                title="WALLPAPERS FOR YOU"
                tagline="Curated visual worlds across six moods, ready for your devices."
                badge="Portal II"
                previewItems={wallpaperPreviewItems}
                onOpen={() => setActivePortal('wallpapers')}
                icon={
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <rect x="3" y="4" width="18" height="16" rx="2.5" />
                    <circle cx="8.5" cy="9.5" r="1.5" />
                    <path d="m21 15.5-4.5-4.5-4 4-2.5-2.5-7 6" />
                  </svg>
                }
              />

              <DestinationPortal
                title="GREETINGS"
                tagline="Friendship, appreciation, happiness, motivation, celebration, and good wishes."
                badge="Portal III"
                previewItems={greetingPreviewItems}
                onOpen={() => setActivePortal('greetings')}
                icon={
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path d="M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z" />
                    <path d="m22 8-10 6L2 8" />
                  </svg>
                }
              />

              <DestinationPortal
                title="MORE TO EXPLORE"
                tagline="Mystery challenges and the upcoming virtual entertainment city."
                badge="Upcoming"
                previewItems={explorePreviewItems}
                onOpen={() => {
                  enterGame();
                  setActivePortal('explore');
                }}
                icon={
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <circle cx="12" cy="12" r="9" />
                    <path d="m14.8 9.2-1.8 4.6-4.6 1.8 1.8-4.6 4.6-1.8Z" />
                  </svg>
                }
              />
            </div>
          </section>
        </main>
      ) : (
        <main className="castle-portal-stage">
          {activePortal === 'gifts-games' && (
            <GiftsAndGamesPortal onBack={() => setActivePortal(null)} />
          )}
          {activePortal === 'wallpapers' && (
            <WallpaperPortal onBack={() => setActivePortal(null)} />
          )}
          {activePortal === 'greetings' && (
            <GreetingsPortal onBack={() => setActivePortal(null)} />
          )}
          {activePortal === 'explore' && (
            <MoreToExplorePortal
              onBack={() => {
                exitGame();
                setActivePortal(null);
              }}
            />
          )}
        </main>
      )}

      <MusicPlayer />
    </div>
  );
}
