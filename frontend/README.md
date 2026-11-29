# RequestDesk Frontend

A Persian, right-to-left interface for reviewing support requests and recording internal handling notes. This delivery covers **Stage 1: Preparation**.

## Requirements

- Node.js 22 or newer (verified with 24.22.3).
- pnpm 11.25.0.

## Getting started

Start the supplied API in a terminal from the project root:

```sh
node requestdesk-fixture/server.mjs
```

The service runs at <http://127.0.0.1:4177>. Its home page includes a button to reset the test data. Keep this terminal open.

In another terminal, from the project root:

```sh
cd frontend
pnpm install --frozen-lockfile
pnpm dev
```

Open the URL printed by Vite, usually <http://localhost:5173>. The header displays the API connection status and offers a manual retry when the service is unavailable.

## Stack

| Tool                 | Purpose                                          |
| -------------------- | ------------------------------------------------ |
| React and TypeScript | Typed components and application structure       |
| Vite                 | Development server and production build          |
| Tailwind CSS         | Responsive styling and RTL layout                |
| TanStack Query       | Server-state management and request cancellation |
| Axios                | HTTP client and request timeout                  |
| Zod                  | API response and form validation                 |
| React Hook Form      | Form registration with `zodResolver`             |
| Lucide React         | UI icons through named imports                   |
| Prettier             | Consistent source formatting                     |

Vazirmatn is bundled locally through Fontsource, so the application does not fetch its font from a CDN.

## Stage 1 scope

- Responsive Persian interface with document-level `lang="fa"` and `dir="rtl"`.
- Layout placeholders for the request list, request details, and handling form.
- A real `GET /api/health` check through Axios and TanStack Query, with Zod response validation, cancellation, timeout, and manual retry.
- A disabled form scaffold connected to React Hook Form and a Zod resolver.
- A strict handling schema accepting only `status` and `reply`. Resolved requests require a nonblank note; notes are limited to 2,000 JavaScript string code units. Valid note text retains its original whitespace.
- Lazy-loaded request workspace using `React.lazy` and `Suspense`, producing a separate JavaScript chunk.
- Automatic query and mutation retries disabled so errors remain visible until the user retries explicitly.

Fetching request records, selecting requests, editing notes, saving changes, and the main frontend behavioral test belong to Stage 2. The current form is intentionally disabled and sends no `PATCH` requests. The supplied API and seed data remain unchanged.

## API configuration

The default base URL is `/api`. Vite proxies these requests to `http://127.0.0.1:4177` in development and local preview.

To use another service address, copy `.env.example` to `.env.local`, set the full API base URL including `/api`, and restart Vite:

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:4177/api
```

No environment file is required for the default setup. Variables prefixed with `VITE_` are included in the client bundle; never put secrets in them. See the [supplied service documentation](../requestdesk-fixture/README.md) for its port configuration and reset behavior.

## Commands

Run these commands from `frontend`:

| Command             | Purpose                                    |
| ------------------- | ------------------------------------------ |
| `pnpm dev`          | Start the development server               |
| `pnpm format`       | Format frontend files with Prettier        |
| `pnpm format:check` | Check formatting without changing files    |
| `pnpm typecheck`    | Check TypeScript types                     |
| `pnpm lint`         | Run ESLint                                 |
| `pnpm build`        | Check types and build to `dist/`           |
| `pnpm preview`      | Serve an existing production build locally |

Prettier ignores dependencies, build output, coverage, TypeScript build metadata, and the pnpm lockfile. It does not format or modify the supplied API folder.

The supplied service tests can be run from the project root:

```sh
node --test requestdesk-fixture/server.test.mjs
```

These verify the supplied service contract and do not replace the frontend behavioral test planned for Stage 2.

## Source layout

```text
src/
  components/           Application header, API status, and skeleton primitives
  features/requests/    Lazy-loaded workspace, form scaffold, and handling schema
  lib/                  Axios client and TanStack Query configuration
  App.tsx               Application shell and Suspense boundary
  main.tsx              Entry point and QueryClientProvider
  index.css             Tailwind, local font, and shared styles
```

## Verification

Formatting checks, TypeScript checks, the production build, and the supplied service test passed. Direct API checks covered health, the six request summaries, and reset. Additional checks covered validation boundaries, whitespace preservation, and disabled automatic retries.

The RTL layout and connection-error state were inspected in the preview browser. A successful connection between that browser and the local API was not verified in the execution environment. Mobile visual verification has not been performed.
