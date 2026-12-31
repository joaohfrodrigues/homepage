# joaohfrodrigues.com

João Rodrigues' site: work, projects, guides and photography. The home page (`/`) covers it
all in one moving picture; one of the projects, *The House*, is a pixel-art Lisbon flat (`/house`) you walk around,
a small game of its own.

## How it fits together

- **Site** (`src/`) — Next.js 16 (App Router, TypeScript, Tailwind) on Vercel. Content lives in
    `content/` as Markdown/YAML, edited through Keystatic CMS at `/keystatic`.
- **The house** (`src/game/`, `src/components/house/`) — a Phaser scene with React panels on top.
    Every page under `src/app/(house)/` opens inside it, except that the guides and
    photography read as plain pages when reached from outside the house. See [docs/house.md](./docs/house.md).
- **Home page** (`src/app/page.tsx`, parts in `src/components/living/`) — João as a living body of his own
    data, with the same content as a plain list under it and as plain text at `/llms.txt`.
    See [docs/living-page.md](./docs/living-page.md).
- **Project pages** (`/projects/<slug>`) — the living page opened on that project, with its story under the
    view. Title, blurb and tags come from `content/work.yaml`, the steps from `story.tsx`. A new project
    also needs a subject with that `path` in `views.ts`.
- **Guides and changelog** (`/writing`) — one guide per project, updated as the project changes, and a changelog
    of the interesting weeks. See [docs/guides.md](./docs/guides.md).
- **Work content** (`content/work.yaml`, the Keystatic `work` singleton) — feeds the home page, the project
    pages and `/llms.txt`. The charts are drawn from the periods, so write them as `May 2021 – now`.
    Keep `email` empty, so scrapers don't collect the address. The CV only shows if its file exists
    under `public/`; its source is `docs/joao-rodrigues-cv.tex`, so rebuild the PDF after editing it.
- **Data pipeline** (`backend/`) — a Python job that runs daily in GitHub Actions and commits
    Unsplash photos into `data/photos.db`. The site never calls that API at request time. See [backend/README.md](./backend/README.md).
- **Scoreboards** (`src/lib/scores/`) — the only thing visitors write to: opt-in names and scores
    in Upstash Redis. See [docs/scoreboards.md](./docs/scoreboards.md).

API routes in `src/app/api/`: `photos`, `scores`, `weather` (Lisbon's sky from
Open-Meteo, cached 30 min) and `keystatic`.

## Quick start

```bash
bun install
bun run dev        # http://localhost:3000, CMS at /keystatic
```

No environment variables are needed. Without Upstash the scoreboards show as offline; set
`SCORES_STORE=memory` in `.env.local` to try them locally. Every variable is described in
[.env.example](./.env.example).

```bash
bun run lint && bun run typecheck && bun run build
```

For the Python pipeline: `pip install '.[dev]'`, then see [backend/README.md](./backend/README.md).

## Testing

```bash
bun run test:unit    # Bun unit tests (tests/unit_ts)
npx playwright test  # end-to-end (tests/e2e); never touches Upstash or Open-Meteo
pytest               # pipeline and database (tests/unit_tests)
```

Playwright builds the site (`next build`) and serves it with `next start` on port 3100, so it
never reuses the dev server on 3000. It runs in parallel on half the CPU cores, in Chromium's
new headless mode, which draws the house's WebGL canvas on the GPU. The full suite takes
about 45 s. Useful variations:

```bash
npx playwright test tests/e2e/house-beer.spec.ts  # one spec
E2E_DEV=1 npx playwright test                     # against `next dev` instead, for debugging
E2E_PORT=3200 npx playwright test                 # another port
npx playwright test --workers=1                   # one test at a time
```

A server already listening on the port is reused, so stop a stale one after changing app code.
The e2e build sets `NEXT_PUBLIC_E2E=1`, which exposes the game as `window.__house` for the house
specs (`next dev` always does), and dummy Keystatic GitHub values when none are set.

CI (`.github/workflows/dev.yaml`) runs the pre-commit hooks, pytest, the Bun unit tests and
`pip-audit`.

## Deploying

The site runs on Vercel, which redeploys on every commit, so each photo update triggers a
redeploy. Import the repo (settings in `vercel.json`) and add the variables from `.env.example`,
including `SCORES_ADMIN_SECRET`. The Keystatic variables are needed for
the build itself to pass. For the scoreboards, add **Upstash for Redis** from the Vercel
Marketplace, which sets its URL and token.

After moving hosts, update the Keystatic GitHub OAuth app's callback URL to the new domain.

## Project structure

```text
.github/workflows/  dev.yaml (CI), etl.yaml (photos)
backend/            Python pipeline, SQLite schema and API client
content/            Keystatic content: articles (guide chapters), projects, changelog, work.yaml
data/photos.db      photo database written by the Unsplash pipeline
docs/               guides to the home page, project guides, house, sprites and scoreboards
public/house/       character and furniture atlases, sounds, world-map outlines
scripts/            house asset generators; scripts/sprites/ holds the sprite tools
src/app/            pages: (house)/ inside the house, api/, keystatic/
src/components/     React components: site-*.tsx (every page's skeleton), living/, house/, photography/, writing/, ui/
src/game/           Phaser scene, floor plan, furniture, palette, characters, missions
src/lib/            data access and utilities; scores/ for the scoreboards
tests/              unit_ts/ (Bun), e2e/ (Playwright), unit_tests/ (pytest),
                    local_tests/ (manual, live Unsplash API)
```

## Tech stack

Next.js 16, React 19, Phaser 4, Tailwind 4, Keystatic, Bun · SQLite (`better-sqlite3`) · Upstash
Redis · Unsplash, Open-Meteo · Web Audio API for the house's sound · Playwright, Bun
test, pytest, Ruff · Vercel, GitHub Actions. Characters, plants, rugs, the bed and the trophy
poster come from LimeZu's [Modern Interiors](https://limezu.itch.io/moderninteriors); the rest of
the furniture is drawn in code.

## Documentation

- [docs/living-page.md](./docs/living-page.md) — the home page: its views, colours and rules
- [docs/guides.md](./docs/guides.md) — the project guides and changelog, and how to update them
- [docs/house.md](./docs/house.md) — what's in the house and where its code lives
- [docs/drawing-the-house.md](./docs/drawing-the-house.md) — grid sprites, palette and art tools
- [docs/scoreboards.md](./docs/scoreboards.md) — scoreboard API
- [backend/README.md](./backend/README.md) — pipeline and database
- [tests/unit_tests/fixtures/README.md](./tests/unit_tests/fixtures/README.md) — Unsplash fixtures
- [CLAUDE.md](./CLAUDE.md) — working rules for the repo, including the documentation standard

## License

MIT
