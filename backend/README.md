# Data pipelines

Two Python jobs sync external data into the repo, each on a daily GitHub Actions schedule that
commits the result. The site reads the committed files, never the APIs.

| Pipeline | From → to | Workflow |
| --- | --- | --- |
| `etl.py` | Unsplash → `data/photos.db` (SQLite, read by the site via `better-sqlite3`) | `etl.yaml` |
| `plex_etl.py` | Plex (+ TMDB posters) → one YAML file per title in `content/watch-items/` | `plex-etl.yaml` |

Setup: Python 3.12+, `pip install '.[dev]'`, and a `.env` built from
[.env.example](../.env.example).

## Unsplash (`etl.py`)

Needs `UNSPLASH_ACCESS_KEY` (free tier: 50 requests/hour).

```bash
python backend/etl.py                       # incremental: only photos changed since last sync
python backend/etl.py --full-load           # re-sync everything
python backend/etl.py --test                # 5 photos per collection
python backend/etl.py --fetch-mode details  # also fetch EXIF and location
```

The default `batch` mode uses list endpoints only. `details` calls each photo's endpoint, but only
for photos that don't have EXIF yet. The workflow can be run manually with either mode.

The database has three tables: `photos` (metadata, EXIF, location, stats, URLs), `collections`,
and the `photo_collections` join table, plus an FTS5 table for search. Schema is in `database.py`.
SQLite's `-journal`, `-shm` and `-wal` files are git-ignored.

## Plex (`plex_etl.py`)

Needs `PLEX_URL` and `PLEX_TOKEN`; `TMDB_API_KEY` fills in missing posters.

```bash
python backend/plex_etl.py                     # all of Plex's retained history
python backend/plex_etl.py --since 2026-01-01  # bounded backfill
```

`PLEX_URL` accepts a bare `host`, `host:port` or a full URL — scheme and Plex's default port
are filled in when missing. The run starts by checking `/identity`, so an unreachable server
fails with one readable line instead of a plexapi traceback.

### Reaching Plex from CI

The workflow runs on GitHub-hosted runners, which cannot route to the Pi's LAN address
(`192.168.1.83`), so it joins the tailnet first and `PLEX_URL` names the Pi there:

```text
PLEX_URL=http://100.69.215.119:32400        # or runtipi-rodrigues.<tailnet>.ts.net:32400
```

That needs two repo secrets and one ACL rule, once:

1. In Tailscale → **Settings → OAuth clients**, create a client with the `auth_keys` (write)
   scope and the `tag:ci` tag. Store its id and secret as `TS_OAUTH_CLIENT_ID` / `TS_OAUTH_SECRET`.
2. Add `tag:ci` to `tagOwners` in the tailnet policy file, and let it reach Plex:

    ```json
    { "action": "accept", "src": ["tag:ci"], "dst": ["runtipi-rodrigues:32400"] }
    ```

Without that rule the runner joins the tailnet fine and Plex still answers nothing. Both steps
gate on `TS_OAUTH_CLIENT_ID`: until it is set, the job skips Tailscale and reports Plex as
unreachable.

What ends up on the site:

- A series appears once at least 3 episodes are watched, dated by the latest one.
- Only titles rated **8/10 or higher** in Plex are shown. The rest get `hidden: true`.
- A manual `hidden` change in Keystatic sticks until the title is re-rated in Plex.
- Hidden entries older than a year are deleted, unless manually un-hidden.
- Every other field is overwritten on each sync, so fix watch dates in Plex, not in Keystatic.

Posters are stored as token-free Plex paths; `/api/watch-poster` adds the token server-side.

## Layout

```text
database.py      SQLite schema and writes
db_service.py    Python read queries (tests and ad-hoc inspection; the site uses src/lib/photos.ts)
etl.py           Unsplash pipeline
plex_etl.py      Plex pipeline
slug.py          URL slugs shared by both
providers/       Unsplash and TMDB clients
../config.py     shared settings read from the environment
```

## Testing

```bash
pytest                                     # tests/unit_tests
python tests/local_tests/test_unsplash_api.py  # manual check against the live API
```
