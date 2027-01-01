# IRONMARK — Dual Distribution (Browser HTML + Portable Windows Desktop)

IRONMARK ships **two synchronized offline targets** from the exact same source tree:

1. **Browser HTML Target** (runs directly in any modern browser — no server or install required):
   - `dist/IRONMARK.html` — full playable game
   - `dist/Armor Lab.html` — interactive 27-suit turntable & motion viewer
   - Build command: `npm.cmd run build:web` (or `npm run build`)

2. **Portable Offline Windows Desktop App** (self-contained Electron + Chromium + WebGL2 + audio — **zero browser, zero WebView2, zero internet required**):
   - `release/win-unpacked/IRONMARK.exe` — extract-and-click folder
   - `release/IRONMARK-0.36.0-win.zip` — copy/paste portable `.zip` for any Windows PC
   - Build command: `npm.cmd run build:desktop`

## Desktop Shortcuts & Built-in Armor Lab
- **F10** or **Ctrl+Shift+L** — Open **Armor Lab** in a dedicated companion window
- **Alt → IRONMARK → Switch City** — Jump straight between Harbor Bay, Midtown Harbor, Tokyo Bay, and Victoria Harbor
- **F11** — Toggle fullscreen
- **F5** — Reload current view
- External credit links open in the system browser; all game/city/lab assets stay 100% offline.

## Build Everything
```powershell
npm.cmd run build:all
```
