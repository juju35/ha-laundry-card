# Changelog

## 1.2.0 - 2027-01-01

### Features
- **`animations: false`**: stops everything that moves in one card, its animations and its transitions, and keeps its states and its buttons. In YAML and in the visual editor, for the card. Nothing changes without it, and the reduced motion setting of the system still stops them everywhere.

## 1.1.1 - 2027-01-01

### Fixes
- **Header icon**: the card now shows a Material Design icon, as on the other cards.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.1.0 - 2026-12-19

### Features

- Illustrated header garden: hills, fence and drifting clouds; the sky now follows the outlook (sun when drying is favourable, grey sky and rain when rain is expected, sparkles when the laundry is dry, crescent moon and stars in the dark theme); pegs, braced posts and grass tufts.
- Header animations loop seamlessly over 4 s (negative delays, periods dividing 4 s); README GIFs now cover the full loop.

## 1.0.1 - 2026-12-17

### Fixes

- Rain warnings remain active even if an hourly forecast omits humidity, temperature or wind. Incomplete slots contribute no drying progress. If a weather subscription fails, the card retries after one minute while connected.

## 1.0.0 - 2026-12-17

### Fixes

- Replace the README header icon with the official tinted MDI badge (`mdi:tshirt-crew`) and align all `README.md` sections with the card family.
- Add release, release-notes, branch cleanup and stale workflows (`.github/workflows/release.yml` and helpers).
- Include breeze drying animations and generated GIF previews in documentation.

## 0.1.0 - 2026-12-17

### Features

- Find a dry outdoor laundry window using hourly weather forecasts.
- Add light and dark illustrations, a visual editor and English and French translations.
