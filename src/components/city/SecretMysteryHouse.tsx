import { useState } from 'react';
import { CityRoomFrame } from './CityRoomFrame';
import type { CityRoomProps } from './types';

const HIDDEN_OBJECTS = [
  { id: 'house-moon-key', name: 'Moon key', clue: 'A silver key rests beneath the crescent.' },
  { id: 'house-paper-star', name: 'Paper star', clue: 'A folded star waits behind the old atlas.' },
  { id: 'house-glass-eye', name: 'Glass eye', clue: 'A tiny blue glint hides in the fireplace.' },
];

export default function SecretMysteryHouse({
  onBackToCity,
  onBackToCastle,
  onExitCity,
  discoveries,
  markDiscovered,
  playEffect,
  soundEnabled,
  onToggleSound,
}: CityRoomProps) {
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const [vaultOpened, setVaultOpened] = useState(discoveries.has('house-hidden-vault'));
  const riddleSolved = discoveries.has('house-riddle-solved');
  const foundCount = HIDDEN_OBJECTS.filter((item) => discoveries.has(item.id)).length;
  const vaultReady = riddleSolved && foundCount === HIDDEN_OBJECTS.length;

  const submitCode = () => {
    if (code.trim().toLowerCase() === 'map') {
      markDiscovered('house-riddle-solved');
      setMessage('Correct. An atlas clicks open and reveals three hidden objects.');
      playEffect(true);
      return;
    }
    setMessage('That code does not fit the clue. Try again.');
    playEffect();
  };

  const findObject = (id: string) => {
    markDiscovered(id);
    playEffect(true);
  };

  const openVault = () => {
    setVaultOpened(true);
    markDiscovered('house-hidden-vault');
    playEffect(true);
  };

  return (
    <CityRoomFrame
      id="secret-mystery-house"
      name="SECRET MYSTERY HOUSE"
      tagline="A quiet house of locked rooms, hidden objects, and clues left by an unknown host."
      onBackToCity={onBackToCity}
      onBackToCastle={onBackToCastle}
      onExitCity={onExitCity}
      soundEnabled={soundEnabled}
      onToggleSound={onToggleSound}
    >
      <div className="mystery-house-layout">
        <section className="city-feature-card mystery-riddle-card">
          <span className="city-eyebrow">The library door • Riddle 01</span>
          <h3>Find the word that opens the atlas.</h3>
          <p>“I have cities but no houses, forests but no trees, and water but no fish. What am I?”</p>
          <div className="city-action-row">
            <label className="city-code-field">
              <span className="sr-only">Enter the secret code</span>
              <input value={code} onChange={(event) => setCode(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') submitCode(); }} placeholder="Enter the answer" />
            </label>
            <button type="button" className="city-primary-button" onClick={submitCode}>Unlock atlas</button>
          </div>
          {message && <p className="city-feedback" role="status">{message}</p>}
          {riddleSolved && <span className="city-discovery-chip">Atlas unlocked</span>}
        </section>

        <section className={`city-feature-card hidden-object-room${riddleSolved ? ' is-unlocked' : ''}`}>
          <div className="city-section-heading">
            <div><span className="city-eyebrow">Hidden-object room</span><h3>{riddleSolved ? 'Search the study' : 'The study is sealed'}</h3></div>
            <span className="city-score-chip">{foundCount}/{HIDDEN_OBJECTS.length} found</span>
          </div>
          {!riddleSolved ? (
            <p>Solve the atlas riddle to reveal the room and its secret objects.</p>
          ) : (
            <>
              <div className="hidden-object-scene">
                <span className="hidden-object-shelf" aria-hidden="true" />
                {HIDDEN_OBJECTS.map((item, index) => (
                  <button
                    type="button"
                    key={item.id}
                    className={`hidden-object-target hidden-object-target--${index + 1}${discoveries.has(item.id) ? ' is-found' : ''}`}
                    onClick={() => findObject(item.id)}
                    disabled={discoveries.has(item.id)}
                    aria-label={`Find ${item.name}: ${item.clue}`}
                  >
                    {discoveries.has(item.id) ? '✓' : '?'}
                  </button>
                ))}
              </div>
              <div className="hidden-object-clues">
                {HIDDEN_OBJECTS.map((item) => <p key={item.id}>{discoveries.has(item.id) ? `Found: ${item.name}` : `Clue: ${item.clue}`}</p>)}
              </div>
            </>
          )}
        </section>

        <section className={`city-feature-card mystery-vault${vaultOpened ? ' is-open' : ''}`}>
          <span className="city-eyebrow">The last door</span>
          <h3>{vaultOpened ? 'A keepsake from the city' : 'The hidden vault'}</h3>
          <p>{vaultOpened ? 'Inside is a brass compass engraved: “The best discoveries are the ones you share.”' : 'The vault opens after the atlas is solved and all three objects are found.'}</p>
          {vaultReady && !vaultOpened && <button type="button" className="city-primary-button" onClick={openVault}>Unlock the hidden vault</button>}
          {vaultOpened && <span className="city-discovery-chip">Secret keepsake discovered</span>}
        </section>
      </div>
    </CityRoomFrame>
  );
}
