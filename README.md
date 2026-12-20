# Compact rain gauge card

Home Assistant dashboard card that shows the day's rain as a filling drop, in three layouts.

[![GitHub Release][releases-shield]][releases] [![GitHub Release Date][release-date-shield]][releases] [![Downloads][downloads-shield]][releases] [![Marketplace][marketplace-shield]][marketplace] [![License][license-shield]](LICENSE)

<p>
<img src="https://raw.githubusercontent.com/jesmak/compact-rain-gauge-card/main/docs/images/everything-light.png#gh-light-mode-only" width="400" alt="The drop not quite half full beside today's 8.6 mm and a rate of 3.2 mm/h with two of three intensity bars, then the rain of yesterday, the past 7 days and the past 30 days, and bars of the last 14 days with lines at 2 and 5 mm">
<img src="https://raw.githubusercontent.com/jesmak/compact-rain-gauge-card/main/docs/images/everything-dark.png#gh-dark-mode-only" width="400" alt="The drop not quite half full beside today's 8.6 mm and a rate of 3.2 mm/h with two of three intensity bars, then the rain of yesterday, the past 7 days and the past 30 days, and bars of the last 14 days with lines at 2 and 5 mm">
<img src="https://raw.githubusercontent.com/jesmak/compact-rain-gauge-card/main/docs/images/layouts-light.png#gh-light-mode-only" width="400" alt="The card's three layouts in one section, the compact one with the recent days and daily bars, the upright one beside it with the drop above the figures, and the normal one below them across the section">
<img src="https://raw.githubusercontent.com/jesmak/compact-rain-gauge-card/main/docs/images/layouts-dark.png#gh-dark-mode-only" width="400" alt="The card's three layouts in one section, the compact one with the recent days and daily bars, the upright one beside it with the drop above the figures, and the normal one below them across the section">
</p>

## What is it?

A small card for a rain sensor. A drop fills up as the rain adds up, with the total beside it and, when you have a
sensor for it, how hard it is raining now. Tapping a figure opens its sensor's details.

- **The drop** has marks at round values, and while it rains its surface moves and drops fall into it.
- **How hard it rains** shows as bars beside the rate: one for light rain, two for moderate, three for heavy or harder.
- **Recent days**, if you want them: yesterday's rain, and that of the past week and the past month (the last 7 and
  30 days).
- **Two small charts**, if you want them: the rain day by day as bars, and the rain rate over the last hours as a
  line. Lines at round values, such as 5 and 10 mm, give the scale. Pointing at either chart, or touching it, shows
  the value there.

It has [three layouts](#layouts-and-size), from a small drop on a single row to a drop with labelled figures beside it.

## Installation

### With the Marketplace

1. Open Settings › Marketplace and search for Compact rain gauge card
2. Open it and choose Install
3. Refresh your browser

### Manual

1. Take `dist/compact-rain-gauge-card.js` from the source code of the [latest release][releases] and copy it to the
   `config/www` folder of your Home Assistant installation
2. In Home Assistant settings, open dashboards, click the three dots at the top right and open resources
3. Add a new resource with the path `/local/compact-rain-gauge-card.js` and type JavaScript
4. Refresh your browser

## Options

The card has a visual editor. Add it from the card picker, and it offers a precipitation sensor to start with. The
options can also be written by hand.

| Name                 | Type    | Description                                                               | Default                    |
| -------------------- | ------- | ------------------------------------------------------------------------- | -------------------------- |
| `type`               | string  | `custom:compact-rain-gauge-card`                                          | required                   |
| `entity`             | string  | The rain so far, such as today's total. The drop fills with it            | required                   |
| `hourly_rate_entity` | string  | How hard it is raining now, shown under the total                         |                            |
| `layout`             | string  | `normal`, `compact` or `upright`                                          | `normal`                   |
| `show_header`        | boolean | A header row with a title and an icon                                     | `false`                    |
| `title`              | string  | The header's title. A space leaves it out                                 | Rainfall, in your language |
| `icon`               | string  | An icon before the header's title, such as `mdi:weather-rainy`            |                            |
| `max_level`          | number  | The rain that fills the drop, in the sensor's unit. Any number above zero | 20 mm, or 0.8 in           |
| `animate_rain`       | boolean | Move the surface and let drops fall while the rate sensor says it rains   | `true`                     |
| `show_scale`         | boolean | Marks on the drop at round values                                         | `true`                     |
| `show_intensity`     | boolean | Bars beside the rate for light, moderate or heavy rain                    | `true`                     |
| `show_totals`        | boolean | The rain of yesterday and of the last 7 and 30 days                       | `false`                    |
| `show_daily_chart`   | boolean | The rain day by day, as bars                                              | `false`                    |
| `daily_chart_days`   | number  | How many days the bars show, from 2 to 60                                 | 14                         |
| `daily_chart_rows`   | number  | The bars' height in rows, `1`, `2`, `3` or `0.5`                          | 1                          |
| `show_rate_chart`    | boolean | The rain rate over the last hours, as a line. Needs `hourly_rate_entity`  | `false`                    |
| `rate_chart_hours`   | number  | How many hours the line shows, from 1 to 168                              | 24                         |
| `rate_chart_rows`    | number  | The line's height in rows, `1`, `2`, `3` or `0.5`                         | 1                          |
| `fill_drop_colour`   | string  | Any CSS colour for the rain in the drop and the charts                    | `#04acff`                  |
| `border_colour`      | string  | Any CSS colour for the drop's outline                                     | the theme's text colour    |
| `tap_action`         | object  | What a tap does, as for Home Assistant's own cards                        | `action: more-info`        |
| `hold_action`        | object  | What holding it does                                                      | `action: none`             |
| `double_tap_action`  | object  | What a double tap does                                                    | `action: none`             |
| `is_imperial`        | boolean | Reads a sensor **without a unit** as inches. A sensor with one says       | `false`                    |

A value the card can't use, such as a `max_level` of `auto` or a layout it doesn't have, shows an error instead of the
card.

Two more options are for YAML only, as they are for a dashboard fitted by the pixel, such as a wall panel:
`daily_chart_height` and `rate_chart_height` give a chart's height in pixels and win over its rows.

The actions work on the sensor of the part they are made on. The drop, the total and the recent days have the rain
sensor, and the rate has its own. In the compact layout the rate is too small a target of its own, so there it opens
the rain sensor too. The charts open nothing.

## What it shows

The figures are written the way Home Assistant writes the sensors' states, in your locale, rounded to the sensor's
precision and with its unit. A rate sensor that counts the rain of the current hour in millimetres is shown as mm/h. One
that already has a rate unit keeps it. While a sensor is unavailable its figure is a dash and the drop stays empty. For a
sensor Home Assistant doesn't have, the card says so, with its entity ID behind an info button. A chart the recorder has
nothing for says that too.

How hard it rains follows the usual limits, light below 2.5 mm/h, moderate below 7.6 mm/h, heavy below 50 mm/h and
violent from there on, which shows three bars as heavy rain does. Rain in inches, or per minute or day, is converted
first.

## Layouts and size

The card has three layouts, and `layout` chooses one. It doesn't rearrange itself by the space it gets.

| Layout    | What it looks like                                                  | Columns | Rows for the drop |
| --------- | ------------------------------------------------------------------- | ------- | ----------------- |
| `normal`  | The drop, and the total and the rate with their labels beside it    | 9 to 12 | 2                 |
| `compact` | A small drop, the total and the rate beside it without their labels | 6 to 9  | 1                 |
| `upright` | The drop above the total and the rate, for a narrow card            | 4 to 5  | 3                 |

The card's height follows from its layout and from what it shows, and from nothing else. The header adds a row, the
recent days add a row, and each chart adds the rows it is set to. Two charts of half a row share one row. The charts'
rows are summed and rounded up, as the card always fills whole rows. In a sections view the rows can't be set by hand,
and each layout can be as wide as the table says.

A part the options turn on is always there, with dashes until its history has been read. The charts take the room the
other parts leave, so a chart's own height varies a little with what is around it. In the compact and upright layouts
the recent days have no unit, as the total above them has it. A text that doesn't fit is cut short, with the whole text
as its tooltip.

In a masonry view or a horizontal stack the card is as high as its rows would be in a sections view. With a chart's
height given in pixels it is as high as its parts need there. In a sections view it still fills the whole rows that
height comes to.

## Examples

Today's rain with the rate, the recent days and two weeks of daily bars:

```yaml
type: custom:compact-rain-gauge-card
entity: sensor.rain_today
hourly_rate_entity: sensor.rain_rate
show_totals: true
show_daily_chart: true
daily_chart_days: 14
```

A drop that fills at 10 mm, for a dry place, with the rate chart over the last two days:

```yaml
type: custom:compact-rain-gauge-card
entity: sensor.rain_today
hourly_rate_entity: sensor.rain_rate
max_level: 10
show_rate_chart: true
rate_chart_hours: 48
```

## Upgrading from 2.x

The card no longer lays itself out by its size, and a few options have changed:

- It has the normal layout until `layout` says otherwise. A card that was narrow or one row high needs `upright` or
  `compact` chosen for it, and a sections view widens it to its layout's least width.
- Its rows in a sections view come from its options, so rows set by hand are no longer followed.
- It shows every part its options turn on, where it used to leave parts out when it was too low for them.
- `show_totals` shows the rain of yesterday and of the last 7 and 30 days together. `show_yesterday`, `show_week` and
  `show_month` are no longer read, so a card that had any of them needs `show_totals` turned on.
- The drop is full at 20 mm or 0.8 in, where it used to be at 40 mm or 1.57 in. `max_level: 40` brings the old one back.
- `language` is no longer read. The card speaks the language of the Home Assistant user looking at it.
- A tap on the rate opens the rate sensor, where the whole card used to open the rain sensor.

## Upgrading from 1.x

The changes above apply too. A few more things look or work differently:

- Without `border_colour` the drop's outline follows the theme's text colour instead of being black, so it shows on a
  dark theme too. `border_colour: "#000000"` brings the black outline back.
- The unit comes from the sensor, so `is_imperial` only matters for a sensor without a unit.
- The scale marks, the intensity bars and the rain animation are on by default. Each has an option to turn it off.
- `name` is no longer read. The header's `title` takes its place.
- The card speaks English, Finnish and Brazilian Portuguese. With another language chosen it falls back to English. See
  [Translating](#translating) to add one.

## Data

Recent days and the daily bars come from Home Assistant's long-term statistics, which it keeps for good. They need
the sensors to have a `state_class`, as precipitation sensors usually do. Without one those parts stay empty.

- For a sensor that measures (`state_class: measurement`), a day's rain is the highest value the sensor had in the
  last hour of the day it has statistics for. That is the day's total for a sensor that resets at midnight, and the
  day's report for a sensor that reports once a day. A rolling sum, such as the last 24 hours, gives its highest value
  in that hour. Today's is the sensor's own state.
- For a counter that only grows (`total` or `total_increasing`), a day's rain is how much it grew that day.
- The rate chart comes from the rate sensor's recorded states, which Home Assistant keeps for ten days by default,
  so it reaches back a week at most.

The card asks for the history when it is shown and every 15 minutes after that, and only for what its options need.

## Translating

The card's texts are in `src/localize/languages/`, one JSON file per language, named by its language code, such as
`en.json`, `fi.json` and `pt-br.json` (Brazilian Portuguese). To add a language, copy `en.json` to the new language's
code, such as `sv.json`, and translate the values. A file may name a region, such as `pt-br.json`. It is used for
`pt-BR`, falling back to a file for the language alone (`pt.json`), and then to English. Nothing else needs changing.
The card finds the file by itself and uses it when Home Assistant is set to that language. A text left out falls back
to English. Texts ending in `_short` are what the compact and upright layouts show in place of the longer ones, so keep
them brief.

| Language             | State         |
| -------------------- | ------------- |
| English              | Up to date    |
| Finnish              | Up to date    |
| Brazilian Portuguese | Matches 2.2.3 |

## Development

Requires Node 22.13 or newer.

```
npm install
npm run check
```

`npm run check` typechecks, lints, checks formatting, runs the tests and builds `dist/compact-rain-gauge-card.js`,
which is the file the Marketplace installs and is committed to the repository.

| Path                             | What it contains                                                |
| -------------------------------- | --------------------------------------------------------------- |
| `src/compact-rain-gauge-card.ts` | The card itself, its layouts, and asking for the history        |
| `src/drop.ts`                    | Drawing the drop, its level, scale and rain                     |
| `src/chart.ts`                   | The small charts and their tooltips                             |
| `src/size.ts`                    | The card's height in rows, from its layout and parts            |
| `src/look.ts`                    | Styles shared with the author's other cards                     |
| `src/history.ts`                 | Reading the recorder for the rain of past days and the rate     |
| `src/gauge.ts`                   | Reading the sensors' values and units, the fill and the figures |
| `src/intensity.ts`               | How hard it rains                                               |
| `src/actions.ts`                 | Telling a tap from a hold or a double tap                       |
| `src/editor.ts`                  | The visual editor                                               |
| `src/editor-parts.ts`            | Editor fields shared with the author's other cards              |
| `src/types.ts`                   | The card's options, their defaults and checking them            |
| `src/const.ts`                   | The version, and the numbers the drop is measured by            |
| `src/hass.ts`                    | The types of the parts of Home Assistant the card uses          |
| `src/localize/localize.ts`       | Finding a text in the viewer's language                         |
| `src/localize/languages/`        | The card's texts, one JSON file per language                    |
| `docs/screenshots.json`          | The made-up data the README's screenshots are taken from        |
| `tests/`                         | Tests, run with vitest                                          |

## Contributing

Pull requests are welcome. Open them against the `dev` branch, where the work for the next release is collected.
`main` holds the latest release and moves only when a new one is made, so this README always describes the released
version.

## Support

Hey dude! Help me out for a couple of :beers: or a :coffee:!

<a href="https://www.buymeacoffee.com/jesmak"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-black.png" height="40" alt="Buy me a coffee"></a>

## Thanks

To [@t1gr0u](https://github.com/t1gr0u) for [rain-gauge-card](https://github.com/t1gr0u/rain-gauge-card), which
this card started out from. It has since been rewritten from scratch.

## License

MIT, see [LICENSE](LICENSE).

[releases-shield]: https://img.shields.io/github/release/jesmak/compact-rain-gauge-card.svg?style=for-the-badge
[release-date-shield]: https://img.shields.io/github/release-date/jesmak/compact-rain-gauge-card?style=for-the-badge
[releases]: https://github.com/jesmak/compact-rain-gauge-card/releases
[downloads-shield]: https://img.shields.io/github/downloads/jesmak/compact-rain-gauge-card/total.svg?style=for-the-badge
[marketplace-shield]: https://img.shields.io/badge/Marketplace-Default-green.svg?style=for-the-badge
[marketplace]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=jesmak&repository=compact-rain-gauge-card&category=plugin
[license-shield]: https://img.shields.io/github/license/jesmak/compact-rain-gauge-card.svg?style=for-the-badge
