# Portfolio 2027

Next.js App Router starter using TypeScript, Tailwind CSS, Zod, TanStack Query,
Redux Toolkit, and i18next.
Dependencies are managed with **Bun**; commit `bun.lock` with dependency changes.

## Getting started

Requires Bun 1.3.14+ and a Node.js version supported by ESLint (20.19+ on
Node 20, 22.13+ on Node 22, or Node 24+).

```sh
bun install
bun run dev
```

Open http://localhost:3000.

## Docker

Build and run the production image:

```sh
docker build -t portfolio-2027 .
docker run --rm -p 3000:3000 portfolio-2027
```

Open http://localhost:3000. The image builds with Bun and runs the Next.js
standalone server as a non-root user.

## Commands

```sh
bun run dev        # Development server
bun run build      # Production build
bun run start      # Serve the production build
bun run lint       # ESLint and Prettier checks
bun run format     # Format the project with 4 spaces per indent level
bun run typecheck  # Generate route types and check TypeScript
```

## Git hooks

`bun install` sets up Husky in a regular checkout. Linked Git worktrees skip
automatic setup so their shared Git configuration stays untouched.

- **Pre-commit:** Prettier checks staged source and content files; ESLint checks
  staged JavaScript and TypeScript. Neither command auto-fixes files.
- **Pre-push:** Runs lint, TypeScript checks, and the production build in order.

## API requests

[The API client](src/lib/request.ts) defaults to `http://localhost:3000`.
Set `NEXT_PUBLIC_API_URL` to a different HTTP(S) origin when needed; Next.js
includes this public value in the client build.

Pass a path that starts with `/`. Use `request()` for a result with
`{ data, error, status }` or `requestQuery()` to throw errors for TanStack Query.
Pass `json` for a JSON request body, or `body` for native bodies such as
`FormData`. An empty response returns `undefined` unless a schema transforms it.

Example query for when a projects endpoint is available:

```ts
import { requestQuery } from "@/lib/request";
import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";

const projectsSchema = z.array(z.object({ id: z.string(), name: z.string() }));

export const projectsQuery = queryOptions({
    queryKey: ["projects"],
    queryFn: ({ signal }) =>
        requestQuery("/api/projects", { signal, schema: projectsSchema }),
});
```

## Structure

- [src/app/(homepage)/page.tsx](<src/app/(homepage)/page.tsx>): home page (Server Component).
- [src/app/layout.tsx](src/app/layout.tsx): root layout and metadata.
- [src/app/globals.css](src/app/globals.css): Tailwind CSS entry point.
- [src/app/providers.tsx](src/app/providers.tsx): Redux, i18next, and TanStack Query providers.
- [src/redux/store.ts](src/redux/store.ts): Redux store factory and TypeScript types. Add reducers here and use the [typed hooks](src/redux/hooks.ts) in Client Components.
- [translate/en.json](translate/en.json) and [translate/th.json](translate/th.json): translation dictionaries. Keep the keys aligned and read them with `useTranslation()` in Client Components.
- [src/lib/schemas/contact.ts](src/lib/schemas/contact.ts): example Zod schema with inferred TypeScript types; no form submission endpoint is implemented.

Use `@/` imports for files in `src`. Keep pages as Server Components by default;
add `"use client"` to components using hooks such as `useQuery` or `useMutation`.

Validate data with Zod, for example:

```ts
import { contactSchema } from "@/lib/schemas/contact";

const result = contactSchema.safeParse(input);
if (result.success) {
    // result.data is validated and typed.
}
```
