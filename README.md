# ForCareBook Client

Next.js web application (TypeScript, Shadcn UI, Tailwind CSS).

## Status
Folder architecture only. The Next.js application has **not** been initialized and no dependencies are installed.

Created so far:
- The route tree for all five surfaces under `src/app`.
- Feature boundaries under `src/features`.
- Layout placeholders, an API client helper, Asia/Dhaka date helpers, and design tokens.

Pending (require approval before creation):
- `package.json`, `next.config.ts`, `tsconfig.json`, Tailwind and PostCSS configuration, `components.json`, Vitest and Playwright configuration.
- These depend on the Next.js and Tailwind versions selected at initialization. Creating them now would lock in unapproved versions.

## Rules
- No business logic in this app; the API owns it.
- Server components by default; `"use client"` only where needed.
- No secrets in client code or `NEXT_PUBLIC_*`.

See `docs/05-ui-ux/` for the IA and design specification.
