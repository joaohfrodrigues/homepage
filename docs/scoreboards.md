# Scoreboards

Stored in Upstash Redis behind a small store interface, so tests use an in-memory store
(`SCORES_STORE=memory`) and a site without Upstash simply shows boards as offline.

Routes in `src/app/api/scores/`, logic in `src/lib/scores/`. Boards (`bica`,
`hall-of-fame`) are declared in `boards.ts`; adding one is a single entry with its score bounds and
ordering.

| Request | Does |
| --- | --- |
| `GET /api/scores?board=bica&limit=10` | Top entries (max 50), edge-cached 30 s |
| `POST /api/scores` `{ board, player, name, score, meta? }` | Saves the browser's best (or latest) entry; returns its rank and the top 10 |
| `POST /api/scores/moderate` `{ board, id, hidden }` | Hides or restores an entry; needs `Bearer $SCORES_ADMIN_SECRET` |

`player` is a random id kept by the browser, so each browser has one entry per board. Nothing is
sent until the visitor chooses to submit.

The server checks scores against the board's bounds, names (2–16 Latin letters, digits and simple
separators, plus a profanity filter) and `meta`, and rate-limits each hashed IP to 5 submissions a
minute. Scores are computed in the browser, so these checks stop casual abuse, not forgery.
