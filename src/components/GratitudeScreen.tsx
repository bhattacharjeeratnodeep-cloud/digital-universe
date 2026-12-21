interface GratitudeScreenProps {
  onBeginJourney: () => void;
  isExiting?: boolean;
}

export function GratitudeScreen({ onBeginJourney, isExiting = false }: GratitudeScreenProps) {
  return (
    <main className="screen-stage" aria-label="Gratitude message">
      <section
        className={`screen-panel gratitude-card ${isExiting ? 'screen-panel--exiting' : ''}`}
      >
        <div className="ornament-crest" aria-hidden="true">
          <span className="ornament-line" />
          <span className="ornament-diamond" />
          <span className="ornament-line" />
        </div>

        <h1 className="gratitude-heading">THANK YOU FOR REMEMBERING</h1>

        <div className="gratitude-body">
          <p>
            Thank you for remembering my special day. Your wishes made it more meaningful and brought
            a genuine smile to my face.
          </p>
          <p>I wanted to give something back instead of simply saying thank you.</p>
          <p>
            So, I created a little world filled with surprises, entertainment, imagination, and
            things for you to discover.
          </p>
          <p>This little universe is my way of sharing that happiness with you.</p>
        </div>

        <p className="gratitude-supporting">Take a moment. Explore freely. Enjoy your journey.</p>

        <button type="button" className="celestial-button" onClick={onBeginJourney}>
          BEGIN THE JOURNEY
        </button>
      </section>
    </main>
  );
}
