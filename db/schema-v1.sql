-- =====================================================================
-- Склад клиники — схема базы данных для Supabase
-- Выполните этот файл целиком в Supabase → SQL Editor → New query → Run
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- Сотрудники (кто имеет доступ) ----------
create table if not exists public.members (
  email      text primary key,
  role       text not null default 'staff' check (role in ('admin','staff')),
  added_at   timestamptz not null default now()
);

create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from members where lower(email) = lower(auth.jwt() ->> 'email'));
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from members where lower(email) = lower(auth.jwt() ->> 'email') and role = 'admin');
$$;

-- ---------- Позиции склада ----------
create table if not exists public.items (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,                 -- как в накладной
  name_he     text not null default '',
  name_en     text not null default '',
  grp         text not null default 'Прочее',
  unit        text not null default '',      -- таб, мл, амп, шт ...
  per_pack    numeric not null default 1,    -- штук в упаковке
  qty         numeric not null default 0,    -- всего штук на складе
  min_packs   numeric not null default 0,    -- минимальный остаток, упаковок
  expiry      date,
  last_in     date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  updated_by  text
);

-- ---------- Поступления (накладные) ----------
create table if not exists public.receipts (
  id          uuid primary key default gen_random_uuid(),
  date        date not null default current_date,
  supplier    text not null default '',
  number      text not null default '',
  lines       jsonb not null default '[]',
  created_at  timestamptz not null default now(),
  created_by  text
);

-- ---------- Доступ: только сотрудники ----------
alter table public.members  enable row level security;
alter table public.items    enable row level security;
alter table public.receipts enable row level security;

drop policy if exists members_read  on public.members;
drop policy if exists members_write on public.members;
create policy members_read  on public.members for select using (public.is_member());
create policy members_write on public.members for all    using (public.is_admin()) with check (public.is_admin());

drop policy if exists items_all on public.items;
create policy items_all on public.items for all using (public.is_member()) with check (public.is_member());

drop policy if exists receipts_all on public.receipts;
create policy receipts_all on public.receipts for all using (public.is_member()) with check (public.is_member());

-- ---------- Провести накладную (атомарно) ----------
create or replace function public.apply_receipt(p jsonb) returns uuid
language plpgsql security invoker set search_path = public as $$
declare
  l jsonb; out_lines jsonb := '[]'; v_id uuid; v_created boolean;
  v_date date := coalesce(nullif(p->>'date','')::date, current_date);
  v_total numeric; v_per numeric; v_rid uuid; v_who text := auth.jwt() ->> 'email';
begin
  if not is_member() then raise exception 'нет доступа'; end if;
  for l in select * from jsonb_array_elements(p->'lines') loop
    v_per   := greatest(coalesce(nullif(l->>'per_pack','')::numeric, 1), 1);
    v_total := coalesce(nullif(l->>'packs','')::numeric, 0) * v_per;
    v_id := null; v_created := false;
    if nullif(l->>'match','') is not null then
      update items set
        qty      = qty + v_total,
        per_pack = case when per_pack > 1 then per_pack else v_per end,
        unit     = coalesce(nullif(unit,''), l->>'unit', ''),
        name_he  = coalesce(nullif(name_he,''), l->>'name_he', ''),
        name_en  = coalesce(nullif(name_en,''), l->>'name_en', ''),
        last_in  = v_date,
        expiry   = least(expiry, nullif(l->>'expiry','')::date),
        updated_at = now(), updated_by = v_who
      where id = (l->>'match')::uuid
      returning id into v_id;
    end if;
    if v_id is null then
      insert into items (name, name_he, name_en, grp, unit, per_pack, qty, last_in, expiry, updated_by)
      values (l->>'name', coalesce(l->>'name_he',''), coalesce(l->>'name_en',''), coalesce(nullif(l->>'grp',''),'Прочее'),
              coalesce(l->>'unit',''), v_per, v_total, v_date, nullif(l->>'expiry','')::date, v_who)
      returning id into v_id;
      v_created := true;
    end if;
    out_lines := out_lines || jsonb_build_object(
      'item_id', v_id, 'created', v_created, 'name', l->>'name', 'packs', l->'packs',
      'per_pack', v_per, 'unit', coalesce(l->>'unit',''), 'total', v_total,
      'batch', coalesce(l->>'batch',''), 'expiry', nullif(l->>'expiry',''));
  end loop;
  insert into receipts (date, supplier, number, lines, created_by)
  values (v_date, coalesce(p->>'supplier',''), coalesce(p->>'number',''), out_lines, v_who)
  returning id into v_rid;
  return v_rid;
end $$;

-- ---------- Отменить накладную ----------
create or replace function public.revert_receipt(rid uuid) returns void
language plpgsql security invoker set search_path = public as $$
declare r receipts; l jsonb;
begin
  if not is_member() then raise exception 'нет доступа'; end if;
  select * into r from receipts where id = rid;
  if not found then return; end if;
  for l in select * from jsonb_array_elements(r.lines) loop
    update items set qty = greatest(0, qty - (l->>'total')::numeric), updated_at = now()
    where id = (l->>'item_id')::uuid;
    if (l->>'created')::boolean then
      delete from items where id = (l->>'item_id')::uuid and qty <= 0;
    end if;
  end loop;
  delete from receipts where id = rid;
end $$;

-- ---------- Списание / приход штук ----------
create or replace function public.adjust_qty(item uuid, delta numeric) returns void
language sql security invoker set search_path = public as $$
  update items set qty = greatest(0, qty + delta), updated_at = now(), updated_by = auth.jwt() ->> 'email'
  where id = item;
$$;

-- ---------- Живое обновление у всех сотрудников ----------
do $$ begin
  begin alter publication supabase_realtime add table public.items;    exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.receipts; exception when duplicate_object then null; end;
end $$;

-- ---------- ПЕРВЫЙ АДМИНИСТРАТОР ----------
-- Замените адрес на свою почту и выполните эту строку:
-- insert into public.members (email, role) values ('you@example.com', 'admin');
