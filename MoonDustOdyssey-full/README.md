# 🌙 Moon Dust Odyssey

An illustrated 2D/2.5D celestial platformer starring a little blue cat.

## Current direction

- Hand-drawn canvas cat character with expressive eyes, ears, paws, tail, and idle/jump/landing poses.
- Eight recognisable moon-phase platforms: new moon, waxing crescent, first quarter, waxing gibbous, full moon, waning gibbous, last quarter, and waning crescent.
- Gravity-driven jumping, horizontal steering, platform collision, falling, lives, and recovery.
- Parallax-style celestial atmosphere with distant planets, nebula haze, twinkling stars, shooting stars, and floating dust.
- Six worlds: Lunar Gardens, Crystal Caverns, Solar Wastelands, The Starfall, The Whispering Forest and The Celestial Kingdom — find all eight moon phases to unlock the next.
- Stardust score with a saved best, lives, a journey panel to replay any world, keyboard controls, touch controls and an on-screen leap button.

## Controls

- **← / →** or **A / D** — move left and right.
- **Space** or **↑** — jump.
- **Tap the game area** or press **LEAP** — jump on touch devices.

Land on the moon-phase platforms, collect stardust, and survive long enough to discover each celestial sector.

## Run locally

```bash
npm install
npm start
```

## Production build

```bash
npm run build
```

## Technology

- React 18
- Create React App
- HTML Canvas 2D rendering (illustrated 2D/2.5D art direction)

## Deployment

Every push to `main` builds the app and publishes it to GitHub Pages through `.github/workflows/deploy.yml`. `node_modules/` and `build/` are generated and not committed.

Play it at https://sindhu-m-valerie.github.io/MoonDustOdyssey/
