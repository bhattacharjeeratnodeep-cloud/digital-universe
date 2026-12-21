interface InvitationScreenProps {
  onEnter: () => void;
  isExiting?: boolean;
}

export function InvitationScreen({ onEnter, isExiting = false }: InvitationScreenProps) {
  return (
    <main className="screen-stage" aria-label="Invitation">
      <section className={`screen-panel ${isExiting ? 'screen-panel--exiting' : ''}`}>
        <div className="ornament-crest" aria-hidden="true">
          <span className="ornament-line" />
          <span className="ornament-diamond" />
          <span className="ornament-line" />
        </div>

        <h1 className="invitation-title">YOU&apos;RE INVITED</h1>

        <p className="invitation-quote">
          &ldquo;A little surprise awaits you beyond this moment.&rdquo;
        </p>

        <button type="button" className="celestial-button" onClick={onEnter}>
          ENTER
        </button>
      </section>
    </main>
  );
}
