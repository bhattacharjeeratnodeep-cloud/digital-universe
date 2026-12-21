import { useState } from 'react';
import { CARD_TEMPLATES, GreetingCardCreator, GreetingCardTemplatePreview } from './GreetingCardCreator';

interface PortalViewProps {
  onBack: () => void;
}

const GREETING_CATEGORIES = [
  {
    id: 'friendship',
    name: 'Friendship',
    summary: 'Warm words celebrating loyalty, shared laughter, and lifelong camaraderie.',
    templateThemes: ['Friendship'],
  },
  {
    id: 'appreciation',
    name: 'Appreciation',
    summary: 'Heartfelt gratitude for kindness, thoughtfulness, and quiet support.',
    templateThemes: ['Appreciation'],
  },
  {
    id: 'happiness',
    name: 'Happiness',
    summary: 'Bright reflections meant to lift your spirit and bring an easy smile.',
    templateThemes: ['Birthday', 'Inspirational'],
  },
  {
    id: 'motivation',
    name: 'Motivation',
    summary: 'Steady encouragement for bold dreams, fresh chapters, and every climb ahead.',
    templateThemes: ['Inspirational'],
  },
  {
    id: 'celebration',
    name: 'Celebration',
    summary: 'Joyful toasts honoring milestones, special days, and moments worth remembering.',
    templateThemes: ['Birthday', 'Congratulations'],
  },
  {
    id: 'good-wishes',
    name: 'Good Wishes',
    summary: 'Sincere blessings for peace, wonder, health, and radiant days to come.',
    templateThemes: ['Inspirational', 'Friendship'],
  },
] as const;

export function GreetingsPortal({ onBack }: PortalViewProps) {
  const [selectedTheme, setSelectedTheme] = useState<string>(GREETING_CATEGORIES[0].id);
  const [selectedTemplateId, setSelectedTemplateId] = useState(CARD_TEMPLATES[0].id);
  const [isCreatingCard, setIsCreatingCard] = useState(false);
  const currentTheme =
    GREETING_CATEGORIES.find((item) => item.id === selectedTheme) ?? GREETING_CATEGORIES[0];
  const visibleTemplates = CARD_TEMPLATES.filter((template) =>
    currentTheme.templateThemes.some((theme) => theme === template.theme)
  );

  if (isCreatingCard) {
    return (
      <GreetingCardCreator
        initialTemplateId={selectedTemplateId}
        backLabel="Back to Greetings"
        onBack={() => setIsCreatingCard(false)}
      />
    );
  }

  return (
    <section className="portal-view" aria-label="Greetings Chamber">
      <button type="button" className="back-to-castle-btn" onClick={onBack}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
          <path d="M10.828 12 15.778 16.95l-1.414 1.414L8 12l6.364-6.364 1.414 1.414z" />
        </svg>
        Back to Castle
      </button>

      <div className="portal-chamber-panel">
        <span className="chamber-eyebrow">Destination III • Chamber Entry</span>
        <h1 className="chamber-heading">GREETINGS</h1>
        <p className="chamber-intro">
          A quiet candlelit hall of letters, wishes, and thoughtful notes organized across six
          meaningful themes.
        </p>

        <div className="chamber-grid chamber-grid--three">
          {GREETING_CATEGORIES.map((category) => {
            const active = category.id === selectedTheme;
            return (
              <button
                key={category.id}
                type="button"
                className={`chamber-subcard chamber-subcard--interactive ${
                  active ? 'chamber-subcard--selected' : ''
                }`}
                onClick={() => setSelectedTheme(category.id)}
                aria-pressed={active}
              >
                <div className="chamber-subcard-head">
                  <h2 className="chamber-subcard-title">{category.name}</h2>
                </div>
                <p className="chamber-subcard-desc">{category.summary}</p>
              </button>
            );
          })}
        </div>

        <section className="greeting-template-section" aria-label={`${currentTheme.name} card designs`}>
          <div className="greeting-template-heading">
            <h2 className="chamber-subcard-title">{currentTheme.name} Card Designs</h2>
            <span>{visibleTemplates.length} designs</span>
          </div>
          <div className="greeting-template-grid">
            {visibleTemplates.map((template) => (
              <button
                key={template.id}
                type="button"
                className="greeting-template-card"
                onClick={() => {
                  setSelectedTemplateId(template.id);
                  setIsCreatingCard(true);
                }}
                aria-label={`Personalize ${template.name}`}
              >
                <span className="greeting-template-art">
                  <GreetingCardTemplatePreview template={template} />
                </span>
                <strong>{template.name}</strong>
                <small>
                  {template.theme} · {template.format}
                </small>
                <span className="greeting-template-cta">Personalize this design</span>
              </button>
            ))}
          </div>
        </section>

        <div className="chamber-footer-note">
          <span>
            Selected wing: <strong>{currentTheme.name}</strong> — choose a card design to add your
            own message and download a high-resolution keepsake.
          </span>
        </div>
      </div>
    </section>
  );
}
