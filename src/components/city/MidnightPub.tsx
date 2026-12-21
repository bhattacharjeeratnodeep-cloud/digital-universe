import { useState } from 'react';
import { CityRoomFrame } from './CityRoomFrame';
import type { CityRoomProps } from './types';

const MENU = [
  { name: 'Moonlit Berry Fizz', description: 'Blackberry, lime, and sparkling water', price: '8' },
  { name: 'Cinder-Cocoa', description: 'Dark chocolate with a cinnamon glow', price: '7' },
  { name: 'Lantern Fries', description: 'Crisp potatoes with rosemary salt', price: '6' },
  { name: 'Midnight Toastie', description: 'Melted cheese, herbs, and warm bread', price: '9' },
];

export default function MidnightPub({
  onBackToCity,
  onBackToCastle,
  onExitCity,
  discoveries,
  markDiscovered,
  playEffect,
  soundEnabled,
  onToggleSound,
}: CityRoomProps) {
  const [selectedItem, setSelectedItem] = useState(MENU[0].name);
  const [servedItem, setServedItem] = useState<string | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);

  const serveOrder = () => {
    setServedItem(selectedItem);
    markDiscovered('pub-first-order');
    playEffect(true);
  };

  const solveRiddle = (choice: string) => {
    setAnswer(choice);
    if (choice === 'A coin') {
      markDiscovered('pub-coin-riddle');
      playEffect(true);
    } else {
      playEffect();
    }
  };

  return (
    <CityRoomFrame
      id="midnight-pub"
      name="THE MIDNIGHT PUB"
      tagline="Warm timber, low lanterns, and a bartender who knows every local legend."
      onBackToCity={onBackToCity}
      onBackToCastle={onBackToCastle}
      onExitCity={onExitCity}
      soundEnabled={soundEnabled}
      onToggleSound={onToggleSound}
    >
      <div className="city-pub-layout">
        <section className="city-feature-card city-pub-bar">
          <div className="pub-bartender" aria-label="The bartender waves hello" role="img">
            <span className="pub-bartender-head">●</span>
            <span className="pub-bartender-body">▰</span>
          </div>
          <div>
            <span className="city-eyebrow">Behind the bar</span>
            <h3>Welcome, traveler.</h3>
            <p>
              “Long night out there? Pick something from the board. First round is on the house.”
            </p>
          </div>
          <div className="pub-lanterns" aria-hidden="true"><i /><i /><i /></div>
        </section>

        <section className="city-feature-card">
          <div className="city-section-heading">
            <div>
              <span className="city-eyebrow">Food & drink</span>
              <h3>The lantern menu</h3>
            </div>
            <span className="city-small-note">No real purchase • Just for fun</span>
          </div>
          <div className="city-menu-list">
            {MENU.map((item) => (
              <button
                type="button"
                key={item.name}
                className={`city-menu-item${selectedItem === item.name ? ' is-selected' : ''}`}
                onClick={() => {
                  setSelectedItem(item.name);
                  playEffect();
                }}
                aria-pressed={selectedItem === item.name}
              >
                <span><strong>{item.name}</strong><small>{item.description}</small></span>
                <b>{item.price} ✦</b>
              </button>
            ))}
          </div>
          <div className="city-action-row">
            <button type="button" className="city-primary-button" onClick={serveOrder}>Order selected item</button>
            {servedItem && <p className="city-feedback" role="status">The bartender serves your {servedItem}. Enjoy the glow.</p>}
          </div>
        </section>

        <section className="city-feature-card city-riddle-card">
          <span className="city-eyebrow">A quiet challenge</span>
          <h3>The bartender's riddle</h3>
          <p>“I have a head and a tail, but no body. What am I?”</p>
          <div className="city-choice-row">
            {['A coin', 'A comet', 'A candle'].map((choice) => (
              <button type="button" className="city-choice-button" key={choice} onClick={() => solveRiddle(choice)}>
                {choice}
              </button>
            ))}
          </div>
          {answer && (
            <p className="city-feedback" role="status">
              {answer === 'A coin'
                ? 'Correct — the bartender slides you a tiny brass token.'
                : 'Not quite. Listen to the wording and try again.'}
            </p>
          )}
          {discoveries.has('pub-coin-riddle') && <span className="city-discovery-chip">Brass token discovered</span>}
        </section>
      </div>
    </CityRoomFrame>
  );
}
