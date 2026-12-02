# Portfolio 2027

A personal portfolio built with Next.js 16 (App Router), React, TypeScript, and
Tailwind CSS 4. The site currently serves a bilingual landing page at `/`.
English is the default, and visitors can switch to Thai without leaving the page.

## Local development

Use Bun 1.3.14 and Node.js 24. If you use an older Node release, ESLint requires
at least Node 20.19 or 22.13 on the corresponding release line.

```sh
bun install --frozen-lockfile
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Command             | Purpose                                              |
| ------------------- | ---------------------------------------------------- |
| `bun run dev`       | Start the development server                         |
| `bun run build`     | Create a production build                            |
| `bun run start`     | Serve the production build after running `build`     |
| `bun run lint`      | Run ESLint and check formatting with Prettier        |
| `bun run format`    | Format the project with four spaces per indent level |
| `bun run typecheck` | Generate Next.js route types and check TypeScript    |

Commit `bun.lock` with dependency changes. A normal Bun install in a regular Git
checkout enables Husky; linked worktrees skip automatic hook installation.

- **Pre-commit:** Checks formatting on staged files and runs ESLint on staged
  JavaScript and TypeScript. It does not auto-fix files.
- **Pre-push:** Runs lint, typecheck, and the production build.

## Docker

The [Dockerfile](Dockerfile) builds on Alpine for `linux/amd64` and
`linux/arm64`. The builder verifies the Bun download with SHA-256 and installs
dependencies from the lockfile. The runtime serves the Next.js standalone
output with Bun as the non-root `nextjs` user on port 3000.

```sh
docker build -t portfolio-2027 .
docker run --rm -p 3000:3000 portfolio-2027
```

Open [http://localhost:3000](http://localhost:3000). The default image uses the
API client's localhost fallback. The Docker build excludes local
environment files and does not expose an API URL build argument.

## API client

[request.ts](src/lib/request.ts) wraps native `fetch`. Use `request()` for a
`{ data, error, status }` result, or `requestQuery()` when the caller should
receive thrown errors, such as in TanStack Query. Use `json` for a JSON payload
or `body` for native bodies such as `FormData`. Both accept an abort signal
and an optional Zod schema.

Requests take a root-relative path and default to `http://localhost:3000`.
For a different API origin in local development, set `NEXT_PUBLIC_API_URL`
in `.env.local`. Next.js embeds this public value in client code at build time;
do not put credentials in it.

This repository does not currently expose any API endpoints. Once an API serves
`/api/projects`, a query can be defined like this:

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

## Where to make changes

| Path                                                                              | Responsibility                                                          |
| --------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| [src/app/(homepage)/page.tsx](<src/app/(homepage)/page.tsx>)                      | Landing page at `/`                                                     |
| [src/app/localized-intro.tsx](src/app/localized-intro.tsx)                        | Localized intro and Thai/English switch                                 |
| [src/app/globals.css](src/app/globals.css)                                        | Global styles and Tailwind entry point                                  |
| [src/app/providers.tsx](src/app/providers.tsx)                                    | Redux Toolkit, TanStack Query, and i18next providers                    |
| [src/redux/](src/redux/)                                                          | App state, including language selection, with typed Redux hooks         |
| [translate/en.json](translate/en.json) and [translate/th.json](translate/th.json) | i18next dictionaries; update both files when adding a translation key   |
| [src/lib/schemas/contact.ts](src/lib/schemas/contact.ts)                          | Example contact validation schema; no submission handler is implemented |

Use `@/` for imports under `src/` and `@translate/` for dictionaries.
Use `useTranslation()` in Client Components to read localized text. The
language selection is kept in Redux for the current page session and resets
to English on reload.

## License

[MIT](LICENSE)
