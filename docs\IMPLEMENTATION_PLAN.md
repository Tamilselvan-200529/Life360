# Life365 · Day 1 Implementation Plan

Aligned with **`Life365_2027_Product_Documentation.docx`** (v1.0, 29 December 2026, all 10 pages reviewed) and the Day 1 Development Master Prompt.

The original Word document in Downloads supplies the monthly wording and Tamil examples. Use a subset of the documented triggers for Day 1, and keep the full monthly review workflow for Day 2.

## Product Foundation
- **Name & Tagline:** Life365 — *Plan. Live. Laugh. Grow.*
- **Headline:** *365 Days. 12 Chapters. One Beautiful Story.*
- **Target Launch:** January 1, 2027 (responsive web + PWA-ready architecture; Day 1 covers P0 core).
- **Design System:** Warm Ivory (`#F8F7F2`), Sage Green (`#52796F`), Charcoal (`#202922`), Muted Gold (`#D4A373`), full light & dark mode, unique accessible monthly palettes for Jan–Dec 2027, bilingual English / Tamil (`en` / `ta`).

## Architecture & Data Strategy
1. **Calendar & Timezone Model (`src/model.ts`):** All planner dates use ISO `YYYY-MM-DD` strings computed in the user's selected time zone (`dateIn`), independent of UTC timestamps. Event timestamps (`created_at`, `updated_at`, `completed_at`) remain UTC ISO strings.
2. **Backend & Auth (`src/platform.tsx`, `src/lib/supabase.ts`):**
   - Primary backend: **Supabase Auth + PostgreSQL** via `@supabase/supabase-js` using `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (or `VITE_SUPABASE_ANON_KEY` fallback). Never exposes service-role keys.
   - Explicit Local Sandbox mode: On localhost when Supabase env vars are absent, the UI clearly states **"Supabase not connected — Local Browser Mode"** and never fabricates a cloud connection. Users can create separate local accounts, test onboarding, CRUD, refresh persistence, and account isolation in `localStorage` without uploading data anywhere.
3. **Database Schema (`supabase/migrations/202612310001_life365.sql`):**
   - 13 core tables: `profiles`, `user_settings`, `goals`, `goal_milestones`, `tasks`, `task_history`, `habits`, `habit_logs`, `journal_entries`, `notes`, `mood_logs`, `important_dates`, `monthly_reviews`.
   - Day 2 extension table: `planner_items` (`vision`, `finance`, `memory`, `bucket`, `letter`, `badge`, `year_review`, `carry_forward`, `recap_card`).
   - Enforced RLS (`auth.uid() = user_id`), composite ownership foreign keys (`(user_id, goal_id)`, `(user_id, task_id)`, `(user_id, habit_id)`), unique daily constraints on `mood_logs(user_id, day)` and `habit_logs(user_id, habit_id, day)`, `life_touch()` timestamps, and `life_task_event()` task history trigger.
   - Minor Day 1 enhancement migration (`supabase/migrations/202612310002_life365_enhancements.sql`) adds goal descriptions, task notes and pins, habit colors and categories, date categories and mood notes. Monthly notes use kind 5 on the first day of the month. Apply both migrations before using cloud accounts.

## Folder Structure
```
docs/
  IMPLEMENTATION_PLAN.md
  DAY_1_COMPLETION_REPORT.md
public/
  leaf.svg
supabase/
  migrations/
    202612310001_life365.sql
    202612310002_life365_enhancements.sql
src/
  main.tsx
  style.css
  model.ts                  # Pure types, calendar math, streaks, task history rules
  content.ts                # 12 monthly themes, exact dialogues + Tamil, categories, companion voices
  components/Intro.tsx      # Public preview and bilingual controls
  platform.tsx              # Auth + data context (Supabase real client + explicit local mode)
  lib/supabase.ts           # Supabase client factory & honest config status
  components/ui/            # Reusable Shadcn-style UI primitives (Button, Card, Input, Badge, Modal, etc.)
  components/Layout.tsx     # Desktop collapsible sidebar + mobile header & bottom nav
  components/QuickAdd.tsx   # Global quick-add modal (task, goal, habit, note, journal, mood, date)
  components/Illustrations.tsx # Original SVG botanical/chapter artwork
  pages/
    Landing.tsx             # Marketing landing page w/ dashboard preview, Monthly Wrapped & Roast intro
    Auth.tsx                # Login, signup, forgot password, optional Google OAuth
    Onboarding.tsx          # Display name, language, timezone, goal categories, companion personality
    Dashboard.tsx           # Real-data personal dashboard + Recharts mini progress visual
    Goals.tsx               # Annual goal planner w/ milestones, filters, progress, archive
    Monthly.tsx             # 12-month chapter planner (Jan–Dec 2027) w/ calendar, themes, dialogues
    Planner.tsx             # Daily & weekly task planner w/ time blocking, rescheduling & history
    Habits.tsx              # Custom habit tracker w/ schedules, monthly grid, true streaks
    Journal.tsx             # Journal entries + Notes (Brain Dump, Gratitude, Lessons Learned)
    Mood.tsx                # 5-option daily mood check-in + Year in Pixels data readiness grid
    Settings.tsx            # Profile, language, personality, theme, timezone, JSON export, sign out
    Day2Preview.tsx          # Honest Day 2 readiness overview (no fake functional stubs)
tests/
  model.test.mjs            # Node unit tests for calendar, timezone, streaks, history
```

## Day 1 Milestones
- **Phase 1:** Project setup, Tailwind design tokens, SQL migrations, typed pure domain logic.
- **Phase 2:** High-craft bilingual Landing Page.
- **Phase 3:** Auth (email login/signup/forgot/logout, optional Google), Protected Routes, Onboarding.
- **Phase 4–10:** Dashboard, Annual Goals, 12-Month Planner, Daily/Weekly Planner, Habit Tracker, Journal & Notes, Mood Tracker, Settings & Data Export.
- **Day 2 Readiness:** `monthly_reviews` + `planner_items` schema, `task_history` audit trail, `mood_logs` Year-in-Pixels grid foundation, companion personality engine (`friendly`, `motivational`, `tamil_roast`, `professional`).
- **QA:** `tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`, and live browser inspection across desktop/tablet/mobile, light/dark, EN/TA, auth isolation, and refresh persistence.
