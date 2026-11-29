# RequestDesk

A Persian, right-to-left request-handling interface built with React, TypeScript, Tailwind, TanStack Query, Axios, Zod, React Hook Form, and Lucide. The request workspace is lazy-loaded through `React.lazy` and `Suspense`.

## Environment and local execution

Verified with Node.js **24.22.3** and pnpm **11.25.0**. Use Node 24 as specified by `.nvmrc`; the frontend test dependencies require Node 22.22.2+, 24.15+, or 26+. The supplied service requires no installation.

From the project root, start the API in terminal one:

```sh
node requestdesk-fixture/server.mjs
```

In terminal two:

```sh
cd frontend
pnpm install --frozen-lockfile
pnpm dev
```

Open the URL printed by Vite, usually <http://localhost:5173>. Requests use `/api`, proxied by Vite to <http://127.0.0.1:4177>. No environment file is needed. To use a different address, copy `.env.example` to `.env.local`, set `VITE_API_BASE_URL` to the full service address including `/api`, and restart Vite. Client-side environment variables must not contain secrets.

The local font is bundled and needs no CDN. The supplied API and seed data are unchanged. See the [service README](../requestdesk-fixture/README.md) for its port configuration.

## Checks and reset

Run from `frontend`:

```sh
pnpm test
pnpm typecheck
pnpm format:check
pnpm build
```

`pnpm test:watch` runs interactive frontend tests; `pnpm format` formats frontend sources; `pnpm preview` serves an existing build. `pnpm lint` is also available. Formatting excludes generated files, dependencies, and the lockfile.

Run the supplied API test separately from the project root:

```sh
node --test requestdesk-fixture/server.test.mjs
```

To repeat scenarios, wait for pending requests to finish, open <http://127.0.0.1:4177>, click **Reset**, and refresh the frontend. Restarting the service also resets its in-memory records and re-arms the first valid save failure. Successful saves survive browser refresh while that service process remains running. Unsaved drafts are held per request in browser memory and do not survive refresh; the browser warns before leaving with a draft. `reply` is an internal handling note and never sends a message to a customer.

## Core submission and time

Identify the final core commit using the `core-submission` tag after committing this delivery. The tag has not been created or pushed by the assistant. No optional extension is included.

Approximate assisted-session time: preparation **25 minutes** including revisions; implementation **10–15 minutes**. Candidate review and rehearsal time is not included; use your own total elapsed times when submitting.

## Self-assessment

“Done” below means implemented with the stated verification; it does not imply that every scenario was manually run in the preview browser.

| Scenario                          | Status  | Evidence or remaining limitation                                                                                                                                                             |
| --------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S01: Start and read               | Done    | Component test checks all six requests, no-selection state, selected ID, and detail loading.                                                                                                 |
| S02: Out-of-order responses       | Done    | A delayed first response cannot replace the latest selection; queries are keyed by ID and use cancellation.                                                                                  |
| S03: Valid input                  | Done    | UI test rejects blank and whitespace-only resolved notes and caps input at 2,000 code units. Zod also validates the outgoing payload.                                                        |
| S04: Failure, double click, retry | Done    | Component test verifies one pending PATCH, preserved note/status after 503, no false success, and an explicit retry with the same payload.                                                   |
| S05: Leave a draft                | Done    | Component test switches between requests and restores the correct draft and status without leaking them to another form.                                                                     |
| S06: Confirmed persistence        | Done    | Integration test renders the UI against the unmodified real API, saves, remounts with a fresh query cache, and reads the confirmed data.                                                     |
| S07: Connection loss and recovery | Done    | Component test simulates an unavailable API, verifies an explicit error, then recovers through the UI retry button. A live service stop/restart in the preview browser remains unverified.   |
| S08: Keyboard and 390px layout    | Partial | A keyboard-only component test selects, edits, changes status, and submits. Responsive single-column styling is implemented, but the full 390px browser flow has not been visually verified. |

The preview browser displayed the actual RTL application and its read-error state. It could not reach the separately running local service in this execution environment, so a successful full browser flow is not claimed.

## Decision, evidence, and next improvement

Selection stays available during detail loading. During a save, editing and switching requests are temporarily disabled, with an explanation. A synchronous submission guard prevents duplicate operations before React rerenders. Drafts are stored separately by request ID; only a successful server response updates the saved detail and list status. Automatic retries are disabled. Reads already in flight are cancelled before saving so an old read cannot overwrite the confirmed result.

Verification: **9 frontend tests passed**, including the real-service integration test and a regression test for a stale refresh arriving after save. TypeScript, production build, Prettier checks, and the supplied API contract test passed. These tests detect wrong-request rendering, lost drafts, duplicate submissions, false success, and stale data replacing a confirmed save.

First improvement: complete the manual 390px browser check and add a browser regression test for the complete workflow.

An AI coding assistant helped implement the interface, asynchronous behavior, tests, and documentation. The result was checked through the commands above, including tests against the unchanged supplied service; the browser verification limit is documented explicitly.
