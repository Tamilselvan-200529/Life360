# Life365 (2027 Digital Life Planner & Personal Life Companion)

**Tagline:** Plan. Live. Laugh. Grow.  
**Headline:** *365 Days. 12 Chapters. One Beautiful Story.*

A calm, bilingual (**English & தமிழ்**) digital annual life planner built with React, TypeScript, Vite, Tailwind CSS, Recharts, Framer Motion, and Supabase PostgreSQL.

## Day 1 Highlights

- **Landing Page** — Editorial hero with sunrise artwork, interactive sample planner preview, 12 monthly chapters grid, Monthly Wrapped intro, and optional Tamil Roast Mode intro.
- **Auth & Onboarding** — Email signup/login/logout, forgot-password flow, protected routes, optional Google OAuth, display name, language (`en`/`ta`), timezone, goal categories, and companion personality (`Friendly`, `Motivational`, optional `Tamil Roast`, `Professional`).
- **Personal Dashboard** — Live timezone clock, 2027 year & month progress, goal summary, Top 3 priorities, task checklist, habit streak, upcoming dates, quick mood check-in, recent journal entries, companion voice line, and 7-day Recharts bar chart.
- **Annual Goal Planner** — 8 categories, full CRUD, milestones with auto-progress, deadlines, priorities, filters, and archive/restore.
- **12-Month Planner** — Dedicated themed pages for January–December 2027 with accurate 2027 calendars, opening dialogues (+ Tamil translations), goals, important dates, tasks, and notes.
- **Daily & Weekly Task Planner** — Optional time blocks, Top 3 pinning, rescheduling, pending backlog, and completion/reschedule history audit trail.
- **Habit Tracker** — Configurable weekday schedules, versioned schedule history, monthly tracking grid, true scheduled-day streaks, and completion percentage.
- **Journal & Notes** — Private daily journal, gratitude, brain dump, lessons learned, search, filters, and save feedback.
- **Mood Tracker** — 5 moods, one per day (blank days never inferred), optional note, history, and 365-day Year-in-Pixels foundation grid.
- **Settings & Data Export** — Language, dark/light theme, timezone, companion personality, honest backend status badge, and JSON export.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite 7, Tailwind CSS 3, React Router 6, Lucide React, Framer Motion, Recharts
- **Backend / Database:** Supabase Auth + PostgreSQL with strict Row Level Security (`supabase/migrations/`)
- **Testing:** Node test runner (`npm test`), ESLint (`npm run lint`), Playwright headless browser QA (`node tests/browser.mjs`)
- **Deployment:** Vercel (`vercel.json` SPA rewrites included)

## Getting Started

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

When `.env` credentials are not supplied, Life365 explicitly runs in **Local Browser Mode** (with clear status banners) storing isolated accounts in `localStorage` so nothing is ever fabricated.

### Connect Live Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Run both SQL migrations in the Supabase SQL Editor (in order):
   - `supabase/migrations/202612310001_life365.sql`
   - `supabase/migrations/202612310002_life365_enhancements.sql`
3. Fill `.env` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (never expose `service_role` keys in frontend code).
4. Optional: Enable Google OAuth in Supabase Auth → Providers and set `VITE_GOOGLE_AUTH=true`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server |
| `npm run build` | Type-check (`tsc --noEmit`) and build production bundle |
| `npm run lint` | Run ESLint on `src/` |
| `npm test` | Run unit tests (calendar math, streaks, history, content) |
| `npm run test:browser` | Run end-to-end Playwright QA suite |

## Documentation

- [Implementation Plan](docs/IMPLEMENTATION_PLAN.md)
- [Day 1 Completion Report](docs/DAY_1_COMPLETION_REPORT.md)
