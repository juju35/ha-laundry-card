# ha-laundry-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-laundry-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-laundry-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-laundry-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-laundry-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-laundry-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-laundry-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-laundry-card)](https://github.com/juju35/ha-laundry-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-laundry-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-laundry-card/main/images/icon.svg" alt="Laundry Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-laundry-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

Plan outdoor drying from hourly weather forecasts with an illustrated Lovelace card for Home Assistant. Compare indoor, outdoor and tumble drying times and energy costs. Track a load across both cards and see the next rain warning.

An hourly forecast is enough to get started. Add room sensors, a washer and your electricity price to compare three drying methods. The second card follows a load from the moment you hang it up.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-laundry-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Laundry](#laundry) | `custom:laundry-card` | Plan outdoor drying from hourly weather forecasts. |
| [Clothesline](#clothesline) | `custom:clothesline-card` | Live session, estimated finish and rain alerts. |

| Laundry Card | Clothesline Card |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-laundry-card/main/screenshots/card.png" alt="Laundry" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-laundry-card/main/screenshots/clothesline.png" alt="Clothesline" width="400"> |

## Features

- **Laundry** (`custom:laundry-card`) scores hourly conditions from 0 to 100 and picks a start time today. The estimated finish can fall tomorrow.
- **Clothesline** (`custom:clothesline-card`) shares the current load with Laundry. Choose **Hang laundry** to start and **Bring in** to clear it.
- **Illustrated 90 px header** with clothes moving in the wind. The animation respects reduced motion.
- **Rain warning** based on precipitation, condition and probability. The default cutoff is 40%.
- **Drying comparison** with an indoor estimate, a configurable dryer cycle and electricity savings per load.
- **Washer status** with an exact match against the configured cycle-complete state.
- **Visual editor**, YAML configuration, light and dark themes, narrow layouts and [22 languages](#translations).

## Supported integrations

| Integration | What the cards use |
|---|---|
| [Weather](https://www.home-assistant.io/integrations/weather/) | Hourly forecast for both cards, including wind, humidity and precipitation. |
| [Sensor](https://www.home-assistant.io/integrations/sensor/) | Optional indoor temperature and humidity, or a washer phase sensor. |
| [Binary sensor](https://www.home-assistant.io/integrations/binary_sensor/) | Optional cycle-complete signal. Set `finished: "on"` for an active completion signal. |

## Prerequisites

Home Assistant 2024.8 or later. A weather entity with hourly humidity, wind, temperature and precipitation or condition data.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-laundry-card&category=plugin)

Then click **Install**, and reload your browser when the Marketplace asks you to.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-laundry-card` — Type: **Dashboard**
3. Open **Laundry Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers `/local/community/ha-laundry-card/laundry-card.js` for you.

### Manual

1. Download `laundry-card.js` and the `laundry-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-laundry-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/laundry-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

Use the visual editor for the main settings or paste a YAML example into the dashboard code editor. Replace the example entity IDs with your own.

```yaml
# Minimal
type: custom:laundry-card
weather: weather.home
```

```yaml
# Full example — Wind, humidity and sunshine
type: custom:laundry-card
weather: weather.home
line: garden
indoor_temperature: sensor.laundry_temperature
indoor_humidity: sensor.laundry_humidity
washer: sensor.washer_phase
finished: finished
dryer_minutes: 90
dryer_kwh: 2
price: 0.25
currency: EUR
```

### Laundry

| Option | Default | Description |
|---|---|---|
| `title` | Localized card name | Optional heading |
| `weather` | Required | Hourly weather entity |
| `rain` | 40 | Rain probability cutoff in percent |
| `indoor_temperature` | — | Room temperature sensor |
| `indoor_humidity` | — | Room humidity sensor in percent |
| `washer` | — | Washer status entity |
| `finished` | finished | Exact end state |
| `dryer_minutes` | 90 | Dryer cycle length (minutes) |
| `dryer_kwh` | 2 | Dryer energy per load (kWh) |
| `price` | — | Electricity cost per kWh |
| `currency` | HA currency or EUR | Display currency |
| `line` | Weather entity | Shared tracking ID |
| `language` | Auto | Override the Home Assistant language. See [Translations](#translations). |
| `animations` | `true` | The animations and the transitions: `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |

### Clothesline

Use the same dashboard resource, `weather`, `line` and `rain` settings. The tracker also accepts `title`, `language`, `washer` and `finished`.

```yaml
type: custom:clothesline-card
weather: weather.home
line: garden
```

## Screenshots

### Animations

| State | Light | Dark |
|---|---|---|
| Favourable drying window — swaying laundry, drifting clouds, rotating sunbeams, pulsing sun halo and cross-breeze (rain falls when rain is expected) | <img src="https://raw.githubusercontent.com/juju35/ha-laundry-card/main/screenshots/breeze.gif" alt="Laundry breeze animated" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-laundry-card/main/screenshots/breeze-dark.gif" alt="Laundry breeze animated, dark" width="400"> |

### Laundry

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-laundry-card/main/screenshots/card.png" alt="Laundry" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-laundry-card/main/screenshots/card-dark.png" alt="Laundry, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-laundry-card/main/screenshots/card-narrow.png" alt="Laundry narrow" width="280"> | <img src="https://raw.githubusercontent.com/juju35/ha-laundry-card/main/screenshots/card-narrow-dark.png" alt="Laundry narrow, dark" width="280"> |

### Clothesline tracking

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-laundry-card/main/screenshots/clothesline.png" alt="Clothesline" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-laundry-card/main/screenshots/clothesline-dark.png" alt="Clothesline, dark" width="400"> |

## How it works

Requires hourly forecasts with temperature, relative humidity, wind speed and a condition or precipitation field. Starts are limited to today's remaining full forecast slots in Home Assistant local time. A load can finish tomorrow. Rain probability at or above the configured percentage, precipitation, freezing weather, strong wind or missing data interrupt a window.

The illustrative score combines dry air, warmth, wind and sunshine. A load needs 200 cumulative points. The highest average qualifying score wins, with earlier starts breaking ties. The estimate uses a heuristic. Fabric type, shade and load size can change the result.

Match `finished` to the exact washer state, for example "on" for a dedicated cycle-complete binary sensor. The card displays the state, without sending notifications. Indoor estimates assume still air and no electric heating. Avoided cost is dryer kWh × unit price. Wind drives the illustration unless reduced motion is enabled.

Hang laundry starts now, even outside the recommended slot. Rain stops progress during affected slots and triggers a warning. A forecast refresh preserves elapsed points and recalculates the remaining duration. Uncovered hours earn no points. No physical moisture sensing or rewetting model. While closed, the last forecast is used until its end. Bring in clears tracking.

Both cards share local storage by HA user and line ID (default weather entity), within one browser profile. Configure the same weather source and rain threshold for both.

Rain warnings remain active even if an hourly forecast omits humidity, temperature or wind. Incomplete slots contribute no drying progress. If a weather subscription fails, the card retries after one minute while connected.

## Development

```bash
npm install
npm run build        # bundles src/ into dist/laundry-card.js (+ one translation file per language)
npm run check        # builds and checks the card (run in CI)
npm test             # unit tests (node --test)
npm run screenshots  # renders the cards (and GIF animations, needs ffmpeg) with mock data into screenshots/
```

The source is split into ES modules under `src/` (entry `src/index.js`); `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves, and `scripts/i18n-split.mjs` extracts the 21 non-English translation tables.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs it from. The screenshots are rendered by the **Screenshots** workflow on pull requests and committed to the pull request's branch as `juju35-screenshots[bot]`: do not edit or commit them by hand.

### Releasing

1. Bump `version` in `package.json` (and `package-lock.json`, with `npm install`)
2. Add a `## <version>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-laundry-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog sections as notes, and attaches `laundry-card.js` and its translation files

## Translations

The cards auto-detect the language from your Home Assistant settings. They use the full locale when translated (`sr-Latn`), otherwise its base language (`fr-FR` → `fr`, `pt-BR` → `pt`, European Portuguese), otherwise English. The following languages are supported.

| Language | Code |
|---|---|
| English | `en` |
| Français | `fr` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (European, including `pt-BR`) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Set `language` in YAML or the visual editor to override the dashboard language.

```yaml
type: custom:laundry-card
weather: weather.home
language: fr
```

Contributions for additional languages are welcome!

## Credits

Icons from [Material Design Icons](https://pictogrammers.com/library/mdi/).

## License

[MIT](https://github.com/juju35/ha-laundry-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
