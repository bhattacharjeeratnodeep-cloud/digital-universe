import { useState, type FormEvent } from 'react';

interface FarewellChamberProps {
  onCreateGreeting: () => void;
  onReturnHome: () => void;
  onExploreAgain: () => void;
}

interface VisitorFeedback {
  createdAt: number;
  rating: number | null;
  favourite: string;
  enjoyed: string;
  suggestions: string;
  message: string;
}

const FEEDBACK_KEY = 'ratnos-universe-local-journey-feedback';

const FAREWELL_PARAGRAPHS = [
  'Before you leave, I just want to say thank you.',
  'Thank you for spending your precious time exploring my little universe. Every click, every discovery and every moment you spent here means something to me.',
  'I created this world with imagination, creativity and a little happiness, hoping it would bring a smile to your face.',
  'I hope you enjoyed your journey.',
  'Until we meet again, take care, keep smiling and keep creating beautiful memories.',
];

export function FarewellChamber({
  onCreateGreeting,
  onReturnHome,
  onExploreAgain,
}: FarewellChamberProps) {
  const [rating, setRating] = useState<number | null>(null);
  const [favourite, setFavourite] = useState('');
  const [enjoyed, setEnjoyed] = useState('');
  const [suggestions, setSuggestions] = useState('');
  const [message, setMessage] = useState('');
  const [feedbackStatus, setFeedbackStatus] = useState('');
  const [closeNotice, setCloseNotice] = useState('');

  const handleCloseWebsite = () => {
    setCloseNotice('Thank you for visiting. You can now close this website tab.');
    window.close();
  };

  const saveFeedback = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const feedback: VisitorFeedback = {
      createdAt: Date.now(),
      rating,
      favourite,
      enjoyed: enjoyed.trim(),
      suggestions: suggestions.trim(),
      message: message.trim(),
    };

    if (
      feedback.rating === null &&
      !feedback.favourite &&
      !feedback.enjoyed &&
      !feedback.suggestions &&
      !feedback.message
    ) {
      setFeedbackStatus('Add anything you would like to share before saving.');
      return;
    }

    try {
      const saved = window.localStorage.getItem(FEEDBACK_KEY);
      const entries: VisitorFeedback[] = saved ? JSON.parse(saved) as VisitorFeedback[] : [];
      if (!Array.isArray(entries)) {
        throw new Error('Saved feedback has an invalid format.');
      }
      window.localStorage.setItem(FEEDBACK_KEY, JSON.stringify([...entries.slice(-49), feedback]));
      setFeedbackStatus('Saved on this device only. This feedback has not been sent to the creator.');
    } catch (error) {
      console.error('Unable to save Mystery City feedback locally.', error);
      setFeedbackStatus('Feedback could not be saved in this browser. It has not been sent.');
    }
  };

  const clearSavedFeedback = () => {
    try {
      window.localStorage.removeItem(FEEDBACK_KEY);
      setFeedbackStatus('Saved feedback was cleared from this device.');
    } catch (error) {
      console.error('Unable to clear Mystery City feedback locally.', error);
      setFeedbackStatus('Saved feedback could not be cleared in this browser.');
    }
  };

  return (
    <section className="portal-view farewell-chamber" aria-label="The Farewell Chamber">
      <div className="farewell-particles" aria-hidden="true">
        {Array.from({ length: 12 }, (_, index) => <i key={index} />)}
      </div>

      <header className="farewell-heading">
        <span className="city-eyebrow">A final little moment</span>
        <h1>THE FAREWELL CHAMBER</h1>
        <p>A little memory to take with you.</p>
      </header>

      <article className="farewell-letter" aria-label="A thank-you message from the creator">
        <div className="farewell-letter-ornament" aria-hidden="true">✦</div>
        {FAREWELL_PARAGRAPHS.map((paragraph, index) => (
          <p key={paragraph} style={{ animationDelay: `${index * 100}ms` }}>
            {paragraph}
          </p>
        ))}
        <p className="farewell-signature">
          With love,<br />
          <strong>Ratno</strong>
        </p>
      </article>

      <section className="farewell-gift-card">
        <div>
          <span className="city-eyebrow">A keepsake made by you</span>
          <h2>CREATE A LITTLE GIFT</h2>
          <p>Make something special for someone special.</p>
        </div>
        <button type="button" className="farewell-button farewell-button--gold" onClick={onCreateGreeting}>
          Open the Greeting Card Studio
        </button>
      </section>

      <section className="farewell-feedback" aria-labelledby="farewell-feedback-title">
        <span className="city-eyebrow">Your thoughts are optional</span>
        <h2 id="farewell-feedback-title">HOW WAS YOUR JOURNEY?</h2>
        <p className="farewell-feedback-note">
          You can leave a little feedback without sharing personal details. It stays on this device and is not sent to Ratno.
        </p>
        <form onSubmit={saveFeedback}>
          <fieldset className="farewell-rating-field">
            <legend>Overall experience rating</legend>
            <div className="farewell-rating-stars" role="group" aria-label="Overall experience rating, 1 to 5 stars">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  type="button"
                  key={value}
                  aria-label={`${value} star${value === 1 ? '' : 's'}`}
                  aria-pressed={rating === value}
                  className={rating !== null && value <= rating ? 'is-selected' : ''}
                  onClick={() => setRating(value)}
                >
                  ★
                </button>
              ))}
            </div>
          </fieldset>

          <label className="farewell-feedback-field">
            <span>Favourite experience or destination</span>
            <select value={favourite} onChange={(event) => setFavourite(event.target.value)}>
              <option value="">Choose if you like</option>
              <option>The Mystery City</option>
              <option>The Midnight Pub</option>
              <option>Neon Disco</option>
              <option>Royal Restaurant</option>
              <option>Grand Cinema</option>
              <option>Arcade Boulevard</option>
              <option>Secret Mystery House</option>
              <option>Greeting Card Studio</option>
              <option>Another part of the universe</option>
            </select>
          </label>

          <label className="farewell-feedback-field">
            <span>What did you enjoy most?</span>
            <textarea value={enjoyed} onChange={(event) => setEnjoyed(event.target.value)} maxLength={500} rows={3} />
          </label>
          <label className="farewell-feedback-field">
            <span>Suggestions for improvement</span>
            <textarea value={suggestions} onChange={(event) => setSuggestions(event.target.value)} maxLength={500} rows={3} />
          </label>
          <label className="farewell-feedback-field">
            <span>Optional short message for the creator</span>
            <textarea value={message} onChange={(event) => setMessage(event.target.value)} maxLength={300} rows={2} />
          </label>
          <div className="farewell-feedback-actions">
            <button type="submit" className="farewell-button">Save feedback on this device</button>
            <button type="button" className="farewell-button" onClick={clearSavedFeedback}>
              Clear saved feedback
            </button>
            {feedbackStatus && <p role="status">{feedbackStatus}</p>}
          </div>
        </form>
      </section>

      <nav className="farewell-navigation" aria-label="Farewell navigation">
        <button type="button" className="farewell-button farewell-button--gold" onClick={onCreateGreeting}>CREATE A GREETING</button>
        <button type="button" className="farewell-button" onClick={onReturnHome}>RETURN TO HOMEPAGE</button>
        <button type="button" className="farewell-button" onClick={onExploreAgain}>EXPLORE AGAIN</button>
        <button type="button" className="farewell-button" onClick={handleCloseWebsite}>CLOSE THE WEBSITE</button>
      </nav>
      {closeNotice && <p className="farewell-close-notice" role="status">{closeNotice}</p>}
    </section>
  );
}
