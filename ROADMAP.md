# Startpage Roadmap

This file tracks all requested features and improvements. Check items will be marked as they ship.

## UX and Layout
- [x] Drag-and-drop reordering of quick links
- [x] Folders/groups for links
- [x] Per-tile color and custom icon upload
- [x] Edit/duplicate link modal
- [x] Auto-favicon fetch with fallback (DDG icons; falls back to emoji)
- [x] Keyboard: command palette, aliases, site shortcuts
- [x] Density/scale controls (compact/comfortable)
- [x] Quick links: Icons-only display option
- [x] Toggle glow/animations (reduced motion)
- [ ] Onboarding tour + import defaults
- [x] Settings modal overhaul (tabs)

## Search
- [x] Bang/alias system (`:g`, `:ddg`, etc.) + user-defined aliases
- [x] Local suggestions (from history; privacy toggle)
- [x] Power commands (calc, uuid, timezones, color convert placeholder)
- [x] Preconnect to engines for faster first query

## Weather and Location
- [x] Multi-provider with fallback + 15m cache
- [x] Mini forecast (next 3–5 days), sunrise/sunset
- [x] Manual city override + geolocation priority indicator
- [x] Rate-limit/error handling; “Last updated” badge

## Clock and Productivity
- [ ] Multiple world clocks
- [ ] Calendar peek (ICS/Google read-only)
- [ ] Pomodoro/timer with notifications
- [ ] Quick notes/todos (IndexedDB) with optional sync target

## Theming and Customization
- [x] Theme creator (JSON) with live preview, import/export, color pickers, persistence
- [x] Backgrounds: animated gradient/noise/particles with perf caps
- [x] Scheduled theme (day/night)
- [ ] Accessibility
  - [x] High contrast
  - [x] Reduced motion
  - [x] ARIA labels for interactive controls and dialogs
  - [x] Focus rings (focus-visible)

## Data, Privacy, Portability
- [x] Import/export all settings (JSON)
- [ ] Optional auto-backup to GitHub Gist (local PAT)
- [ ] PWA: offline-first, installable, works as New Tab offline
- [ ] No telemetry by default; optional local-only usage stats

## Integrations (Optional, Off by Default)
- [ ] RSS reader panel (custom feeds)
- [ ] Tickers (stocks/crypto), FX rates
- [ ] Laptop system info (battery, network) with permission

## Code Quality & Structure
- [ ] Feature folders (`features/*`) and shared hooks/services
- [ ] Extract hooks: `useCommandPalette`, `useKeyboardShortcuts`, `useGeoWeather`, `useLocalPersist`
- [ ] Error boundaries + suspense fallbacks
- [ ] Lazy-load heavy modules (icons, RSS)
- [ ] IndexedDB for larger data; localStorage for small settings
- [ ] Vitest + RTL for core flows
- [ ] Perf: memoize lists, trim shadows, system font option

## Polish/Bug Fixes
- [ ] Context menu: Edit, Open in same/new/background; remember last choice
- [ ] Mobile: long-press context menu, swipe for settings
- [x] Ensure portals/z-index for all overlays
- [x] Robust favicon fetching with timeouts/fallback
- [ ] Theme import UX: imported file didn’t visibly apply — add success indicator and confirm application of each var; add sample themes menu

## Milestones
1. Foundations: alias search, edit/duplicate links, drag-and-drop, favicon fetch
2. Themes: theme creator + export/import, backgrounds, accessibility
3. Widgets: weather upgrades, world clocks, pomodoro, calendar peek
4. PWA + portability: offline, import/export, optional gist backup
5. Integrations: RSS, tickers (opt-in)

---
Owner: you (Chris) • State: WIP • Last updated: ${new Date().toISOString()}
