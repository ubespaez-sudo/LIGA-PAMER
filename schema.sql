create table if not exists public.league_data (
    id text primary key,
    version int4,
    data jsonb not null,
    updated_at timestamptz default now()
);

alter table public.league_data enable row level security;

drop policy if exists league_data_public_select on public.league_data;
create policy league_data_public_select
on public.league_data
for select
to anon, authenticated
using (true);

drop policy if exists league_data_authenticated_insert on public.league_data;
create policy league_data_authenticated_insert
on public.league_data
for insert
to authenticated
with check (true);

drop policy if exists league_data_authenticated_update on public.league_data;
create policy league_data_authenticated_update
on public.league_data
for update
to authenticated
using (true)
with check (true);

drop policy if exists league_data_authenticated_delete on public.league_data;
create policy league_data_authenticated_delete
on public.league_data
for delete
to authenticated
using (true);

grant usage on schema public to anon, authenticated;
grant select on table public.league_data to anon, authenticated;
grant insert, update, delete on table public.league_data to authenticated;

do $$
begin
    if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
       and not exists (
           select 1
           from pg_publication_tables
           where pubname = 'supabase_realtime'
             and schemaname = 'public'
             and tablename = 'league_data'
       ) then
        alter publication supabase_realtime add table public.league_data;
    end if;
end
$$;
