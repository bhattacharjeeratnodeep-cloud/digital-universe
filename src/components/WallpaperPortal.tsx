import { useState, useEffect } from 'react';
import { WALLPAPER_ITEMS } from '../data/wallpapers';

interface WallpaperPortalProps {
  onBack: () => void;
}

const MOBILE_BREAKPOINT = 640;
type DeviceFilter = 'All' | 'PC' | 'Android';

export function WallpaperPortal({ onBack }: WallpaperPortalProps) {
  const [deviceFilter, setDeviceFilter] = useState<DeviceFilter>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth <= MOBILE_BREAKPOINT;
    }
    return false;
  });

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= MOBILE_BREAKPOINT);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredItems = WALLPAPER_ITEMS.filter((item) => {
    const matchesDevice = deviceFilter === 'All' || item.deviceType === deviceFilter;
    const matchesSearch =
      normalizedSearch.length === 0 ||
      item.title.toLowerCase().includes(normalizedSearch) ||
      item.downloadFilename.toLowerCase().includes(normalizedSearch);

    return matchesDevice && matchesSearch;
  });

  const gridColumns = isMobile ? 2 : 4;

  return (
    <section className="wallpaper-portal" aria-label="Wallpaper Portal">
      <header className="portal-header">
        <h1 className="portal-title">Wallpaper Gallery</h1>
      </header>

      <div className="portal-content">
        <div className="wallpaper-device-filters" aria-label="Filter wallpapers by device">
          {(['All', 'PC', 'Android'] as const).map((device) => (
            <button
              key={device}
              type="button"
              className={`category-pill ${deviceFilter === device ? 'category-pill--active' : ''}`}
              onClick={() => setDeviceFilter(device)}
              aria-pressed={deviceFilter === device}
            >
              {device}
            </button>
          ))}
        </div>

        <label className="wallpaper-search">
          <span>Search wallpapers</span>
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search by title or filename..."
          />
        </label>

        <div
          className={`wallpaper-items-grid${isMobile ? ' wallpaper-items-grid--mobile' : ''}`}
          style={{ gridTemplateColumns: `repeat(${gridColumns}, minmax(0, 1fr))` }}
        >
          {filteredItems.map((item) => (
            <article className="wallpaper-item-card" key={item.id}>
              <a
                className="wallpaper-item-preview"
                href={item.imagePath}
                target="_blank"
                rel="noreferrer"
                aria-label={`Preview ${item.title} at full resolution`}
              >
                <img src={item.imagePath} alt={item.title} loading="lazy" decoding="async" />
              </a>
              <div className="wallpaper-item-details">
                <strong>{item.title}</strong>
                <span>
                  {item.resolution}
                  {item.deviceType && ` · ${item.deviceType}`}
                  {item.aspectRatio !== undefined && ` · ${item.aspectRatio}:1`}
                </span>
                <a href={item.imagePath} download={item.downloadFilename}>
                  Download full resolution
                </a>
              </div>
            </article>
          ))}
        </div>

        {/* Empty state */}
        {filteredItems.length === 0 && (
          <div className="portal-empty-state">
            <svg
              viewBox="0 0 24 24"
              width="48"
              height="48"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <circle cx="8.5" cy="10" r="1.5" />
              <path d="m21 16-5-5-4 4-2-2-7 6" />
            </svg>
            <h2>No wallpapers found</h2>
            <p>
              {normalizedSearch
                ? `No wallpapers match "${searchTerm.trim()}".`
                : 'No wallpapers match your criteria.'}
            </p>
          </div>
        )}

        {isMobile && (
          <p className="portal-mobile-count">
            {filteredItems.length} wallpaper{filteredItems.length !== 1 ? 's' : ''} available
          </p>
        )}
      </div>

      {/* Back button - always visible */}
      <footer className="portal-footer">
        <button
          type="button"
          className="back-to-castle-btn"
          onClick={onBack}
          aria-label="Back to Castle"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
            <path d="M10.828 12 15.778 16.95l-1.414 1.414L8 12l6.364-6.364 1.414 1.414z" />
          </svg>
          Back to Castle
        </button>
      </footer>
    </section>
  );
}