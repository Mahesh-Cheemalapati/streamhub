# @streamhub/mocks

Local JSON mock API server for StreamHub. Provides deterministic, zero-dependency data for local development.

## Running

From the monorepo root:
```bash
pnpm mock
```

Or from within this package:
```bash
pnpm start
```

Runs on **http://localhost:4000**

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/profiles` | All profiles |
| GET | `/api/profiles/:id` | Single profile |
| GET | `/api/titles` | All titles |
| GET | `/api/titles/:id` | Single title by ID |
| GET | `/api/titles?slug=<slug>` | Title by slug |
| GET | `/api/rows` | All content rows |
| GET | `/api/profiles/:id/watch-history` | Watch history for profile |
| POST | `/api/watchHistory` | Add watch history entry |
| PATCH | `/api/watchHistory/:id` | Update watch history entry |
| GET | `/api/profiles/:id/watchlist` | Watchlist for profile |
| POST | `/api/watchlist` | Add to watchlist |
| DELETE | `/api/watchlist/:id` | Remove from watchlist |
| GET | `/api/profiles/:id/preferences` | Preferences for profile |
| PATCH | `/api/preferences/:id` | Update preferences |
| GET | `/api/profiles/:id/recommendation-seeds` | Recommendation seeds for profile |

## Data

All data lives in `db.json`. Edits are persisted automatically by json-server during the dev session but reset on next start (committed version is the source of truth).
