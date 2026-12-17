# Laundry

Find a dry outdoor laundry window using hourly weather forecasts. English and French UI with a visual editor.

![Example with simulated data](preview.png)

## Install

Add this repository as a custom dashboard repository in HACS, or copy
`dist/laundry-card.js` into `config/www/` and register `/local/laundry-card.js` as a JavaScript module in Dashboard resources. Reload the browser.

## Example

```yaml
type: custom:laundry-card
weather: weather.home
rain: 40
```

Requires hourly forecasts with temperature, relative humidity, wind speed and a condition or precipitation field. The next 48 hours are scanned from the next full forecast slot. Rain probability at or above the configured percentage, precipitation, freezing weather, strong wind or missing data interrupt a window.

The illustrative score combines dry air, warmth, wind and sunshine. A load needs 200 cumulative points. The highest average qualifying score wins, with earlier starts breaking ties. This is a heuristic, not a measured drying time. Fabric type, shade and load size can change the result.

Override the heading with `title`. Duplicate the card for additional targets.
All calculations run in the browser while the dashboard is open.

## Development

Use Node.js 20 or later. No dependencies. Run `npm test` and `npm run build` and commit the regenerated file in `dist/`.

## Narrow layout in dark mode

![Dark preview with simulated data](dark.png)
