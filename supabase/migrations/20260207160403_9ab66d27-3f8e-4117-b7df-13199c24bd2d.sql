create or replace function public.get_site_visit_counts()
returns jsonb
language sql
stable
security definer
set search_path to 'public'
as $$
  select jsonb_build_object(
    'today', (select count(*) from public.site_visits where created_at >= date_trunc('day', now())),
    'month', (select count(*) from public.site_visits where created_at >= date_trunc('month', now())),
    'total', (select count(*) from public.site_visits)
  );
$$;

revoke all on function public.get_site_visit_counts() from public;
grant execute on function public.get_site_visit_counts() to anon;
grant execute on function public.get_site_visit_counts() to authenticated;