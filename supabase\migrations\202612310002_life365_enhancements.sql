-- Day 1 schema enhancements (additive, preserves 202612310001_life365.sql)
begin;

alter table public.goals
  add column if not exists description text not null default '' check (length(description) <= 2000);

alter table public.tasks
  add column if not exists notes text not null default '' check (length(notes) <= 2000),
  add column if not exists is_top_three boolean not null default false;

alter table public.habits
  add column if not exists category text not null default 'general' check (length(category) <= 40),
  add column if not exists color text not null default '#52796F' check (color ~ '^#[0-9A-Fa-f]{6}$');

alter table public.mood_logs
  add column if not exists note text not null default '' check (length(note) <= 500);

alter table public.important_dates
  add column if not exists category text not null default 'personal' check (category in ('personal','birthday','deadline','festival','travel','other'));

commit;
