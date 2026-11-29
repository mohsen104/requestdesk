# RequestDesk

Phase 1 (Preparation) deliverable, based on the provided starter project and the approved Persian, right-to-left (RTL) design.

## Product Overview

RequestDesk enables operators to review requests, update their status, add internal notes, and clearly understand which changes have been successfully persisted.

During the implementation phase, user input must be protected against selection changes, delayed responses, and failed save operations.

## Getting Started

### Prerequisites

- Node.js 22 or later
- pnpm

Environment used to verify this deliverable:

- Node.js 24.22.3
- pnpm 11.25.0

### 1. Start the API Server

From the `requestdesk` root directory, run:

```sh
node requestdesk-fixture/server.mjs
```

The API service dashboard and data reset functionality are available at:

http://127.0.0.1:4177

### 2. Start the Frontend

Open a second terminal from the project root and run:

```sh
cd frontend
pnpm install --frozen-lockfile
pnpm dev
```

Open the URL displayed in the Vite terminal, typically:

http://localhost:5173

When the API server is running, a successful connection indicator should appear at the top of the page.

If the service is unavailable, an error message and a manual retry button will be displayed.

### Environment Configuration

By default, frontend requests are sent to `/api` and forwarded through the Vite development proxy to:

```text
http://127.0.0.1:4177/api
```

No additional environment configuration is required for the default setup.

To use a different API address:

1. Copy `frontend/.env.example` to `frontend/.env.local`.
2. Set `VITE_API_BASE_URL` to the complete API base URL, including the `/api` suffix.
3. Restart the Vite development server.

Refer to the API service documentation for instructions on changing the server port.

Environment variables prefixed with `VITE_` are exposed to the client and must not contain sensitive information.

## Technology Stack

| Technology | Purpose |
|---|---|
| React | User interface development |
| TypeScript | Static typing and type safety |
| Vite | Development server and build tooling |
| Tailwind CSS | Responsive styling and layout |
| TanStack Query | Server state and request lifecycle management |
| Axios | HTTP client |
| Zod | Schema and response validation |
| React Hook Form | Form state management |
| Lucide React | User interface icons |
| Prettier | Consistent code formatting |
| Vazirmatn | Locally hosted Persian typography |
| pnpm | Package management |

## Implementation Scope

The following features have been implemented as part of Phase 1:

- Responsive Persian user interface with `lang="fa"` and `dir="rtl"` configuration.
- Tailwind CSS styling and locally hosted Vazirmatn font, eliminating the need for an external font CDN after installation.
- Request list, request details, and disabled form placeholders based on the approved design. These placeholders do not represent fetched data.
- Real API connectivity verification through `GET /api/health` using Axios and TanStack Query.
- Request timeout handling, cancellation support, and manual retry functionality.
- Runtime API response validation using Zod.
- Form foundation using React Hook Form and `zodResolver`, including validation schemas for request status and internal notes.
- Lazy loading of the request workspace using `React.lazy` and `Suspense`, generating a separate JavaScript chunk for `RequestWorkspace` during production builds.
- Named icon imports from `lucide-react`.
- Prettier configuration for consistent frontend code formatting.
- Preservation of the original API service and fixture data without modifications.

## Out of Scope

According to the preparation requirements, the following functionality is reserved for **Phase 2 (Implementation)**:

- Fetching and displaying requests