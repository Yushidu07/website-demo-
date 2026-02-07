-- Academic Hub external links (admin-managed)
create table if not exists public.academic_links (
  id uuid primary key default gen_random_uuid(),
  audience text not null, -- teachers | students | ncoe | guidance
  link_key text not null, -- stable key used by UI
  label text not null, -- UI label
  url text not null,
  delay_seconds integer not null default 10,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  unique (audience, link_key)
);

alter table public.academic_links enable row level security;

create policy "academic_links_select_public"
on public.academic_links
for select
using (true);

create policy "academic_links_admin_write"
on public.academic_links
for all
using (public.is_admin())
with check (public.is_admin());

-- keep updated_at fresh
create trigger academic_links_set_updated_at
before update on public.academic_links
for each row
execute function public.set_updated_at();

create index if not exists idx_academic_links_audience_sort
on public.academic_links (audience, sort_order, label);
