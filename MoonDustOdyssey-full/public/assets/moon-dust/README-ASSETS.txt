# Moon Dust Odyssey – Lunar Gardens art pack

Place this folder at `public/assets/moon-dust/` in the React app.

Included:
- `cat-idle.png`, `cat-run.png`, `cat-crouch.png`, `cat-jump.png`, `cat-land.png`, `cat-fall.png`: individual transparent character poses.
- `phase-new-moon.png`, `phase-waxing-crescent.png`, `phase-first-quarter.png`, `phase-waxing-gibbous.png`, `phase-full-moon.png`, `phase-waning-gibbous.png`, `phase-last-quarter.png`, `phase-waning-crescent.png`: individual lunar platform illustrations.
- `lunar-gardens-background.webp`, `crystal-caverns-background.webp`, `solar-wastelands-background.webp`, `starfall-background.webp`, `starfall-finale.webp`: painted world backgrounds (WebP for fast loading; the original PNGs are in git history).
- `whispering-forest-background.webp`: painted backdrop for The Whispering Forest (platforms, cat and HUD are drawn in code).
- `master-gameplay-reference.webp`: the supplied target screenshot; reference only, not a flattened game background.
- `cat-sprites.png`: character pose reference sheet.

Important: the reference screenshot is a single flattened image. The game should render the background, animated cat, moon platforms, HUD, and controls as separate layers so gameplay remains interactive.
