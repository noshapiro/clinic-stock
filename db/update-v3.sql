-- Обходы по спискам (неделя / 2 недели / месяц): история с датой.
-- Только добавляет новую таблицу, существующие данные не трогает. Можно запускать повторно.
create table if not exists public.count_rounds (
  id        uuid primary key default gen_random_uuid(),
  kind      text not null,
  title     text not null default '',
  done_at   timestamptz not null default now(),
  by_email  text,
  rows      jsonb not null default '[]',
  stats     jsonb not null default '{}'
);
alter table public.count_rounds enable row level security;
drop policy if exists rounds_read on public.count_rounds;
drop policy if exists rounds_add on public.count_rounds;
drop policy if exists rounds_del on public.count_rounds;
create policy rounds_read on public.count_rounds for select using (public.is_member());
create policy rounds_add  on public.count_rounds for insert with check (public.is_member());
create policy rounds_del  on public.count_rounds for delete using (public.is_admin());
grant select, insert, delete on public.count_rounds to authenticated;
alter table public.items add column if not exists species text not null default '';
notify pgrst, 'reload schema';
