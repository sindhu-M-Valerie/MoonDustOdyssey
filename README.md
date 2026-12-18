# 🌙 Moon Dust Odyssey

A stylized 3D lunar adventure platformer built with React and Three.js.

## Current development build

- Full-screen WebGL scene with cinematic tone mapping, layered lighting, fog, a deep starfield, and drifting space motes.
- More detailed explorer cat with layered fur, face details, paws, whiskers, and an animated tail.
- Varied dimensional platforms with glowing rims and floating crystals.
- A cratered central moon with orbital halo effects.
- Sector progression: every 8 successful landings unlocks a new lunar region, with distinct palettes and atmosphere:
  - Lunar Gardens
  - Crystal Caverns
  - Solar Wastelands
  - The Void
- Score and star-dust counters, sector progress bar, and level-unlock announcements.
- Camera movement that follows the explorer during jumps.
- Keyboard, pointer/tap, and on-screen controls.

## Controls

- **Space** or **↑** — leap to the next platform.
- **Tap/click** the open scene or press **LEAP** — leap.

Every successful landing advances the score. Every 8 landings unlocks the next sector.

## Run locally

```bash
npm install
npm start
```

The current build loads Three.js 0.159 from cdnjs, so an internet connection is required for the 3D engine.

## Production build

```bash
npm run build
```

## Technology

- React 18
- Create React App
- Three.js 0.159
- GitHub Pages

The redesigned game is being developed on `moon-dust-odyssey/lunar-platformer-redesign`. The published `main` branch remains untouched while the new experience is developed and tested.
