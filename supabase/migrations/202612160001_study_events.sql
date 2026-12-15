create table public.study_events (
id uuid primary key, student_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
lesson int not null check(lesson between 0 and 20), kind text not null check(kind in ('quiz','note','bookmark','section','experiment','project')), payload jsonb not null check(pg_column_size(payload)<32000), recorded_at timestamptz not null default now());
create index study_owner on public.study_events(student_id,recorded_at desc);
alter table public.study_events enable row level security;
revoke all on public.study_events from anon, authenticated, public;
grant select,insert on public.study_events to authenticated;
create policy own_reads on public.study_events for select to authenticated using ((select auth.uid())=student_id);
create policy own_writes on public.study_events for insert to authenticated with check ((select auth.uid())=student_id);
