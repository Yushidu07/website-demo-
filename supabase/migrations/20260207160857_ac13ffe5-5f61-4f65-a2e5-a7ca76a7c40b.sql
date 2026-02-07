alter table public.global_settings
add column if not exists show_footer_stats boolean not null default true;

-- ensure there is at least one row (some installs may already have it)
insert into public.global_settings (show_footer_stats)
select true
where not exists (select 1 from public.global_settings);
