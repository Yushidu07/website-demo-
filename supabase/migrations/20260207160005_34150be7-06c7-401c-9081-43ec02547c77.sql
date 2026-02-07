-- Anonymous visit tracking
create table if not exists public.site_visits (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  path text not null,
  created_at timestamp with time zone not null default now()
);

create index if not exists site_visits_created_at_idx on public.site_visits (created_at desc);
create index if not exists site_visits_path_idx on public.site_visits (path);

alter table public.site_visits enable row level security;

-- Allow anyone to insert a visit record (no IP, no user_id)
do $$ begin
  if not exists (
    select 1 from pg_policies
    where schemaname='public' and tablename='site_visits' and policyname='Public can insert visits'
  ) then
    create policy "Public can insert visits"
    on public.site_visits
    for insert
    with check (true);
  end if;
end $$;

-- Aggregate-only function (bypasses RLS) for footer stats
create or replace function public.get_site_visit_counts()
returns jsonb
language sql
stable
security definer
set search_path to 'public'
as $$
  with v as (
    select created_at
    from public.site_visits
    where created_at >= date_trunc('month', now())
  )
  select jsonb_build_object(
    'today', (select count(*) from public.site_visits where created_at >= date_trunc('day', now())),
    'month', (select count(*) from v)
  );
$$;

revoke all on function public.get_site_visit_counts() from public;
grant execute on function public.get_site_visit_counts() to anon;
grant execute on function public.get_site_visit_counts() to authenticated;