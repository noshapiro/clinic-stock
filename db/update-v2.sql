-- =====================================================================
-- Склад клиники — обновление базы до версии 2
-- Партии и сроки, журнал движений, поставщики, штрихкоды, список к заказу,
-- права по ролям. Ничего не удаляет: только добавляет.
-- Supabase → SQL Editor → New query → вставить ВЕСЬ файл → Run
-- Можно запускать повторно.
-- =====================================================================

-- ---------- 1. Новые поля у позиций ----------
alter table public.items add column if not exists barcode    text not null default '';
alter table public.items add column if not exists supplier   text not null default '';
alter table public.items add column if not exists order_qty  numeric;
alter table public.items add column if not exists ordered_at timestamptz;
create index if not exists items_barcode_idx on public.items (barcode) where barcode <> '';

-- ---------- 2. Поставщики ----------
create table if not exists public.suppliers (
  name       text primary key,
  channel    text not null default 'whatsapp' check (channel in ('whatsapp','email','other')),
  contact    text not null default '',
  lang       text not null default 'he' check (lang in ('he','ru','en')),
  updated_at timestamptz not null default now()
);
alter table public.suppliers enable row level security;
drop policy if exists suppliers_read  on public.suppliers;
drop policy if exists suppliers_write on public.suppliers;
drop policy if exists suppliers_upd   on public.suppliers;
drop policy if exists suppliers_del   on public.suppliers;
create policy suppliers_read  on public.suppliers for select using (public.is_member());
create policy suppliers_write on public.suppliers for insert with check (public.is_member());
create policy suppliers_upd   on public.suppliers for update using (public.is_member()) with check (public.is_member());
create policy suppliers_del   on public.suppliers for delete using (public.is_admin());

-- ---------- 3. Партии ----------
create table if not exists public.batches (
  id         uuid primary key default gen_random_uuid(),
  item_id    uuid not null references public.items(id) on delete cascade,
  batch      text not null default '',
  expiry     date,
  qty        numeric not null default 0,
  received   date,
  receipt_id uuid,
  created_at timestamptz not null default now()
);
create index if not exists batches_item_idx on public.batches (item_id);
create index if not exists batches_receipt_idx on public.batches (receipt_id);
alter table public.batches enable row level security;
drop policy if exists batches_all on public.batches;
create policy batches_all on public.batches for all using (public.is_member()) with check (public.is_member());

-- ---------- 4. Журнал движений ----------
create table if not exists public.movements (
  id         bigint generated always as identity primary key,
  item_id    uuid,
  item_name  text not null default '',
  unit       text not null default '',
  kind       text not null default 'adjust',
  delta      numeric not null default 0,
  qty_after  numeric,
  reason     text not null default '',
  note       text not null default '',
  receipt_id uuid,
  by_email   text,
  at         timestamptz not null default now(),
  tx         bigint not null default txid_current()
);
create index if not exists movements_at_idx   on public.movements (at desc);
create index if not exists movements_item_idx on public.movements (item_id, at desc);
create index if not exists movements_tx_idx   on public.movements (tx);
alter table public.movements enable row level security;
drop policy if exists movements_read on public.movements;
drop policy if exists movements_ins  on public.movements;
drop policy if exists movements_upd  on public.movements;
drop policy if exists movements_del  on public.movements;
create policy movements_read on public.movements for select using (public.is_member());
create policy movements_ins  on public.movements for insert with check (public.is_member());
-- поменять причину можно только у своей записи
create policy movements_upd  on public.movements for update
  using (public.is_member() and lower(by_email) = lower(auth.jwt() ->> 'email'))
  with check (public.is_member() and lower(by_email) = lower(auth.jwt() ->> 'email'));
create policy movements_del  on public.movements for delete using (public.is_admin());

-- ---------- 5. Права: удалять позиции может только администратор ----------
do $$ declare p record; begin
  for p in select policyname from pg_policies where schemaname = 'public' and tablename = 'items' loop
    execute format('drop policy %I on public.items', p.policyname);
  end loop;
end $$;
create policy items_read on public.items for select using (public.is_member());
create policy items_ins  on public.items for insert with check (public.is_member());
create policy items_upd  on public.items for update using (public.is_member()) with check (public.is_member());
create policy items_del  on public.items for delete using (public.is_admin());

-- цену для пациента меняет только администратор
create or replace function public.trg_items_guard() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.sell_price is distinct from old.sell_price and not is_admin() then
    raise exception 'Цену для пациента меняет только администратор';
  end if;
  return new;
end $$;
drop trigger if exists items_guard on public.items;
create trigger items_guard before update on public.items
  for each row execute function public.trg_items_guard();

-- ---------- 6. Партии: списание сначала из ближайшего срока ----------
create or replace function public.trim_batches(p_item uuid, p_qty numeric) returns void
language plpgsql security definer set search_path = public as $$
declare excess numeric; b record; take numeric;
begin
  select coalesce(sum(qty), 0) - p_qty into excess from batches where item_id = p_item and qty > 0;
  if excess > 0 then
    for b in select id, qty from batches where item_id = p_item and qty > 0
             order by expiry nulls last, created_at loop
      exit when excess <= 0;
      take := least(b.qty, excess);
      update batches set qty = qty - take where id = b.id;
      excess := excess - take;
    end loop;
  end if;
  update items set expiry = x.e
  from (select min(expiry) e from batches where item_id = p_item and qty > 0 and expiry is not null) x
  where items.id = p_item and x.e is not null and items.expiry is distinct from x.e;
end $$;

-- ---------- 7. Журнал пишется сам при любом изменении остатка ----------
create or replace function public.trg_items_log() returns trigger
language plpgsql security definer set search_path = public as $$
declare m text := coalesce(current_setting('app.move', true), ''); p text[];
        k text := 'adjust'; r text := ''; n text := ''; who text := auth.jwt() ->> 'email';
begin
  if m <> '' then
    p := string_to_array(m, '|');
    k := coalesce(nullif(p[1], ''), 'adjust'); r := coalesce(p[2], ''); n := coalesce(p[3], '');
  end if;
  if tg_op = 'INSERT' then
    if coalesce(new.qty, 0) <> 0 then
      insert into movements (item_id, item_name, unit, kind, delta, qty_after, reason, note, by_email)
      values (new.id, new.name, new.unit, k, new.qty, new.qty, r, n, who);
    end if;
    return new;
  elsif tg_op = 'DELETE' then
    insert into movements (item_id, item_name, unit, kind, delta, qty_after, note, by_email)
    values (old.id, old.name, old.unit, 'delete', -coalesce(old.qty, 0), 0, '', who);
    return old;
  end if;
  if new.qty is distinct from old.qty then
    insert into movements (item_id, item_name, unit, kind, delta, qty_after, reason, note, by_email)
    values (new.id, new.name, new.unit, k, coalesce(new.qty, 0) - coalesce(old.qty, 0), new.qty, r, n, who);
    perform trim_batches(new.id, new.qty);
  end if;
  if new.sell_price is distinct from old.sell_price then
    insert into movements (item_id, item_name, unit, kind, delta, qty_after, note, by_email)
    values (new.id, new.name, new.unit, 'price', 0, new.qty,
            coalesce(old.sell_price::text, '—') || ' → ' || coalesce(new.sell_price::text, '—'), who);
  end if;
  return new;
end $$;
drop trigger if exists items_log on public.items;
create trigger items_log after insert or update or delete on public.items
  for each row execute function public.trg_items_log();

-- ---------- 8. Списание / добавление штук с причиной ----------
create or replace function public.move_qty(item uuid, delta numeric, kind text default 'out',
                                           reason text default '', note text default '')
returns numeric language plpgsql security invoker set search_path = public as $$
declare v_after numeric;
begin
  if not is_member() then raise exception 'нет доступа'; end if;
  perform set_config('app.move', coalesce(kind, 'out') || '|' || replace(coalesce(reason, ''), '|', '/') || '|' || replace(coalesce(note, ''), '|', '/'), true);
  update items set qty = greatest(0, qty + delta), updated_at = now(), updated_by = auth.jwt() ->> 'email'
  where id = item returning qty into v_after;
  perform set_config('app.move', '', true);
  return v_after;
end $$;

-- старая функция списания тоже пишет в журнал как «списание»
create or replace function public.adjust_qty(item uuid, delta numeric) returns void
language plpgsql security invoker set search_path = public as $$
begin
  perform move_qty(item, delta, case when delta < 0 then 'out' else 'adjust' end, '', '');
end $$;

-- ---------- 9. Накладная: партии, журнал «приход», поставщик ----------
create or replace function public.trg_receipt_in() returns trigger
language plpgsql security definer set search_path = public as $$
declare l jsonb; ids uuid[]; nt text;
begin
  select coalesce(array_agg(distinct (x ->> 'item_id')::uuid), '{}') into ids
  from jsonb_array_elements(new.lines) x
  where (x ->> 'item_id') ~ '^[0-9a-fA-F-]{36}$';
  nt := trim(coalesce(new.supplier, '') || case when coalesce(new.number, '') <> '' then ' №' || new.number else '' end);
  update movements set kind = 'in', receipt_id = new.id, note = nt
  where tx = txid_current() and kind = 'adjust' and item_id = any(ids);
  for l in select * from jsonb_array_elements(new.lines) loop
    if (l ->> 'item_id') ~ '^[0-9a-fA-F-]{36}$' and coalesce(nullif(l ->> 'total', '')::numeric, 0) > 0 then
      insert into batches (item_id, batch, expiry, qty, received, receipt_id)
      select (l ->> 'item_id')::uuid, coalesce(l ->> 'batch', ''), nullif(l ->> 'expiry', '')::date,
             (l ->> 'total')::numeric, new.date, new.id
      where exists (select 1 from items where id = (l ->> 'item_id')::uuid);
    end if;
  end loop;
  update items set ordered_at = null, order_qty = null,
         supplier = case when coalesce(new.supplier, '') <> '' then new.supplier else supplier end
  where id = any(ids);
  return new;
end $$;
drop trigger if exists receipt_in on public.receipts;
create trigger receipt_in after insert on public.receipts
  for each row execute function public.trg_receipt_in();

-- отмена накладной: убирает её партии и пишет в журнал «отмена»
create or replace function public.revert_receipt(rid uuid) returns void
language plpgsql security invoker set search_path = public as $$
declare r receipts; l jsonb;
begin
  if not is_member() then raise exception 'нет доступа'; end if;
  select * into r from receipts where id = rid;
  if not found then return; end if;
  delete from batches where receipt_id = rid;
  perform set_config('app.move', 'undo|Отмена накладной|' || replace(trim(coalesce(r.supplier, '') || ' ' || coalesce(r.number, '')), '|', '/'), true);
  for l in select * from jsonb_array_elements(r.lines) loop
    if (l ->> 'item_id') ~ '^[0-9a-fA-F-]{36}$' then
      update items set qty = greatest(0, qty - coalesce(nullif(l ->> 'total', '')::numeric, 0)), updated_at = now()
      where id = (l ->> 'item_id')::uuid;
      if coalesce((l ->> 'created')::boolean, false) then
        delete from items where id = (l ->> 'item_id')::uuid and qty <= 0;
      end if;
    end if;
  end loop;
  perform set_config('app.move', '', true);
  delete from receipts where id = rid;
end $$;

-- ---------- 10. Перенос того, что уже есть ----------
-- каждая позиция с остатком получает одну партию (серия и срок — из последней накладной)
insert into public.batches (item_id, batch, expiry, qty, received)
select i.id,
       coalesce((select l ->> 'batch' from public.receipts r, jsonb_array_elements(r.lines) l
                 where l ->> 'item_id' = i.id::text order by r.date desc, r.created_at desc limit 1), ''),
       i.expiry, i.qty, i.last_in
from public.items i
where i.qty > 0 and not exists (select 1 from public.batches b where b.item_id = i.id);

-- поставщик позиции — из последней накладной, где она была
update public.items i set supplier = s.supplier
from (select distinct on (l ->> 'item_id') l ->> 'item_id' as iid, r.supplier
      from public.receipts r, jsonb_array_elements(r.lines) l
      where coalesce(r.supplier, '') <> '' and l ->> 'item_id' is not null
      order by l ->> 'item_id', r.date desc, r.created_at desc) s
where s.iid = i.id::text and i.supplier = '';

-- поставщики в справочник
insert into public.suppliers (name)
select distinct supplier from public.receipts where coalesce(supplier, '') <> ''
on conflict (name) do nothing;

-- ---------- 11. Живое обновление ----------
do $$ begin
  begin alter publication supabase_realtime add table public.movements; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.batches;   exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.suppliers; exception when duplicate_object then null; end;
end $$;

-- ---------- 12. Права для приложения (новые проекты Supabase не открывают таблицы сами) ----------
grant select, insert, update, delete on public.batches, public.movements, public.suppliers to authenticated;
do $$ begin
  execute format('grant usage, select on sequence %s to authenticated', pg_get_serial_sequence('public.movements','id'));
end $$;
grant execute on function public.move_qty(uuid,numeric,text,text,text), public.trim_batches(uuid,numeric),
                          public.revert_receipt(uuid), public.adjust_qty(uuid,numeric) to authenticated;
notify pgrst, 'reload schema';

select 'Готово: база обновлена до версии 2' as result;

-- 13. Для кого корм (кошки/собаки), ручной выбор в мехироне
alter table public.items add column if not exists species text not null default '';
notify pgrst, 'reload schema';
