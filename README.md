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

<p align="center"><img src="images/icon.svg" alt="Laundry Card" width="120"></p>

Plan outdoor drying from hourly weather forecasts with an illustrated Lovelace card for Home Assistant. Compare indoor, outdoor and tumble drying times and energy costs. Track a load across both cards and see the next rain warning.

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-laundry-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Laundry](#laundry) | `custom:laundry-card` | Plan outdoor drying from hourly weather forecasts. |
| [Clothesline](#compare-and-track-loads) | `custom:clothesline-card` | Live session, estimated finish and rain alerts. |

| Light | Dark |
|---|---|
| <img src="screenshots/card.png" alt="card light" width="400"> | <img src="screenshots/card-dark.png" alt="card dark" width="400"> |

## Features

- Plan outdoor drying from hourly weather forecasts.
- Compare indoor, outdoor and tumble drying times and energy costs.
- Track a load across both cards and see the next rain warning.
- Illustrated header, status pill, responsive tiles, light and dark themes.
- Visual editor and YAML configuration. English and French are bundled.

## Supported integrations

- Weather with hourly forecasts
- Temperature and humidity sensors
- Washer phase sensor

## Prerequisites

Home Assistant 2024.8 or later. A weather entity with hourly humidity, wind, temperature and precipitation or condition data.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

After the first release, add [juju35/ha-laundry-card](https://github.com/juju35/ha-laundry-card) as a custom **Dashboard** repository in the Marketplace or HACS. Install **Laundry Card** and reload your browser.

### Manual

1. Download `laundry-card.js` from the [latest release](https://github.com/juju35/ha-laundry-card/releases/latest) or build it locally following [Development](#development).
2. Copy the file to `/config/www/`.
3. Add `/local/laundry-card.js` as a JavaScript module under **Settings → Dashboards → Resources**.
4. Reload the browser and open the dashboard card picker.
<!-- ha-marketplace:exclude-end -->

## Configuration

### Laundry

```yaml
type: custom:laundry-card
weather: weather.home
rain: 40
```

| Option | Meaning and default |
|---|---|
| `title` | Optional heading |
| `weather` | Hourly weather entity |
| `rain` | Rain probability cutoff in percent (40) |
| `indoor_temperature` | Room temperature sensor |
| `indoor_humidity` | Room humidity sensor in percent |
| `washer` | Washer status entity |
| `finished` | Exact end state (finished) |
| `dryer_minutes` | Dryer cycle length (90 minutes) |
| `dryer_kwh` | Dryer energy per load (2 kWh) |
| `price` | Electricity cost per kWh |
| `currency` | Display currency (Home Assistant currency or EUR) |
| `line` | Shared tracking ID (weather entity by default) |

## Compare and track loads

```yaml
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

Add the second card using the same JS resource.

```yaml
type: custom:clothesline-card
weather: weather.home
line: garden
```

Match finished to the exact washer state, for example "on" for a dedicated cycle-complete binary sensor. The card displays the state, without sending notifications. Indoor estimates assume still air and no electric heating. Avoided cost is dryer kWh × unit price. Wind drives the illustration unless reduced motion is enabled.

Hang laundry starts now, even outside the recommended slot. Rain stops progress during affected slots and triggers a warning. A forecast refresh preserves elapsed points and recalculates the remaining duration. Uncovered hours earn no points. No physical moisture sensing or rewetting model. While closed, the last forecast is used until its end. Bring in clears tracking.

Both cards share local storage by HA user and line ID (default weather entity), within one browser profile. Configure the same weather source and rain threshold for both.

## Screenshots

Additional views with simulated data.

| Light | Dark |
|---|---|
| <img src="screenshots/card-narrow.png" alt="card-narrow light" width="400"> | <img src="screenshots/card-narrow-dark.png" alt="card-narrow dark" width="400"> |
| <img src="screenshots/clothesline.png" alt="clothesline light" width="400"> | <img src="screenshots/clothesline-dark.png" alt="clothesline dark" width="400"> |

## How it works

Requires hourly forecasts with temperature, relative humidity, wind speed and a condition or precipitation field. Starts are limited to today's remaining full forecast slots in Home Assistant local time. A load can finish tomorrow. Rain probability at or above the configured percentage, precipitation, freezing weather, strong wind or missing data interrupt a window.

The illustrative score combines dry air, warmth, wind and sunshine. A load needs 200 cumulative points. The highest average qualifying score wins, with earlier starts breaking ties. This is a heuristic, not a measured drying time. Fabric type, shade and load size can change the result.

## Development

Use Node.js 22. The build reads the module order from `src/index.js` and creates `dist/laundry-card.js`. Generated files stay out of Git.

```sh
npm ci
npm run check
npm test
npx playwright install chromium
npm run screenshots
python3 scripts/check_screenshots.py
```

Set `CHROME_CHANNEL=chrome` to use an installed Chrome browser. The screenshots use local mock states only.

### Releasing

Keep the version in package.json, package-lock.json and CHANGELOG.md aligned. Attach the built JavaScript file to the matching GitHub release.

## Translations

| Language | Source |
|---|---|
| English | [en.js](src/i18n/en.js) |
| Français | [fr.js](src/i18n/fr.js) |

Use the same keys in each dictionary and register new languages in [strings.js](src/i18n/strings.js).

## Credits

Shared card tooling and layout conventions from [juju35’s Water Softener Card](https://github.com/juju35/ha-water-softener-card).

## License

[MIT](LICENSE)

## Support

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
