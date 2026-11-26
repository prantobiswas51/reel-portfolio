# Portfolio

A reels-style developer portfolio. One repository (npm workspaces):

| Folder       | What it is                                  | Dev address                  |
| ------------ | ------------------------------------------- | ---------------------------- |
| `apps/web`   | Visitor site (React)                        | http://localhost:5180        |
| `apps/admin` | Admin panel (React)                         | http://localhost:5181/admin/ |
| `apps/api`   | API for both (Node.js, Express, PostgreSQL) | http://localhost:4000 (`PORT`) |

## First-time setup

Written in TypeScript, styled with Tailwind CSS. Shared types are in `packages/shared`.
Run `npm run typecheck` to check types (`npm run build` does this first).

Needs Node.js 22.18 or newer (it runs the API's TypeScript directly) and a running PostgreSQL server.

1. `npm install`
2. Copy `.env.example` to `.env`, then set `DATABASE_URL` and `ADMIN_PASSWORD`.
3. `npm run db:setup` creates the database and tables.
4. `npm run dev` starts all three apps.

## Production

See [deploy/README.md](deploy/README.md) to deploy to a Linux VPS. A push to
`main` is checked and then deployed by GitHub Actions.

Uploaded videos are stored in `apps/api/uploads`, or in `UPLOAD_DIR` if set.
Back up that folder along with the database.
