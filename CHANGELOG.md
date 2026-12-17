# Changelog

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
