# 🌙 Moon Dust Odyssey

A whimsical 3D lunar platform-jumping game built with React and Three.js.

## Current experience

- A real-time 3D scene rendered with WebGL.
- A stylized, mesh-built explorer cat with a gently animated tail and idle motion.
- A cratered moon, glowing orbital accents, dimensional lunar platforms, stars, and layered lighting.
- Jumping between platforms with keyboard, pointer/tap, or the on-screen Jump button.
- Score awarded only after a successful landing; collect a MoonDust shard bonus every 10 landings.
- Responsive full-screen layout for desktop and mobile previews.

## Controls

- **Space** or **↑** — jump to the next platform.
- **Tap/click** the scene or press **JUMP** — jump.
- Landings advance the score; the MoonDust counter increases every 10 successful jumps.

## Run locally

```bash
npm install
npm start
```

The current prototype loads the Three.js 0.159 browser build from cdnjs. An internet connection is required for the 3D engine to load.

## Production build

```bash
npm run build
```

## Project

- React 18
- Create React App
- Three.js 0.159
- GitHub Pages deployment from `main`

The 3D redesign is being developed on `moon-dust-odyssey/lunar-platformer-redesign`. The original `main` branch remains the published version until the redesign has been tested and reviewed.
