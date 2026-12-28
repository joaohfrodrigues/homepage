# Data pipeline

A Python job syncs external data into the repo on a daily GitHub Actions schedule and commits the
result. The site reads the committed file, never the API.

| Pipeline | From → to | Workflow |
| --- | --- | --- |
| `etl.py` | Unsplash → `data/photos.db` (SQLite, read by the site via `better-sqlite3`) | `etl.yaml` |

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

## Layout

```text
database.py      SQLite schema and writes
db_service.py    Python read queries (tests and ad-hoc inspection; the site uses src/lib/photos.ts)
etl.py           Unsplash pipeline
slug.py          URL slugs
providers/       Unsplash client
../config.py     shared settings read from the environment
```

## Testing

```bash
pytest                                     # tests/unit_tests
python tests/local_tests/test_unsplash_api.py  # manual check against the live API
```
