# MedhaLalon.org

> **Not Charity, But Empathy** — a guardianship ecosystem connecting talented students from low-income backgrounds with guardians who provide mentorship, advocacy, training, housing, counseling, and job placement.

Two user-facing roles (**Student**, **Guardian**) plus a hidden seeded **Admin** for verification, matching, and moderation. Bilingual (English / বাংলা) from day one. No AI / LLM — matching, recommendations, and risk detection are deterministic rule-based.

## Stack

- Next.js 16 (App Router) · TypeScript · Tailwind v4 · shadcn-style UI
- NextAuth v5 (credentials, JWT session)
- Prisma 6 + PostgreSQL
- next-intl (cookie-based locale)

## Getting started

```bash
# 1. start Postgres
docker compose up -d

# 2. install deps + migrate + seed
npm install
npm run db:migrate
npm run db:seed

# 3. run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Test accounts

The `db:seed` script creates these accounts:

| Role     | Email                      | Password      |
| -------- | -------------------------- | ------------- |
| Admin    | `admin@medhalalon.org`     | `admin123`    |
| Student  | `ayesha@student.test`      | `student123`  |
| Student  | `rakib@student.test`       | `student123`  |
| Student  | `tanzina@student.test`     | `student123`  |
| Guardian | `karim@guardian.test`      | `guardian123` |
| Guardian | `shabana@guardian.test`    | `guardian123` |

Admin has no public signup — use the seeded account or seed your own by editing `prisma/seed.ts`.

## Scripts

| Command              | What it does                          |
| -------------------- | ------------------------------------- |
| `npm run dev`        | Dev server                            |
| `npm run build`      | Production build                      |
| `npm run start`      | Run production build                  |
| `npm run lint`       | ESLint                                |
| `npm run typecheck`  | `tsc --noEmit`                        |
| `npm run db:up`      | Start Postgres container              |
| `npm run db:down`    | Stop Postgres container               |
| `npm run db:migrate` | Apply Prisma migrations               |
| `npm run db:seed`    | Seed admin + demo students/guardians  |
| `npm run db:studio`  | Open Prisma Studio                    |

## Environment

`.env` is created with sensible local defaults. For production set fresh values for:

- `DATABASE_URL`
- `NEXTAUTH_SECRET` / `AUTH_SECRET` (`openssl rand -base64 32`)
- `NEXTAUTH_URL` / `AUTH_URL`

## Localization

Toggle EN ↔ বাংলা via the language switcher in the navbar/sidebar. The chosen locale is stored in the `medha-locale` cookie. All user-visible strings live in `messages/en.json` and `messages/bn.json`.
