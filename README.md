# StreamHub — Polyglot Micro-Frontend Monorepo

A production-quality demonstration of a polyglot micro-frontend architecture using **Turborepo** and **pnpm workspaces**. Six independent framework apps (React, Angular, Vue, Svelte, Lit) are composed by a React shell, sharing design tokens, web-component UI, API utilities, and global state.

---

## Architecture Overview

```
streamhub/
├── apps/
│   ├── shell-react/       React 18  · port 3000  · MFE shell + routing
│   ├── home-react/        React 18  · port 3001  · Home / hero + content rows
│   ├── browse-angular/    Angular 17 · port 3002  · Browse + genre filter
│   ├── player-vue/        Vue 3      · port 3003  · Video player + playback controls
│   ├── watchlist-svelte/  Svelte 4   · port 3004  · Watchlist grid
│   └── profile-lit/       Lit 3      · port 3005  · Profile + preference editor
└── packages/
    ├── types/             Shared TypeScript interfaces (zero runtime)
    ├── ui-tokens/         CSS custom properties (design tokens)
    ├── ui-stencil/        Stencil web components (framework-agnostic)
    ├── ui-react/          React wrappers for Stencil components
    ├── ui-angular/        Angular NgModule + schema for Stencil
    ├── ui-vue/            Vue plugin for Stencil custom elements
    ├── api/               Typed fetch utilities + endpoint helpers
    ├── store/             Nano Stores: atoms, actions, selectors
    ├── recommender/       Pure-TS recommendation scoring engine
    └── mocks/             json-server mock API (port 4000)
```

### Key Architectural Decisions

| Concern | Solution |
|---|---|
| Shared UI | Stencil web components — run in any framework via shadow DOM |
| Shared State | Nano Stores — tiny, framework-agnostic, reactive atoms |
| Design Tokens | CSS custom properties from `@streamhub/ui-tokens` |
| Recommendations | Pure-TS pipeline with 7 weighted scoring modules |
| Build Orchestration | Turborepo with dependency-aware task graph |
| Package Linking | pnpm `workspace:*` protocol |

---

## Prerequisites

| Tool | Version |
|---|---|
| Node.js | ≥ 18.17 |
| pnpm | ≥ 8.x (`npm install -g pnpm`) |

---

## Getting Started

### 1. Install dependencies

```bash
pnpm install
```

### 2. Start the mock API

```bash
pnpm mock
```

This starts `json-server` on **http://localhost:4000** serving `packages/mocks/db.json`.

Available endpoints:
- `GET /titles`, `GET /titles/:id`, `GET /titles?slug=<slug>`
- `GET /rows`, `GET /rows?key=<key>`
- `GET /profiles`, `GET /profiles/:id`
- `GET /watchlist?profileId=<id>`, `POST /watchlist`, `DELETE /watchlist/:id`
- `GET /watchHistory?profileId=<id>`, `POST /watchHistory`, `PATCH /watchHistory/:id`
- `GET /preferences?profileId=<id>`, `PATCH /preferences/:id`
- `GET /recommendationSeeds?profileId=<id>&context=<context>`

### 3. Start all apps (development)

In a new terminal:

```bash
pnpm dev
```

Turborepo starts all six apps concurrently. Open:

| App | URL |
|---|---|
| Shell (entry point) | http://localhost:3000 |
| Home | http://localhost:3001 |
| Browse | http://localhost:3002 |
| Player | http://localhost:3003 |
| Watchlist | http://localhost:3004 |
| Profile | http://localhost:3005 |

> **Note:** Start with http://localhost:3000 — the shell app handles routing and composes the other MFEs.

### 4. Start only the shell

```bash
pnpm dev:shell
```

---

## Available Scripts

Run from the monorepo root:

| Script | Description |
|---|---|
| `pnpm dev` | Start all apps in development mode |
| `pnpm dev:shell` | Start only the shell app |
| `pnpm build` | Production build of all packages + apps |
| `pnpm lint` | ESLint across the entire monorepo |
| `pnpm type-check` | TypeScript type-check all packages |
| `pnpm test` | Run all test suites |
| `pnpm clean` | Remove all `dist/` and `node_modules/.cache` |
| `pnpm mock` | Start the json-server mock API |

---

## Package Deep Dives

### `@streamhub/types`

Zero-runtime TypeScript interfaces shared by every app and package. Key types:

- `Profile` — user profile with `ageGroup` and `avatarColor`
- `Title` — content item with `genres`, `mood`, `pace`, `contentType`
- `WatchlistEntry` — join table: `{ profileId, titleId, addedAt }`
- `WatchHistoryEntry` — `{ completionPercent, liked, lastWatchedAt }`
- `RecommendationResult` — scored result with `topReason` explanation string

### `@streamhub/ui-tokens`

Pure CSS custom properties. Import in any app:

```css
@import '@streamhub/ui-tokens/src/index.css';
```

Token categories: colors, spacing (`--space-0` → `--space-32`), typography, border radius, shadows.

### `@streamhub/ui-stencil`

Five Stencil web components with shadow DOM:

| Component | Key Props | Events |
|---|---|---|
| `<app-button>` | `label`, `variant`, `size`, `loading`, `disabled` | `buttonClick` |
| `<media-card>` | `title`, `thumbnail`, `type`, `year`, `rating`, `inWatchlist`, `completionPercent` | `cardClick`, `watchlistToggle` |
| `<app-badge>` | `label`, `variant` | — |
| `<loading-skeleton>` | `variant`, `count` | — |
| `<row-title>` | `label`, `href` | — |

### `@streamhub/store`

Nano Stores atoms + computed stores + async actions:

```ts
import {
  $currentProfile,        // atom<Profile | null>
  $watchlist,             // atom<WatchlistEntry[]>
  $titleCache,            // atom<Map<number, Title>>
  $rowCache,              // atom<ContentRow[]>
  $watchHistory,          // atom<WatchHistoryEntry[]>
  $recommendations,       // atom<Map<string, RecommendationCache>>
  $ui,                    // atom<ShellUiState>
  bootstrapApp,           // async: fetches initial data into all stores
  addTitleToWatchlist,    // optimistic add with API rollback
  removeTitleFromWatchlist,
  computeRecommendations, // runs recommender engine, caches 5 min
} from '@streamhub/store';
```

`bootstrapApp()` fetches profiles + titles + rows in parallel, then fetches the current profile's watchlist and watch history.

### `@streamhub/recommender`

Pure TypeScript recommendation engine with no framework dependencies:

**Scoring modules** (weights for home pipeline):

| Module | Weight | Description |
|---|---|---|
| Genre | 0.30 | Seed overlap + preference blend (60/40) |
| Completion | 0.20 | Avg completion % and liked rate for similar titles |
| Mood | 0.15 | Exact mood match vs seeds and prefs |
| Popularity | 0.10 | `candidate.popularity / 100` |
| Recency | 0.10 | Release year + 14-day watch boost |
| Pace | 0.10 | Distance-based: same=1.0, ±1=0.5, ±2=0.0 |
| Penalty | −0.15 | Disliked genres, already-seen (>80%), disliked items |

Three pipelines with adjusted weights:
- `getHomeRecommendations()` — balanced; genre 0.30
- `getPlayerRecommendations()` — "more like this"; genre 0.35, mood 0.20
- `getWatchlistRecommendations()` — completion-boosted; completion 0.25

### `@streamhub/api`

Typed `fetch` wrappers using `VITE_API_URL` (defaults to `http://localhost:4000`):

```ts
import { getTitles, getWatchlist, addToWatchlist } from '@streamhub/api';
```

---

## Environment Variables

Each Vite app reads `VITE_API_URL`. Create a `.env.local` in the app directory to override:

```
VITE_API_URL=http://localhost:4000
```

---

## Adding a New Package

1. Create `packages/my-package/package.json` with `"name": "@streamhub/my-package"`
2. Add to `pnpm-workspace.yaml` (already covered by `packages/*`)
3. Reference from apps with `"@streamhub/my-package": "workspace:*"`
4. Run `pnpm install` to link

---

## Testing

StreamHub uses **Vitest** for unit and component tests and **Playwright** for end-to-end tests.

### Unit & Component Tests (Vitest)

Run all unit tests once:

```bash
pnpm test:unit
```

Watch mode (re-runs on file change):

```bash
pnpm test:watch
```

Coverage report (outputs to `coverage/`):

```bash
pnpm test:coverage
```

#### What Vitest covers

| Package | Test scope |
|---|---|
| `@streamhub/store` | Atoms, selectors, and async actions (watchlist, bootstrap, profile selection). Optimistic updates and rollback paths are covered. |
| `@streamhub/recommender` | All 7 scoring modules (genre, mood, pace, completion, popularity, recency, penalty) and the rank-results utility. Pipeline integration for `getHomeRecommendations`. |
| `@streamhub/api` | Typed fetch wrappers for titles, watchlist, and watchHistory endpoints. Fetch is stubbed with `vi.stubGlobal`. |
| `apps/shell-react` | `HeroBanner` and `ContentRow` React components via `@testing-library/react`. The `useHomeRows` hook. Stencil web components are stubbed to an empty module so jsdom doesn't crash. |

Test files live next to the source they test (`src/**/*.test.ts` / `src/**/*.test.tsx`). Vitest globals (`describe`, `it`, `expect`, `beforeEach`, `vi`) are available everywhere without explicit imports — configured via `globals: true` in each package's `vitest.config.ts`.

### End-to-End Tests (Playwright)

Run against a live dev server (Playwright starts the servers automatically):

```bash
pnpm test:e2e
```

Interactive UI mode:

```bash
pnpm test:e2e:ui
```

Headed (visible browser):

```bash
pnpm test:e2e:headed
```

#### Setup required for E2E

The Playwright config (`playwright.config.ts`) spins up both servers automatically using `webServer`:

1. Mock API on **port 4000** — `pnpm --filter @streamhub/mocks mock`
2. Shell app on **port 3000** — `pnpm --filter shell-react dev`

If the servers are already running (`reuseExistingServer: true`) Playwright will use them as-is.

#### What Playwright covers

| Spec file | User journey |
|---|---|
| `profile-selection.spec.ts` | Root route shows profile tiles; selecting a tile navigates to `/home` |
| `home-rows.spec.ts` | Hero banner, content rows, and media cards render after profile selection |
| `browse-catalog.spec.ts` | `/browse` loads media cards with fallback gradients |
| `search-flow.spec.ts` | Search input filters cards; empty state for no-match query; clearing restores all |
| `watchlist-flow.spec.ts` | Add from hero → appears in `/watchlist`; remove updates count |
| `player-flow.spec.ts` | Play button navigates to `/player/:slug`; player page renders title info |
| `profile-switching.spec.ts` | Profile-specific hero content, recommendations, and watchlist isolation |

---

## Tech Stack Summary

| Layer | Technology |
|---|---|
| Monorepo | Turborepo + pnpm workspaces |
| Shell | React 18 + React Router 6 |
| Home | React 18 + Nano Stores |
| Browse | Angular 17 (standalone components) |
| Player | Vue 3 (Composition API) |
| Watchlist | Svelte 4 |
| Profile | Lit 3 (LitElement + decorators) |
| Web Components | Stencil 4 (shadow DOM) |
| State | Nano Stores (`atom`, `computed`) |
| Build | Vite 5 |
| Types | TypeScript 5.3 strict |
| Mock API | json-server 0.17 |
| Styling | CSS custom properties (no CSS-in-JS) |
