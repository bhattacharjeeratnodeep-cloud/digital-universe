import { useState, useMemo, useEffect, useCallback } from 'react';
import { assetUrl } from '../utils/assets';

export type WallpaperCategory =
  | 'Nature & Landscapes'
  | 'Anime & Fantasy'
  | 'Gaming'
  | 'Cars & Supercars'
  | 'Space & Galaxy'
  | 'Minimal & Aesthetic'
  | 'Technology & Cyberpunk';

export const WALLPAPER_CATEGORIES: readonly WallpaperCategory[] = [
  'Nature & Landscapes',
  'Anime & Fantasy',
  'Gaming',
  'Cars & Supercars',
  'Space & Galaxy',
  'Minimal & Aesthetic',
  'Technology & Cyberpunk',
];

export interface WallpaperItem {
  id: string;
  title: string;
  category: WallpaperCategory;
  imagePath: string;
  resolution: string;
  orientation: 'portrait' | 'landscape' | 'square';
  downloadFilename: string;
}

const wallpaperItems: readonly WallpaperItem[] = [
  // Nature & Landscapes (3)
  {
    id: 'wp-1',
    title: 'Mountain Dawn',
    category: 'Nature & Landscapes',
    imagePath: '/wallpapers/nature/mountain-dawn.jpg',
    resolution: '1920x1080',
    orientation: 'landscape',
    downloadFilename: 'mountain-dawn.jpg',
  },
  {
    id: 'wp-2',
    title: 'Forest Mist',
    category: 'Nature & Landscapes',
    imagePath: '/wallpapers/nature/forest-mist.jpg',
    resolution: '2560x1440',
    orientation: 'landscape',
    downloadFilename: 'forest-mist.jpg',
  },
  {
    id: 'wp-3',
    title: 'Ocean Sunset',
    category: 'Nature & Landscapes',
    imagePath: '/wallpapers/nature/ocean-sunset.jpg',
    resolution: '1920x1080',
    orientation: 'landscape',
    downloadFilename: 'ocean-sunset.jpg',
  },

  // Anime & Fantasy (3)
  {
    id: 'wp-4',
    title: 'Celestial Princess',
    category: 'Anime & Fantasy',
    imagePath: '/wallpapers/anime/celestial-princess.jpg',
    resolution: '1920x1080',
    orientation: 'portrait',
    downloadFilename: 'celestial-princess.jpg',
  },
  {
    id: 'wp-5',
    title: 'Neon Samurai',
    category: 'Anime & Fantasy',
    imagePath: '/wallpapers/anime/neon-samurai.jpg',
    resolution: '2560x1440',
    orientation: 'portrait',
    downloadFilename: 'neon-samurai.jpg',
  },
  {
    id: 'wp-6',
    title: 'Mystic Forest',
    category: 'Anime & Fantasy',
    imagePath: '/wallpapers/anime/mystic-forest.jpg',
    resolution: '1920x1080',
    orientation: 'landscape',
    downloadFilename: 'mystic-forest.jpg',
  },

  // Gaming (3)
  {
    id: 'wp-7',
    title: 'Victory Royale',
    category: 'Gaming',
    imagePath: '/wallpapers/gaming/victory-royale.jpg',
    resolution: '2560x1440',
    orientation: 'landscape',
    downloadFilename: 'victory-royale.jpg',
  },
  {
    id: 'wp-8',
    title: 'Pixel Adventure',
    category: 'Gaming',
    imagePath: '/wallpapers/gaming/pixel-adventure.jpg',
    resolution: '1920x1080',
    orientation: 'landscape',
    downloadFilename: 'pixel-adventure.jpg',
  },
  {
    id: 'wp-9',
    title: 'Mech Warrior',
    category: 'Gaming',
    imagePath: '/wallpapers/gaming/mech-warrior.jpg',
    resolution: '1920x1080',
    orientation: 'portrait',
    downloadFilename: 'mech-warrior.jpg',
  },

  // Cars & Supercars (3)
  {
    id: 'wp-10',
    title: 'Red Supercar',
    category: 'Cars & Supercars',
    imagePath: '/wallpapers/cars/red-supercar.jpg',
    resolution: '2560x1440',
    orientation: 'landscape',
    downloadFilename: 'red-supercar.jpg',
  },
  {
    id: 'wp-11',
    title: 'Classic Touring',
    category: 'Cars & Supercars',
    imagePath: '/wallpapers/cars/classic-touring.jpg',
    resolution: '1920x1080',
    orientation: 'landscape',
    downloadFilename: 'classic-touring.jpg',
  },
  {
    id: 'wp-12',
    title: 'Night Racer',
    category: 'Cars & Supercars',
    imagePath: '/wallpapers/cars/night-racer.jpg',
    resolution: '1920x1080',
    orientation: 'portrait',
    downloadFilename: 'night-racer.jpg',
  },

  // Space & Galaxy (3)
  {
    id: 'wp-13',
    title: 'Deep Space',
    category: 'Space & Galaxy',
    imagePath: '/wallpapers/space/deep-space.jpg',
    resolution: '2560x1440',
    orientation: 'landscape',
    downloadFilename: 'deep-space.jpg',
  },
  {
    id: 'wp-14',
    title: 'Nebula Bloom',
    category: 'Space & Galaxy',
    imagePath: '/wallpapers/space/nebula-bloom.jpg',
    resolution: '1920x1080',
    orientation: 'portrait',
    downloadFilename: 'nebula-bloom.jpg',
  },
  {
    id: 'wp-15',
    title: 'Galactic Rim',
    category: 'Space & Galaxy',
    imagePath: '/wallpapers/space/galactic-rim.jpg',
    resolution: '1920x1080',
    orientation: 'landscape',
    downloadFilename: 'galactic-rim.jpg',
  },

  // Minimal & Aesthetic (3)
  {
    id: 'wp-16',
    title: 'Clean Minimal',
    category: 'Minimal & Aesthetic',
    imagePath: '/wallpapers/minimal/clean-minimal.jpg',
    resolution: '1920x1080',
    orientation: 'landscape',
    downloadFilename: 'clean-minimal.jpg',
  },
  {
    id: 'wp-17',
    title: 'Pastel Dreams',
    category: 'Minimal & Aesthetic',
    imagePath: '/wallpapers/minimal/pastel-dreams.jpg',
    resolution: '2560x1440',
    orientation: 'portrait',
    downloadFilename: 'pastel-dreams.jpg',
  },
  {
    id: 'wp-18',
    title: 'Typography Grid',
    category: 'Minimal & Aesthetic',
    imagePath: '/wallpapers/minimal/typography-grid.jpg',
    resolution: '1920x1080',
    orientation: 'landscape',
    downloadFilename: 'typography-grid.jpg',
  },

  // Technology & Cyberpunk (3)
  {
    id: 'wp-19',
    title: 'Cyberpunk City',
    category: 'Technology & Cyberpunk',
    imagePath: '/wallpapers/technology/cyberpunk-city.jpg',
    resolution: '2560x1440',
    orientation: 'landscape',
    downloadFilename: 'cyberpunk-city.jpg',
  },
  {
    id: 'wp-20',
    title: 'Neon Grid',
    category: 'Technology & Cyberpunk',
    imagePath: '/wallpapers/technology/neon-grid.jpg',
    resolution: '1920x1080',
    orientation: 'portrait',
    downloadFilename: 'neon-grid.jpg',
  },
  {
    id: 'wp-21',
    title: 'AI Interface',
    category: 'Technology & Cyberpunk',
    imagePath: '/wallpapers/technology/ai-interface.jpg',
    resolution: '1920x1080',
    orientation: 'landscape',
    downloadFilename: 'ai-interface.jpg',
  },
];

export const WALLPAPER_ITEMS: readonly WallpaperItem[] = wallpaperItems.map((item) => ({
  ...item,
  imagePath: assetUrl(item.imagePath),
}));

// Mobile vs desktop breakpoints
const MOBILE_BREAKPOINT = 640; // matches index.css max-width: 640px


const getFilteredItems = (
  items: readonly WallpaperItem[],
  category: WallpaperCategory | 'All',
  searchTerm: string
): readonly WallpaperItem[] => {
  return items.filter((item) => {
    const matchesCategory = category === 'All' || item.category === category;
    const matchesSearch =
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.downloadFilename.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });
};

const getGridColumns = (isMobile: boolean): number => {
  if (isMobile) return 2;
  return 4;
};

export function WallpaperGallery({
  onBack,
  initialCategory,
  initialSearch,
}: {
  onBack: () => void;
  initialCategory?: WallpaperCategory;
  initialSearch?: string;
}) {
  const [category, setCategory] = useState<WallpaperCategory | 'All'>(
    initialCategory ?? 'All'
  );
  const [searchTerm, setSearchTerm] = useState(initialSearch ?? '');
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

  const filteredItems = useMemo(
    () => getFilteredItems(WALLPAPER_ITEMS, category, searchTerm),
    [category, searchTerm]
  );

  const gridColumns = getGridColumns(isMobile);

  const handleCategoryChange = useCallback(
    (cat: WallpaperCategory | 'All') => {
      setCategory(cat);
      setSearchTerm(''); // clear search when changing category
    },
    []
  );

  const handleSearchChange = useCallback(
    (term: string) => {
      setSearchTerm(term);
    },
    []
  );

  const handleDownload = useCallback(
    (filename: string) => {
      const url = `/wallpapers/${filename}`;
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    []
  );

  const isInitialCategory = category !== 'All' ? category === initialCategory : true;

  return (
    <section className="wallpaper-gallery" aria-label="Wallpaper Gallery">
      <div className="gallery-toolbar">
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

        <div className="category-filters">
          <button
            type="button"
            className={`category-pill ${category === 'All' ? 'category-pill--active' : ''}`}
            onClick={() => handleCategoryChange('All')}
            role="tab"
            aria-selected={category === 'All'}
          >
            All
          </button>
          {WALLPAPER_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`category-pill ${category === cat ? 'category-pill--active' : ''}`}
              onClick={() => handleCategoryChange(cat)}
              role="tab"
              aria-selected={category === cat}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="search-wrapper">
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="text"
            className="search-input"
            placeholder="Search wallpapers..."
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            aria-label="Search wallpapers"
          />
        </div>
      </div>

      <div className="gallery-grid" style={{ gridTemplateColumns: `repeat(${gridColumns}, 1fr)` }}>
        {filteredItems.length === 0 && !isInitialCategory ? (
          // Empty state for current category with no items
          <div
            className="gallery-empty-state"
            role="tabpanel"
            aria-label={`No wallpapers in ${category} category`}
          >
            <div className="gallery-empty-frame" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                width="32"
                height="32"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
              >
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <circle cx="8.5" cy="10" r="1.5" />
                <path d="m21 16-5-5-4 4-2-2-7 6" />
              </svg>
            </div>
            <h2 className="gallery-empty-title">
              {category === 'All'
                ? 'No wallpapers found'
                : `No wallpapers in ${category}`}</h2>
            <p className="gallery-empty-mood">
              {category === 'All'
                ? 'Try adjusting your search or category filter'
                : `No wallpapers have been uploaded for ${category.toLowerCase()} yet. Uploaded artwork will appear here with full-resolution previews and downloads in the next stage.`}
            </p>
            <p className="gallery-empty-note">
              {category === 'All'
                ? 'No wallpapers found matching your criteria.'
                : ''}
            </p>
          </div>
        ) : null}

        {filteredItems.map((item: WallpaperItem) => (
          <div
            key={item.id}
            className="wallpaper-card"
            style={{
              aspectRatio: item.orientation === 'portrait' ? '2/3' : '16/9',
              borderRadius: '12px',
              overflow: 'hidden',
            }}
          >
            <img
              loading="lazy"
              decoding="async"
              src={item.imagePath}
              alt={item.title}
              className="wallpaper-thumbnail"
              style={{
                width: '100%',
                height: '100%',
                objectFit: item.orientation === 'portrait' ? 'cover' : 'contain',
                objectPosition: 'center',
              }}
              onError={(e) => {
                const target = e.target as HTMLImageElement | null;
                if (target) {
                  target.style.display = 'none';
                }
              }}
            />
            <div className="wallpaper-info">
              <div className="wallpaper-resolution">
                {item.resolution}
              </div>
              <div className="wallpaper-actions">
                <button
                  type="button"
                  className="download-btn"
                  onClick={() => handleDownload(item.downloadFilename)}
                  aria-label={`Download ${item.title}`}
                >
                  DOWNLOAD
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Category item count summary (desktop only) */}
      {!isMobile && filteredItems.length > 0 && (
        <div className="category-count-summary">
          Showing {filteredItems.length} wallpaper{filteredItems.length !== 1 ? 's' : ''}
          {category !== 'All' && ` in ${category}`}
        </div>
      )}

      {/* Mobile category count */}
      {isMobile && filteredItems.length > 0 && (
        <p className="mobile-category-count">
          {filteredItems.length} wallpaper{filteredItems.length !== 1 ? 's' : ''} in {category}
        </p>
      )}
    </section>
  );
}