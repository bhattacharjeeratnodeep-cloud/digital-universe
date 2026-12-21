import { useEffect, useRef, useState } from 'react';
import { GameAudioEngine } from '../audio/GameAudioEngine';
import {
  DIGITAL_TREASURES,
  TREASURE_CATEGORIES,
  type TreasureCategory,
  type TreasureItem,
} from '../data/treasures';
import { GreetingCardCreator } from './GreetingCardCreator';

interface GiftChamberProps {
  onBack: () => void;
}

export function GiftChamber({ onBack }: GiftChamberProps) {
  const [activeCategory, setActiveCategory] = useState<TreasureCategory>('All');
  const [selectedTreasure, setSelectedTreasure] = useState<TreasureItem | null>(null);
  const [showCardCreator, setShowCardCreator] = useState(false);
  const [revealedHidden, setRevealedHidden] = useState<Record<string, boolean>>({});
  const [puzzleAnswers, setPuzzleAnswers] = useState<Record<string, number>>({});
  const [sfxEnabled, setSfxEnabled] = useState(true);

  const sfxRef = useRef<GameAudioEngine | null>(null);

  useEffect(
    () => () => {
      sfxRef.current?.destroy();
      sfxRef.current = null;
    },
    []
  );

  const playChime = (type: 'click' | 'catch' | 'miss') => {
    if (!sfxEnabled) return;
    if (!sfxRef.current) {
      const engine = new GameAudioEngine();
      engine.setMusicEnabled(false);
      engine.setVolume(0.45);
      sfxRef.current = engine;
    }
    sfxRef.current.playSfx(type);
  };

  const filteredTreasures =
    activeCategory === 'All'
      ? DIGITAL_TREASURES
      : DIGITAL_TREASURES.filter((item) => item.category === activeCategory);

  const handleOpenTreasure = (item: TreasureItem) => {
    setSelectedTreasure(item);
    playChime('click');
  };

  const handleCloseReveal = () => {
    setSelectedTreasure(null);
    playChime('click');
  };

  const handleUnlockHidden = (id: string) => {
    setRevealedHidden((prev) => ({ ...prev, [id]: true }));
    playChime('catch');
  };

  const handlePuzzleAnswer = (item: TreasureItem, index: number) => {
    setPuzzleAnswers((prev) => ({ ...prev, [item.id]: index }));
    playChime(index === item.puzzle?.correctIndex ? 'catch' : 'miss');
  };

  if (showCardCreator) {
    return <GreetingCardCreator onBack={() => setShowCardCreator(false)} />;
  }

  if (selectedTreasure) {
    const isLockedHidden =
      selectedTreasure.isHidden && !revealedHidden[selectedTreasure.id];
    const selectedOption = puzzleAnswers[selectedTreasure.id];
    const isPuzzleSolved =
      selectedTreasure.puzzle !== undefined &&
      selectedOption === selectedTreasure.puzzle.correctIndex;

    return (
      <section className="portal-view" aria-label={selectedTreasure.title}>
        <button type="button" className="back-to-castle-btn" onClick={handleCloseReveal}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
            <path d="M10.828 12 15.778 16.95l-1.414 1.414L8 12l6.364-6.364 1.414 1.414z" />
          </svg>
          Back to Collection
        </button>

        <article className="portal-chamber-panel treasure-reveal-card">
          <div
            className="treasure-reveal-artwork"
            style={{ background: selectedTreasure.gradient }}
          >
            {selectedTreasure.downloadUrl ? (
              <img
                src={selectedTreasure.downloadUrl}
                alt={selectedTreasure.title}
                className="treasure-reveal-img"
                decoding="async"
              />
            ) : (
              <div className="treasure-reveal-emblem" style={{ color: selectedTreasure.accent }}>
                <span className="treasure-reveal-num">
                  #{String(selectedTreasure.number).padStart(2, '0')}
                </span>
                <svg
                  viewBox="0 0 24 24"
                  width="36"
                  height="36"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  aria-hidden="true"
                >
                  <path d="M12 2l2.6 6.2L21 9l-4.8 4.4L17.4 20 12 16.6 6.6 20l1.2-6.6L3 9l6.4-.8L12 2z" />
                </svg>
              </div>
            )}
          </div>

          <div className="treasure-reveal-content">
            <span className="chamber-eyebrow">{selectedTreasure.category}</span>
            <h1 className="chamber-heading">{selectedTreasure.title}</h1>
            <p className="treasure-reveal-subtitle">{selectedTreasure.subtitle}</p>

            {isLockedHidden ? (
              <div className="treasure-hidden-box">
                <p className="chamber-subcard-desc">{selectedTreasure.secretClue}</p>
                <button
                  type="button"
                  className="chamber-action-btn chamber-action-btn--gold"
                  onClick={() => handleUnlockHidden(selectedTreasure.id)}
                >
                  Break Seal &amp; Reveal
                </button>
              </div>
            ) : (
              <>
                <p className="treasure-reveal-message">{selectedTreasure.message}</p>

                {selectedTreasure.puzzle && (
                  <div className="treasure-puzzle-box">
                    <p className="treasure-puzzle-q">{selectedTreasure.puzzle.question}</p>
                    <div className="treasure-puzzle-options">
                      {selectedTreasure.puzzle.options.map((option, idx) => {
                        const chosen = selectedOption === idx;
                        const correct =
                          chosen && idx === selectedTreasure.puzzle?.correctIndex;
                        const wrong =
                          chosen && idx !== selectedTreasure.puzzle?.correctIndex;
                        return (
                          <button
                            key={option}
                            type="button"
                            className={`game-chip-btn ${correct ? 'puzzle-opt--correct' : ''} ${
                              wrong ? 'puzzle-opt--wrong' : ''
                            }`}
                            onClick={() => handlePuzzleAnswer(selectedTreasure, idx)}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                    {isPuzzleSolved && (
                      <p className="treasure-puzzle-success" role="status">
                        {selectedTreasure.puzzle.successText}
                      </p>
                    )}
                    {selectedOption !== undefined && !isPuzzleSolved && (
                      <p className="treasure-puzzle-retry" role="status">
                        Not quite—try another answer!
                      </p>
                    )}
                  </div>
                )}

                {selectedTreasure.downloadUrl && (
                  <a
                    href={selectedTreasure.downloadUrl}
                    download={selectedTreasure.downloadFilename}
                    className="chamber-action-btn chamber-action-btn--gold"
                    onClick={() => playChime('catch')}
                  >
                    Download Wallpaper
                  </a>
                )}
              </>
            )}
          </div>
        </article>
      </section>
    );
  }

  return (
    <section className="portal-view" aria-label="The Gift Chamber">
      <div className="game-topbar">
        <button type="button" className="back-to-castle-btn" onClick={onBack}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
            <path d="M10.828 12 15.778 16.95l-1.414 1.414L8 12l6.364-6.364 1.414 1.414z" />
          </svg>
          Back to Gifts &amp; Games
        </button>

        <button
          type="button"
          className={`game-chip-btn ${sfxEnabled ? 'game-chip-btn--on' : ''}`}
          aria-pressed={sfxEnabled}
          onClick={() => setSfxEnabled((prev) => !prev)}
        >
          Chimes: {sfxEnabled ? 'On' : 'Off'}
        </button>
      </div>

      <div className="portal-chamber-panel">
        <span className="chamber-eyebrow">22 Digital Treasures • Castle BGM Continues</span>
        <div className="game-header-row">
          <div>
            <h1 className="chamber-heading">THE GIFT CHAMBER</h1>
            <p className="chamber-intro">Every little surprise holds a little happiness.</p>
          </div>
          <button
            type="button"
            className="chamber-action-btn chamber-action-btn--gold"
            onClick={() => {
              playChime('click');
              setShowCardCreator(true);
            }}
          >
            Open Card Creator (12 Designs)
          </button>
        </div>

        <div className="category-pill-row" role="tablist" aria-label="Treasure categories">
          {TREASURE_CATEGORIES.map((category) => {
            const active = category === activeCategory;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                className={`category-pill ${active ? 'category-pill--active' : ''}`}
                onClick={() => {
                  setActiveCategory(category);
                  playChime('click');
                }}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="treasures-grid">
          {filteredTreasures.map((item) => (
            <button
              key={item.id}
              type="button"
              className="treasure-card"
              onClick={() => handleOpenTreasure(item)}
            >
              <div
                className="treasure-card-thumb"
                style={{ background: item.gradient }}
                aria-hidden="true"
              >
                {item.downloadUrl ? (
                  <img src={item.downloadUrl} alt="" className="treasure-card-img" loading="lazy" />
                ) : (
                  <span className="treasure-card-num" style={{ color: item.accent }}>
                    #{String(item.number).padStart(2, '0')}
                  </span>
                )}
              </div>
              <div className="treasure-card-body">
                <span className="treasure-card-cat">{item.category}</span>
                <h2 className="treasure-card-title">{item.title}</h2>
                <p className="treasure-card-sub">{item.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
