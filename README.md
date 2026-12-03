# testing-js-applications

Follow-along for *Testing JavaScript Applications* (Lucas da Costa), with TypeScript + Vitest in a pnpm workspace.

## Apps

- `apps/api` — Express + Prisma (Node / Vitest)
- `apps/ui` — React + Vite (jsdom / Vitest)

## Scripts

```bash
pnpm install
pnpm test          # api + ui
pnpm test:api
pnpm test:ui
pnpm dev:api
pnpm dev:ui
pnpm build
pnpm lint
pnpm format
pnpm typecheck
```
