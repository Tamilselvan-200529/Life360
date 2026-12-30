begin;
create function public.life_touch() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  new.created_at = old.created_at;
  new.id = old.id;
  return new;
end $$;

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null check (length(btrim(name)) between 1 and 60),
  language text not null check (language in ('en','ta')),
  timezone text not null, categories smallint[] not null default '{}',
  personality smallint not null check (personality between 0 and 3), unique(user_id)
);

create table public.user_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  dark boolean not null default false, preferences jsonb not null default '{}', unique(user_id)
);

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  title text not null check(length(btrim(title)) between 1 and 160), category smallint not null check(category between 0 and 7),
  deadline date not null, priority smallint not null check(priority between 0 and 2),
  progress smallint not null check(progress between 0 and 100), archived boolean not null default false,
  month smallint check(month between 1 and 12), unique(user_id,id)
);

create table public.goal_milestones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  goal_id uuid not null, title text not null check (length(btrim(title)) between 1 and 160),
  done boolean not null default false, foreign key(user_id,goal_id) references public.goals(user_id,id) on delete cascade
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  title text not null check(length(btrim(title)) between 1 and 160), day date not null,
  priority smallint not null check(priority between 0 and 2), start_time time, end_time time,
  completed_at timestamptz, unique(user_id,id), check(end_time is null or (start_time is not null and end_time>start_time))
);

create table public.task_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  task_id uuid not null, old_day date not null, new_day date not null, completed_at timestamptz,
  event text not null check(event in ('rescheduled','completed','reopened')),
  foreign key(user_id,task_id) references public.tasks(user_id,id) on delete cascade
);

create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  title text not null check(length(btrim(title)) between 1 and 160), start_day date not null,
  days smallint[] not null check(cardinality(days)>0 and days <@ array[0,1,2,3,4,5,6]::smallint[]),
  schedule jsonb not null default '[]', unique(user_id,id)
);

create table public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  habit_id uuid not null, day date not null, unique(user_id,habit_id,day),
  foreign key(user_id,habit_id) references public.habits(user_id,id) on delete cascade
);

create table public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  title text not null check(length(btrim(title)) between 1 and 160), body text not null check(length(btrim(body)) between 1 and 20000),
  day date not null, kind smallint not null check(kind between 0 and 4)
);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  title text not null check(length(btrim(title)) between 1 and 160), body text not null check(length(btrim(body)) between 1 and 20000),
  day date not null, kind smallint not null check(kind between 0 and 5)
);

create table public.mood_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  day date not null, mood smallint not null check(mood between 0 and 4), unique(user_id,day)
);

create table public.important_dates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  title text not null check(length(btrim(title)) between 1 and 160), day date not null
);

create table public.monthly_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  month date not null check(extract(day from month)=1), recap jsonb not null default '{}', reflection text, unique(user_id,month)
);

create table public.planner_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  kind text not null check(kind in ('vision','finance','memory','bucket','letter','badge','year_review','carry_forward','recap_card')), day date not null, content jsonb not null default '{}'
);

do $$
declare t text;
begin
  foreach t in array array['profiles', 'user_settings', 'goals', 'goal_milestones', 'tasks', 'task_history', 'habits', 'habit_logs', 'journal_entries', 'notes', 'mood_logs', 'important_dates', 'monthly_reviews', 'planner_items'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from public, anon, authenticated',t);
    execute format('grant select,insert,update,delete on public.%I to authenticated',t);
    execute format('create policy own_select on public.%I for select to authenticated using ((select auth.uid())=user_id)',t);
    execute format('create policy own_insert on public.%I for insert to authenticated with check ((select auth.uid())=user_id)',t);
    execute format('create policy own_update on public.%I for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id)',t);
    execute format('create policy own_delete on public.%I for delete to authenticated using ((select auth.uid())=user_id)',t);
    execute format('create trigger touch before update on public.%I for each row execute function public.life_touch()',t);
    execute format('create index on public.%I(user_id,created_at desc)',t);
  end loop;
end $$;
create index on public.goals(user_id,deadline);
create index on public.tasks(user_id,day);
create index on public.goal_milestones(user_id,goal_id);
create index on public.task_history(user_id,task_id);
create index on public.important_dates(user_id,day);
create index on public.journal_entries(user_id,day);
create index on public.notes(user_id,day);
create index on public.planner_items(user_id,kind,day);

create function public.life_task_event() returns trigger language plpgsql set search_path = '' as $$
begin
  if old.day <> new.day then
    insert into public.task_history(user_id,task_id,old_day,new_day,event,completed_at)
      values(new.user_id,new.id,old.day,new.day,'rescheduled',new.completed_at);
  end if;
  if old.completed_at is distinct from new.completed_at then
    insert into public.task_history(user_id,task_id,old_day,new_day,event,completed_at)
      values(new.user_id,new.id,old.day,new.day,case when new.completed_at is null then 'reopened' else 'completed' end,new.completed_at);
  end if;
  return new;
end $$;
create trigger record_task after update on public.tasks for each row execute function public.life_task_event();
commit;

