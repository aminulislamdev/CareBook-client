# ForCareBook Client

Next.js App Router + React + TypeScript + Tailwind CSS v4 + shadcn/ui frontend for ForCareBook.

## Structure
```
apps/web/
├── src/
│   ├── app/                  # App Router route groups: (public), (auth), (patient),
│   │                         # (doctor), (clinic), (admin), (shared), /403, /api/auth
│   ├── components/
│   │   ├── home/             # home page sections
│   │   ├── auth/             # sign-in/register forms, session/menu providers
│   │   ├── patient/          # patient appointment list, card, booking review
│   │   ├── doctor/           # discovery, profile, availability picker, doctor actions
│   │   ├── layouts/          # role shells (PublicShell, PatientShell, ProviderShell, ...)
│   │   ├── shared/           # Logo, PasswordInput
│   │   └── ui/               # shadcn/ui primitives
│   ├── lib/
│   │   ├── api/              # typed API client + server-side API_ORIGIN
│   │   ├── auth/             # Better Auth client/proxy, session, role gates
│   │   ├── datetime/         # Asia/Dhaka formatting helpers
│   │   └── validation/       # slug validation
│   ├── constants/            # static marketing copy and navigation links
│   ├── hooks/                # custom React hooks
│   ├── styles/               # design tokens
│   └── types/                # API and session TypeScript contracts
├── tests/                    # unit logic tests (node --test); e2e reserved for Playwright
├── .env / .env.local / .env.example
└── components.json           # shadcn/ui configuration
```

## Environment
- Server-side `API_URL` (in `.env` or `.env.local`) sets the Express API origin for Server Components and the auth proxy.
- `NEXT_PUBLIC_APP_URL` / `NEXT_PUBLIC_API_URL` are the only browser-safe values.
- Never place backend secrets in this application.

## Scripts
| Script | Command |
| --- | --- |
| `npm run dev` | `next dev` |
| `npm run build` | `next build` |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | `node --test tests/unit/*.test.mjs` |

## Rules
- The API owns business rules; this app renders UI and validates for UX only.
- Server Components by default; `"use client"` only where needed.
- All protected pages enforce server-side role checks (`lib/auth/require-role.ts`).

See `../../docs/05-ui-ux/` for IA and design specification.
