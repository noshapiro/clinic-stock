-- Обновление v3. Только добавляет, существующие данные не трогает. Можно запускать повторно.
-- 1) История и черновики обходов по спискам
create table if not exists public.count_rounds (
  id uuid primary key default gen_random_uuid(),
  kind text not null, title text not null default '',
  done_at timestamptz not null default now(), by_email text,
  rows jsonb not null default '[]', stats jsonb not null default '{}'
);
alter table public.count_rounds add column if not exists status text not null default 'done';
alter table public.count_rounds add column if not exists marks jsonb not null default '{}';
alter table public.count_rounds add column if not exists started_at timestamptz;
alter table public.count_rounds enable row level security;
drop policy if exists rounds_read on public.count_rounds;
drop policy if exists rounds_add on public.count_rounds;
drop policy if exists rounds_upd on public.count_rounds;
drop policy if exists rounds_del on public.count_rounds;
create policy rounds_read on public.count_rounds for select using (public.is_member());
create policy rounds_add  on public.count_rounds for insert with check (public.is_member());
create policy rounds_upd  on public.count_rounds for update using (public.is_member()) with check (public.is_member());
create policy rounds_del  on public.count_rounds for delete using (public.is_admin());
grant select, insert, update, delete on public.count_rounds to authenticated;
-- 2) Корм: для кошек / для собак
alter table public.items add column if not exists species text not null default '';
-- 3) Цена для пациента за штуку
alter table public.items add column if not exists sell_unit numeric;
create or replace function public.trg_items_guard() returns trigger
language plpgsql set search_path = public as $$
begin
  if (new.sell_price is distinct from old.sell_price or new.sell_unit is distinct from old.sell_unit) and not is_admin() then
    raise exception 'Цену для пациента меняет только администратор';
  end if;
  return new;
end $$;
notify pgrst, 'reload schema';
