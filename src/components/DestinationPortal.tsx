import { useEffect, useId, useState, type FocusEvent, type ReactNode } from 'react';

export interface PortalPreviewItem {
  title: string;
  detail: string;
  background?: string;
  imagePath?: string;
}

interface DestinationPortalProps {
  title: string;
  tagline: string;
  badge?: string;
  icon: ReactNode;
  previewItems: readonly PortalPreviewItem[];
  onOpen: () => void;
}

export function DestinationPortal({
  title,
  tagline,
  badge,
  icon,
  previewItems,
  onOpen,
}: DestinationPortalProps) {
  const previewId = useId();
  const [isTouchLayout, setIsTouchLayout] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 720px), (pointer: coarse)').matches
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [isHovering, setIsHovering] = useState(false);
  const [isPreviewPinned, setIsPreviewPinned] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const isPreviewing = isTouchLayout ? isPreviewPinned : isHovering || isPreviewPinned;
  const activePreview = previewItems[currentSlide] ?? previewItems[0];

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 720px), (pointer: coarse)');
    const updateTouchLayout = () => setIsTouchLayout(mediaQuery.matches);
    mediaQuery.addEventListener('change', updateTouchLayout);
    return () => mediaQuery.removeEventListener('change', updateTouchLayout);
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotionPreference = () => setPrefersReducedMotion(mediaQuery.matches);
    mediaQuery.addEventListener('change', updateMotionPreference);
    return () => mediaQuery.removeEventListener('change', updateMotionPreference);
  }, []);

  useEffect(() => {
    if (!isPreviewing || previewItems.length < 2 || prefersReducedMotion) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setCurrentSlide((slide) => (slide + 1) % previewItems.length);
    }, 4200);

    return () => window.clearInterval(intervalId);
  }, [isPreviewing, prefersReducedMotion, previewItems.length]);

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    const nextTarget = event.relatedTarget;
    if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
      setIsHovering(false);
    }
  };

  return (
    <article
      className={`portal-card${isPreviewing ? ' portal-card--previewing' : ''}`}
      onMouseEnter={() => {
        if (!isTouchLayout) setIsHovering(true);
      }}
      onMouseLeave={() => setIsHovering(false)}
      onFocusCapture={() => setIsHovering(true)}
      onBlurCapture={handleBlur}
    >
      <div className="portal-card-top">
        <span className="portal-icon-wrap" aria-hidden="true">
          {icon}
        </span>
        {badge && <span className="portal-badge">{badge}</span>}
      </div>

      <h2 className="portal-title">{title}</h2>
      <p className="portal-tagline">{tagline}</p>

      <div
        id={previewId}
        className="portal-preview-panel"
        hidden={!isPreviewing || !activePreview}
      >
        {activePreview && (
          <div className="portal-preview-frame">
            {activePreview.imagePath ? (
              <img src={activePreview.imagePath} alt="" loading="lazy" decoding="async" />
            ) : (
              <div
                className="portal-preview-artwork"
                style={{
                  background:
                    activePreview.background ??
                    'linear-gradient(145deg, #24203a 0%, #53406b 55%, #10121e 100%)',
                }}
                aria-hidden="true"
              >
                <span className="portal-preview-artwork-mark">✦</span>
              </div>
            )}
            <div className="portal-preview-shade" />
            <div className="portal-preview-caption">
              <span>
                {currentSlide + 1} / {previewItems.length}
              </span>
              <strong>{activePreview.title}</strong>
              <p>{activePreview.detail}</p>
            </div>
          </div>
        )}
      </div>

      <div className="portal-card-actions">
        <button
          type="button"
          className="portal-preview-toggle"
          aria-expanded={isPreviewing}
          aria-controls={previewId}
          onClick={() => setIsPreviewPinned((pinned) => !pinned)}
        >
          {isPreviewPinned ? 'Close preview' : 'Preview'}
        </button>
        <button type="button" className="portal-enter-cue" onClick={onOpen}>
          Explore Portal
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
            <path d="M13.172 12 8.222 7.05l1.414-1.414L16 12l-6.364 6.364-1.414-1.414z" />
          </svg>
        </button>
      </div>
    </article>
  );
}
