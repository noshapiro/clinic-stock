-- Обновление v4: имена и аватарки сотрудников. Только добавляет, данные не трогает. Можно запускать повторно.
alter table public.members add column if not exists name text not null default '';
alter table public.members add column if not exists avatar text;
-- каждый может менять своё имя и фото; роль и чужие записи — только администратор
drop policy if exists members_self on public.members;
create policy members_self on public.members for update
  using (lower(email) = lower(auth.jwt() ->> 'email'))
  with check (lower(email) = lower(auth.jwt() ->> 'email'));
create or replace function public.trg_members_guard() returns trigger
language plpgsql set search_path = public as $$
begin
  if not is_admin() and (new.role is distinct from old.role or lower(new.email) is distinct from lower(old.email)) then
    raise exception 'Роль меняет только администратор';
  end if;
  return new;
end $$;
drop trigger if exists members_guard on public.members;
create trigger members_guard before update on public.members for each row execute function public.trg_members_guard();
grant update (name, avatar) on public.members to authenticated;
notify pgrst, 'reload schema';
