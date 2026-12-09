-- Each Google-authenticated user owns one saved wheel per month.
create table if not exists public.habit_months (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  month_start date not null check (extract(day from month_start) = 1),
  wheel jsonb not null check (
    jsonb_typeof(wheel) = 'object'
    and wheel ?& array['names', 'marks']
    and jsonb_typeof(wheel -> 'names') = 'array'
    and jsonb_typeof(wheel -> 'marks') = 'object'
  ),
  primary key (user_id, month_start)
);

alter table public.habit_months enable row level security;
revoke all on public.habit_months from public, anon, authenticated;
grant select, insert, update on public.habit_months to authenticated;

drop policy if exists "Read own wheels" on public.habit_months;
create policy "Read own wheels" on public.habit_months
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Insert own wheels" on public.habit_months;
create policy "Insert own wheels" on public.habit_months
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Update own wheels" on public.habit_months;
create policy "Update own wheels" on public.habit_months
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
