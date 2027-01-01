# IRONMARK — Hall of Armor

**IRONMARK** is a browser-based 3D Iron Man flight sandbox and breach-combat game featuring **27 movie-inspired Iron Man armors** with canon Roman-numeral Mark designations, custom metallic finishes, and a rebranded tactical obsidian/arc-cyan/crimson UI.

> *Modified from [AEGIS](https://github.com/Mnilax/aegis) by [Mnilax](https://x.com/mnilax) under the AEGIS Attribution License 1.0.*

## Run Locally

Requires Node.js 24 and a browser with WebGL 2.

```sh
npm ci --ignore-scripts --include=dev --no-audit --no-fund
npm run build
npm start
```

Open **http://127.0.0.1:4173/** for the game, or **http://127.0.0.1:4173/lab** for **Armor Lab** (interactive frame-by-frame suit & animation viewer). For offline play, open `dist/IRONMARK.html` directly.

## What Changed

- **27 Canon MCU Movie Armors (`src/suits.js`, `src/sound.js`, `src/hangar.js`)**: Replaced all fictional suit names and palettes with movie-accurate models, Mark designations, film origins, armor category filters (`Core`, `Flight`, `Heavy`, `Orbital`, `Stealth`), and screen-accurate finishes:
  - **Mark I** (2008), **Mark II** (2008), **Mark III** (2008), **Mark V** (Suitcase), **Mark VII** (Avengers)
  - **House Party Protocol**: **Mark XV · Sneaky**, **Mark XVI · Nightclub**, **Mark XVII · Heartbreaker**, **Mark XIX · Tiger**, **Mark XX · Python**, **Mark XXI · Midas**, **Mark XXVI · Gamma**, **Mark XXX · Blue Steel**, **Mark XXXIII · Silver Centurion**, **Mark XXXV · Red Snapper**, **Mark XXXVII · Hammerhead**, **Mark XXXVIII · Igor**, **Mark XXXIX · Starboost**, **Mark XL · Shotgun**, **Mark XLI · Bones**, **Mark XLII**
  - **Later MCU**: **Mark XLIV · Hulkbuster**, **Mark XLVII**, **Mark XLIX · Rescue**, **Mark L** (Bleeding Edge), **Mark LXXXV** (Endgame), **War Machine Mk I**
- **Complete Rebrand**: Renamed AEGIS → **IRONMARK** (`dist/IRONMARK.html`, `dist/Armor Lab.html`), replaced wordmark and favicon (`src/ironmark.svg`), and updated locations and abilities (`Westbay Pier`, `Skycarrier`, `Ironmark Tower`, `Arc Shield`, `Grapple Beam`, `Unibeam`, `Micro-Missiles`, `Thermal Flare`, `Breach Protocol`, `Mach Course`).
- **UI/UX Overhaul**:
  - 45°-chamfered obsidian, arc-cyan (`#38e8ff`), reactor-gold (`#f0b849`), and armor-crimson (`#e62b26`) visual system across the home screen, Hall of Armor, HUD, pause overlay, Telemetry, Settings, Flight Manual, touch controls, and Armor Lab.
  - Persistent **Live Armor Dossier** on the home screen with animated telemetry bars, Mark badge, film origin, and armor perk description.
  - Primary full-width **Deploy** button paired with a **2×2 tactical mode grid**.
  - Inline **Prev / Next armor quick-switchers** right on the home screen (plus `[` and `]` shortcuts) and **category filter tabs** in the Hall of Armor vault.
  - Helmet-optic corner brackets and grouped weapon/system dock in flight.
  - Accessibility improvements including native modal scroll containment (`overscroll-behavior: contain`), `aria-selected` underline indicators, fluid `clamp()` typography, and Forced Colors Mode fallbacks.

## Verification

```sh
npm run build
npm run check
node test/suits.mjs
node test/gamepad32.mjs
node test/credits.mjs
```

## Credits & License

This project incorporates and modifies **[AEGIS](https://github.com/Mnilax/aegis) by [Mnilax](https://x.com/mnilax)** under the [AEGIS Attribution License 1.0](LICENSE). All original license notices, third-party notices, and attribution links are preserved in [LICENSE](LICENSE), [CREDITS.md](CREDITS.md), the in-game Flight Manual (**System → Credits**), Armor Lab, and the bundled HTML outputs.
