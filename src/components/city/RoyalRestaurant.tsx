import { useState } from 'react';
import { CityRoomFrame } from './CityRoomFrame';
import type { CityRoomProps } from './types';

const MENU = [
  { id: 'starlight-soup', name: 'Starlight Soup', type: 'Starter', preview: 'A warm saffron broth with tiny herb stars.', icon: '✦' },
  { id: 'garden-risotto', name: 'Moon Garden Risotto', type: 'Main', preview: 'Creamy rice, roasted mushrooms, and thyme.', icon: '❋' },
  { id: 'berry-cake', name: 'Comet Berry Cake', type: 'Dessert', preview: 'Soft vanilla cake with a bright berry trail.', icon: '✧' },
  { id: 'citrus-sparkler', name: 'Citrus Sparkler', type: 'Drink', preview: 'Orange, mint, and a little fizz.', icon: '◉' },
];

export default function RoyalRestaurant({
  onBackToCity,
  onBackToCastle,
  onExitCity,
  discoveries,
  markDiscovered,
  playEffect,
  soundEnabled,
  onToggleSound,
}: CityRoomProps) {
  const [table, setTable] = useState<number | null>(null);
  const [selectedDish, setSelectedDish] = useState(MENU[0]);
  const [ordered, setOrdered] = useState(false);

  const placeOrder = () => {
    setOrdered(true);
    markDiscovered('restaurant-first-order');
    playEffect(true);
  };

  return (
    <CityRoomFrame
      id="royal-restaurant"
      name="ROYAL RESTAURANT"
      tagline="A candlelit dining room with starlight in the windows and room for every traveler."
      onBackToCity={onBackToCity}
      onBackToCastle={onBackToCastle}
      onExitCity={onExitCity}
      soundEnabled={soundEnabled}
      onToggleSound={onToggleSound}
    >
      <div className="restaurant-scene">
        <div className="restaurant-window" aria-hidden="true"><span>✦</span><i /><i /><i /></div>
        <div className="restaurant-pendant" aria-hidden="true"><i /><i /><i /></div>
        <div className="restaurant-tables" aria-label="Choose a table">
          {[1, 2, 3, 4].map((number) => (
            <button
              type="button"
              key={number}
              className={`restaurant-table restaurant-table--${number}${table === number ? ' is-selected' : ''}`}
              aria-pressed={table === number}
              onClick={() => {
                setTable(number);
                markDiscovered('restaurant-table-selected');
                playEffect();
              }}
            >
              <span className="restaurant-table-top">✧</span>
              <span>Table {number}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="city-control-grid">
        <section className="city-feature-card">
          <span className="city-eyebrow">The menu</span>
          <h3>Tonight's table</h3>
          <div className="restaurant-menu-list">
            {MENU.map((dish) => (
              <button
                type="button"
                key={dish.id}
                className={`restaurant-menu-item${selectedDish.id === dish.id ? ' is-selected' : ''}`}
                aria-pressed={selectedDish.id === dish.id}
                onClick={() => {
                  setSelectedDish(dish);
                  setOrdered(false);
                }}
              >
                <span className="restaurant-dish-icon" aria-hidden="true">{dish.icon}</span>
                <span><small>{dish.type}</small><strong>{dish.name}</strong></span>
              </button>
            ))}
          </div>
          <div className="restaurant-dish-preview">
            <span className="city-eyebrow">Preview • {selectedDish.type}</span>
            <p>{selectedDish.preview}</p>
          </div>
          <div className="city-action-row">
            <button type="button" className="city-primary-button" disabled={table === null} onClick={placeOrder}>
              {table === null ? 'Choose a table first' : `Order for table ${table}`}
            </button>
            {ordered && <p className="city-feedback" role="status">{selectedDish.name} is on its way to table {table}.</p>}
          </div>
          {discoveries.has('restaurant-first-order') && <span className="city-discovery-chip">First feast discovered</span>}
        </section>
        <section className="city-feature-card restaurant-note">
          <span className="city-eyebrow">House note</span>
          <h3>Stay for the view.</h3>
          <p>Every table faces the lantern gardens. Choose a seat, explore the menu, and send a virtual order to the kitchen.</p>
          {discoveries.has('restaurant-table-selected') && <span className="city-discovery-chip">A favorite table saved</span>}
        </section>
      </div>
    </CityRoomFrame>
  );
}
