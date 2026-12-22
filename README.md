# RATNO'S UNIVERSE

RATNO'S UNIVERSE is a polished, single-page interactive entertainment experience built for a personal birthday and appreciation journey. It combines a cinematic opening, castle homepage, gift chamber, arcade, wallpaper gallery, greeting-card studio, Mystery City, and Farewell Chamber.

## Features

- Invitation, gratitude, and opening cinematic flow
- Castle homepage with four destination portals
- 22 digital treasures and eight arcade games
- Six-category wallpaper gallery with desktop and Android filters
- Twelve-template greeting-card creator with PNG/PDF export
- Six-location Mystery City with local discoveries and optional ambience
- Farewell Chamber with local-only visitor feedback
- Responsive layouts for desktop, tablet, and mobile browsers

## Screenshots

Screenshots are not bundled yet. Add approved screenshots to `docs/screenshots/` before public release and reference them here.

## Technology stack

- React 19
- TypeScript 5.7
- Vite 6
- Browser Canvas, Web Audio, HTML Media APIs, and localStorage

## Installation

```bash
npm install
```

## Local development

```bash
npm run dev
```

Open the local URL shown by Vite, normally `http://127.0.0.1:5173/`.

## Production build

```bash
npm run build
```

The deployable static output is written to `dist/`.

## Preview the production build

```bash
npm run preview
```

## Main experiences

Visitor feedback is stored only in browser localStorage and is not transmitted. User-uploaded card images remain local and are not uploaded to a server.

## Deployment

The `main` branch deploys automatically to GitHub Pages through `.github/workflows/deploy.yml`. The site is published at `https://bhattacharjeeratnodeep-cloud.github.io/digital-universe/` after the first successful workflow run. In repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions** if it is not configured automatically.

The production build uses the repository subpath for GitHub Pages assets; local development continues to use the root path. No environment variables or backend services are required.

## Assets and licences

Google Fonts are loaded from Google Fonts. Wallpaper, media, game, and other creative assets require individual licensing review before commercial redistribution. No licence status should be assumed.

Before public release, confirm permission to redistribute every file under `public/`, including the opening video, music tracks, castle artwork, and wallpaper collection. Keep attribution and licence records in a separate credits document if required by the asset owners.
