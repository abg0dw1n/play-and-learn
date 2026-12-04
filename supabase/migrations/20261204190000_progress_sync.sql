-- Progress sync: one shared copy of her progress (see js/core/sync.js and js/core/merge.js).
-- Only the edge function (service role) can touch it; the public key gets nothing.
create table if not exists public.progress (
  id int primary key default 1 check (id = 1),  -- a single row: one child, one progress
  data jsonb not null,
  version int not null default 1,
  updated_at timestamptz not null default now()
);
alter table public.progress enable row level security;
revoke all on public.progress from anon, authenticated;

-- Save only if nobody saved since the caller last looked (compare-and-set on version).
-- Returns the new version, or null when another device saved first (the caller merges and tries again).
create or replace function public.put_progress(p_data jsonb, p_if int) returns int
language plpgsql security definer set search_path = public as $$
declare v int;
begin
  if p_if = 0 then
    insert into public.progress (id, data, version) values (1, p_data, 1)
      on conflict (id) do nothing
      returning version into v;
    return v;
  end if;
  update public.progress set data = p_data, version = version + 1, updated_at = now()
    where id = 1 and version = p_if
    returning version into v;
  return v;
end $$;
revoke all on function public.put_progress(jsonb, int) from public, anon, authenticated;
grant execute on function public.put_progress(jsonb, int) to service_role;
