# media-card



<!-- Auto Generated Below -->


## Properties

| Property                 | Attribute            | Description                                          | Type                  | Default     |
| ------------------------ | -------------------- | ---------------------------------------------------- | --------------------- | ----------- |
| `cardTitle` _(required)_ | `card-title`         |                                                      | `string`              | `undefined` |
| `completionPercent`      | `completion-percent` | 0–100, shows a progress bar when between 1 and 99    | `number`              | `0`         |
| `inWatchlist`            | `in-watchlist`       |                                                      | `boolean`             | `false`     |
| `isNewRelease`           | `is-new-release`     | Shows a NEW badge in the top-left corner             | `boolean`             | `false`     |
| `isTrending`             | `is-trending`        | Shows a TRENDING badge in the top-left corner        | `boolean`             | `false`     |
| `matchScore`             | `match-score`        | Personalised match score 0–100, shown as "92% Match" | `number \| undefined` | `undefined` |
| `rating` _(required)_    | `rating`             |                                                      | `string`              | `undefined` |
| `thumbnail` _(required)_ | `thumbnail`          |                                                      | `string`              | `undefined` |
| `titleId` _(required)_   | `title-id`           | The title's unique ID, emitted on click events       | `number`              | `undefined` |
| `type` _(required)_      | `type`               | 'movie' \| 'series'                                  | `string`              | `undefined` |
| `year` _(required)_      | `year`               |                                                      | `number`              | `undefined` |


## Events

| Event             | Description | Type                                              |
| ----------------- | ----------- | ------------------------------------------------- |
| `cardClick`       |             | `CustomEvent<number>`                             |
| `watchlistToggle` |             | `CustomEvent<{ titleId: number; add: boolean; }>` |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
