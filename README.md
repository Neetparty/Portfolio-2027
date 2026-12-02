# Portfolio 2027

Next.js App Router starter using TypeScript, Tailwind CSS, Zod, and TanStack Query.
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
bun run lint       # ESLint
bun run typecheck  # Generate route types and check TypeScript
```

## Git hooks

`bun install` sets up Husky in a regular checkout. Linked Git worktrees skip
automatic setup so their shared Git configuration stays untouched.

- **Pre-commit:** Prettier checks staged source and content files; ESLint checks
  staged JavaScript and TypeScript. Neither command auto-fixes files.
- **Pre-push:** Runs lint, TypeScript checks, and the production build in order.

## Structure

- [src/app/page.tsx](src/app/page.tsx): home page (Server Component).
- [src/app/layout.tsx](src/app/layout.tsx): root layout and metadata.
- [src/app/globals.css](src/app/globals.css): Tailwind CSS entry point.
- [src/app/providers.tsx](src/app/providers.tsx): TanStack Query provider, with an isolated client per mounted app and a 60-second stale time.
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
