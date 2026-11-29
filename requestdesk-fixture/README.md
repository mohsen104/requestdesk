# RequestDesk API fixture 1.0.0

A supplied local service for the frontend exercise. **Do not implement or change the backend.** Its contract and deterministic scenarios are the same for every candidate. All data is fictional. `reply` means an internal handling note (یادداشت رسیدگی); saving never contacts a customer.

## Start

Use Node.js 22 or newer. No dependencies, account, keys, `npm install`, or internet connection are needed for this service.

```sh
node server.mjs
```

Keep this terminal open. Open <http://127.0.0.1:4177> to check the service or reset its data. Run your frontend in another terminal using your chosen framework. The API base URL is `http://127.0.0.1:4177/api`. HTTP(S) frontend origins on `localhost`, `127.0.0.1`, and `[::1]` are allowed by CORS, including preflight. You may instead configure a frontend dev-server proxy from `/api` to `http://127.0.0.1:4177`; proxy configuration is optional. If port 4177 is occupied, set `REQUESTDESK_PORT` and update your frontend base URL. Do not open frontend files with `file://`.

`npm start` is an alternative. `npm test` runs the supplied fixture checks; these check the supplied service, not your frontend, and do not count as your own project tests.

## Frozen HTTP contract

| Method and path | Success body | Behavior |
| --- | --- | --- |
| `GET /api/health` | `{ "ok": true }` | Health check, no artificial delay |
| `GET /api/requests` | `{ "items": [ ...summaries ] }` | 200 ms delay; fixed order R101–R106 |
| `GET /api/requests/:id` | `{ "item": fullRequest }` | R101: 1200 ms; R102: 150 ms; others: 250 ms |
| `PATCH /api/requests/:id` | `{ "item": savedRequest }` | Every valid save takes 1000 ms |
| `POST /api/reset` | `{ "ok": true }` | Restore all seeds and re-arm the R102 failure |

Successful requests return HTTP 200. List summary fields are `id`, `title`, `customer`, `status`, and `createdAt`. A full request additionally contains `body`, `reply`, and `updatedAt`. Text is plain text. Five requests start as `new` (جدید); R105 starts as `resolved` (رسیدگی‌شده).

The PATCH body must contain exactly these fields:

```json
{ "status": "resolved", "reply": "یادداشت رسیدگی آزمایشی" }
```

Send `Content-Type: application/json`. `status` is `new` or `resolved`; `reply` is a string of at most 2000 JavaScript string code units. A `resolved` request must have a nonblank note (`reply.trim()` is not empty). A `new` request may have an empty note. Valid note text is stored exactly as submitted, including surrounding spaces. Invalid fields or a blank resolved note return 422; malformed JSON returns 400; the wrong content type returns 415. Unknown records return 404. All errors have one shape:

```json
{ "error": { "code": "TEMPORARY_FAILURE", "message": "The save was not applied. Retry the same request." } }
```

## Known scenarios — no randomness or hidden switches

1. Select R101, then R102 before R101 finishes loading. R102's detail response can arrive first. The final UI must belong to the last selected request.
2. The first **valid** PATCH to R102 after a reset or restart waits 1000 ms, then returns **503** with code `TEMPORARY_FAILURE`. It makes **no data change**. Retrying the same payload succeeds. Invalid input does not consume this one-time failure. The failure applies once per running server/reset, not once per browser tab.
3. Every valid save waits 1000 ms, so an accidental double click is observable. A retry after a completed failed request is allowed.
4. Successful saves survive browser refresh and are shared by tabs using this one server. They disappear on reset/restart. Unsaved drafts belong to the frontend. Persisting those drafts across browser refresh is not part of the fixture contract.

Use the reset button on the service home page before repeating a scenario. Reset only when requests have finished, then refresh the frontend. There are no scenario headers, query parameters, random failures, authentication, pagination, external calls, background syncing, or conflict/version mechanism. `Cache-Control: no-store` prevents browser response caching. `updatedAt` uses a fixed baseline plus the number of successful saves to keep each reset reproducible; it is not wall-clock time.

## Included files

- `server.mjs`: small readable server implementation.
- `seed.json`: all six fixed request records.
- `package.json`: convenient start/test commands; no dependencies.
- `server.test.mjs`: checks for the supplied HTTP contract.
- `LICENSE`: MIT permission to reuse and redistribute the supplied fixture.

Commit this supplied folder with your public submission so the reviewer can start the same service. Keep your frontend and its tests separate from the supplied fixture. State your Node version and frontend run/test commands in the project README.

The supplied fixture is MIT-licensed; see `LICENSE`. This license applies to the provided fixture, not automatically to your own submission.
