create table public.lesson_progress (
 student_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 lesson_id integer not null check (lesson_id between 0 and 20),
 passed_at timestamptz not null default now(),
 primary key(student_id,lesson_id)
);
alter table public.lesson_progress enable row level security;
revoke all on public.lesson_progress from public,anon,authenticated;
grant select, insert(lesson_id,student_id) on public.lesson_progress to authenticated;
create policy "Read own lessons" on public.lesson_progress for select to authenticated using ((select auth.uid()) = student_id);
create policy "Record own lessons" on public.lesson_progress for insert to authenticated with check ((select auth.uid()) = student_id);
