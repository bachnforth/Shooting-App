# Chuting Depot

An offline-first iOS, Android, and web training log for firearm drills. The MVP includes a built-in drill library, custom drills, adaptive scoring forms, target photos, personal bests, session history, and progress charts.

## Run locally

Requirements: Node.js and pnpm (or npm), plus the Expo Go app for testing on a physical phone.

```bash
pnpm install
pnpm start
```

Scan the QR code with Expo Go, or press `a`, `i`, or `w` in the Expo terminal to open Android, iOS, or web. iOS Simulator requires macOS; a physical iPhone can still connect to Expo from Windows.

Useful checks:

```bash
pnpm typecheck
pnpm exec expo export --platform web
```

## Current product scope

- Twenty normalized standards imported from the supplied training archive
- Separate bottom navigation for drills and performance standards
- A 41-file resource library with the original targets, packets, standards, and scorecard
- User-created drills with four scoring models: time, points, hit factor, and pass/fail
- Offline persistence with AsyncStorage
- Result capture for time, points, hits, shots, penalties, firearm, notes, and target photo
- Zone-based A/C/D/M entry with automatic points and hit-factor calculation for applicable drills
- Dashboard totals, per-drill personal bests, progress charts, and complete history
- Deliberate safety reminders for live and dry practice

## Architecture

- `App.tsx` contains the current screen flow and application state.
- `src/data/importedDrills.ts` is the drill catalog derived from the supplied archive.
- `src/storage.ts` is the persistence boundary and can later be replaced with SQLite/cloud sync.
- `src/analytics.ts` owns scoring, personal-best, and display calculations.
- `src/types.ts` defines the persisted data model.

AsyncStorage is appropriate for this prototype. Before adding accounts, cloud sync, or a substantially larger drill catalog, migrate persistence behind `src/storage.ts` to SQLite and introduce stable schema migrations.

## Suggested next milestones

1. Firearm profiles and ammunition inventory
2. Editing/deleting custom drills and editing saved results
3. CSV/JSON backup and restore
4. Authentication and encrypted cloud sync
5. Bluetooth shot-timer adapters behind a vendor-neutral interface
6. TestFlight and Google Play internal-test builds

## Imported resources

The files in `assets/resources/` retain their original formats and publisher attribution. A linked drill shows an **Open target / instructions** action. Target-only documents remain in the Resource Library without invented course instructions. On mobile, opening a resource uses the native share/open sheet so it can be printed or sent to a compatible viewer.

## iPhone home-screen app (GitHub Pages)

Every push to `main` runs `.github/workflows/deploy-phone-app.yml`, which builds the web version, runs `pwa/finish-build.mjs` (relative paths, icon, manifest, offline service worker) and publishes it to https://bachnforth.github.io/Shooting-App/. On the iPhone, open that address in Safari, tap Share, then Add to Home Screen. To redraw the icon, edit and run `python3 pwa/make_icons.py`.
