-- Fix admin_roles policies (separate commands)

create or replace function public.no_admins_yet()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select not exists (select 1 from public.admin_roles where role = 'admin');
$$;

DROP POLICY IF EXISTS "admin_roles_admin_only" ON public.admin_roles;
DROP POLICY IF EXISTS "admin_roles_admin_select" ON public.admin_roles;
DROP POLICY IF EXISTS "admin_roles_admin_update" ON public.admin_roles;
DROP POLICY IF EXISTS "admin_roles_admin_delete" ON public.admin_roles;
DROP POLICY IF EXISTS "admin_roles_bootstrap_insert" ON public.admin_roles;

CREATE POLICY "admin_roles_admin_select" ON public.admin_roles
FOR SELECT TO authenticated
USING (public.is_admin());

CREATE POLICY "admin_roles_admin_update" ON public.admin_roles
FOR UPDATE TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "admin_roles_admin_delete" ON public.admin_roles
FOR DELETE TO authenticated
USING (public.is_admin());

CREATE POLICY "admin_roles_bootstrap_insert" ON public.admin_roles
FOR INSERT TO authenticated
WITH CHECK (public.is_admin() OR public.no_admins_yet());