-- Use a disposable Supabase test project, after both migrations.
-- The SQL Editor role creates temporary identities and assumes the client role.
begin;
select set_config('life365.actor_a',gen_random_uuid()::text,true);
select set_config('life365.actor_b',gen_random_uuid()::text,true);
insert into auth.users(id,aud,role) values
  (current_setting('life365.actor_a')::uuid,'authenticated','authenticated'),
  (current_setting('life365.actor_b')::uuid,'authenticated','authenticated');
set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('life365.actor_a'),true);
do $$
declare
  a uuid:=current_setting('life365.actor_a')::uuid;
  b uuid:=current_setting('life365.actor_b')::uuid;
  journal uuid;
  task uuid;
  goal uuid;
  habit uuid;
  t text;
  visible boolean;
begin
  if auth.uid() is distinct from a then raise exception 'Auth context missing'; end if;
  insert into public.profiles(user_id,name,language,timezone,personality) values(a,'A','ta','Asia/Kolkata',0);
  insert into public.user_settings(user_id) values(a);
  insert into public.goals(user_id,title,category,deadline,priority,progress) values(a,'Test',0,'2027-02-20',1,0) returning id into goal;
  insert into public.goal_milestones(user_id,goal_id,title) values(a,goal,'Test');
  insert into public.tasks(user_id,title,day,priority) values(a,'Test','2027-01-01',1) returning id into task;
  update public.tasks set day='2027-01-02',completed_at=now() where id=task;
  if (select count(*) from public.task_history where task_id=task)<>2 then raise exception 'Task history missing'; end if;
  insert into public.habits(user_id,title,start_day,days) values(a,'Test','2027-01-01','{1,2}') returning id into habit;
  insert into public.habit_logs(user_id,habit_id,day) values(a,habit,'2027-01-04');
  insert into public.mood_logs(user_id,day,mood) values(a,'2027-01-01',0);
  begin
    insert into public.mood_logs(user_id,day,mood) values(a,'2027-01-01',2);
    raise exception 'Duplicate mood accepted';
  exception when unique_violation then null; end;
  begin
    insert into public.habit_logs(user_id,habit_id,day) values(a,habit,'2027-01-04');
    raise exception 'Duplicate habit accepted';
  exception when unique_violation then null; end;
  insert into public.notes(user_id,title,body,kind,day) values(a,'Test','Private',0,'2027-01-01');
  insert into public.journal_entries(user_id,title,body,kind,day) values(a,'Test','Private',0,'2027-01-01') returning id into journal;
  insert into public.important_dates(user_id,title,day) values(a,'Test','2027-01-01');
  insert into public.monthly_reviews(user_id,month) values(a,'2027-01-01');
  insert into public.planner_items(user_id,kind,day) values(a,'memory','2027-01-01');
  perform set_config('request.jwt.claim.sub',b::text,true);
  if auth.uid() is distinct from b then raise exception 'User transition failed'; end if;
  foreach t in array array['profiles','user_settings','tasks','task_history','goals','goal_milestones','habits','habit_logs','journal_entries','notes','mood_logs','important_dates','monthly_reviews','planner_items'] loop
    execute format('select exists(select from public.%I where user_id=$1)',t) into visible using a;
    if visible then raise exception 'Cross-user read on %',t; end if;
  end loop;
  update public.journal_entries set body='Forbidden' where id=journal;
  if found then raise exception 'Cross-user edit'; end if;
  delete from public.journal_entries where id=journal;
  if found then raise exception 'Cross-user delete'; end if;
  begin
    insert into public.notes(user_id,title,body,kind,day) values(a,'Test','Forbidden',0,'2027-01-01');
    raise exception 'Cross-user insert';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.goal_milestones(user_id,goal_id,title) values(b,goal,'Forbidden');
    raise exception 'Cross-user reference';
  exception when foreign_key_violation then null; end;
  perform set_config('request.jwt.claim.sub',a::text,true);
  update public.journal_entries set body='Updated' where id=journal and body='Private';
  if not found then raise exception 'Owner update failed'; end if;
  delete from public.journal_entries where id=journal;
  if not found then raise exception 'Owner delete failed'; end if;
end $$;
rollback;
