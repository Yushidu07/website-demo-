create extension if not exists pgcrypto;

-- Types
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.sample_kind AS ENUM ('image','video','youtube');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Tables
CREATE TABLE IF NOT EXISTS public.admin_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);

CREATE TABLE IF NOT EXISTS public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.sub_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id uuid NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
  slug text NOT NULL,
  name text NOT NULL,
  description text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(service_id, slug)
);

CREATE TABLE IF NOT EXISTS public.service_samples (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sub_service_id uuid NOT NULL REFERENCES public.sub_services(id) ON DELETE CASCADE,
  kind public.sample_kind NOT NULL,
  title text,
  description text,
  storage_path text,
  external_url text,
  thumb_storage_path text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.global_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  whatsapp_number text NOT NULL DEFAULT '94700000000',
  admin_email text NOT NULL DEFAULT 'admin@example.com',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.contact_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_slug text NOT NULL,
  sub_service_slug text NOT NULL,
  name text NOT NULL,
  email text NOT NULL,
  description text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Functions
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS(
    SELECT 1 FROM public.admin_roles ar
    WHERE ar.user_id = auth.uid() AND ar.role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_services_updated_at') THEN
    CREATE TRIGGER trg_services_updated_at BEFORE UPDATE ON public.services
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_sub_services_updated_at') THEN
    CREATE TRIGGER trg_sub_services_updated_at BEFORE UPDATE ON public.sub_services
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_service_samples_updated_at') THEN
    CREATE TRIGGER trg_service_samples_updated_at BEFORE UPDATE ON public.service_samples
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_global_settings_updated_at') THEN
    CREATE TRIGGER trg_global_settings_updated_at BEFORE UPDATE ON public.global_settings
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
END $$;

-- RLS enable
ALTER TABLE public.admin_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sub_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_samples ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.global_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_requests ENABLE ROW LEVEL SECURITY;

-- Drop policies if exist
DROP POLICY IF EXISTS "services_select_public" ON public.services;
DROP POLICY IF EXISTS "services_admin_write" ON public.services;
DROP POLICY IF EXISTS "sub_services_select_public" ON public.sub_services;
DROP POLICY IF EXISTS "sub_services_admin_write" ON public.sub_services;
DROP POLICY IF EXISTS "samples_select_public" ON public.service_samples;
DROP POLICY IF EXISTS "samples_admin_write" ON public.service_samples;
DROP POLICY IF EXISTS "settings_select_public" ON public.global_settings;
DROP POLICY IF EXISTS "settings_admin_write" ON public.global_settings;
DROP POLICY IF EXISTS "contact_insert_public" ON public.contact_requests;
DROP POLICY IF EXISTS "contact_select_admin" ON public.contact_requests;
DROP POLICY IF EXISTS "contact_admin_update" ON public.contact_requests;
DROP POLICY IF EXISTS "contact_admin_delete" ON public.contact_requests;
DROP POLICY IF EXISTS "admin_roles_admin_only" ON public.admin_roles;

-- Policies
CREATE POLICY "services_select_public" ON public.services
FOR SELECT TO anon, authenticated
USING (true);

CREATE POLICY "services_admin_write" ON public.services
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "sub_services_select_public" ON public.sub_services
FOR SELECT TO anon, authenticated
USING (true);

CREATE POLICY "sub_services_admin_write" ON public.sub_services
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "samples_select_public" ON public.service_samples
FOR SELECT TO anon, authenticated
USING (true);

CREATE POLICY "samples_admin_write" ON public.service_samples
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "settings_select_public" ON public.global_settings
FOR SELECT TO anon, authenticated
USING (true);

CREATE POLICY "settings_admin_write" ON public.global_settings
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "contact_insert_public" ON public.contact_requests
FOR INSERT TO anon, authenticated
WITH CHECK (name IS NOT NULL AND email IS NOT NULL AND description IS NOT NULL);

CREATE POLICY "contact_select_admin" ON public.contact_requests
FOR SELECT TO authenticated
USING (public.is_admin());

CREATE POLICY "contact_admin_update" ON public.contact_requests
FOR UPDATE TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "contact_admin_delete" ON public.contact_requests
FOR DELETE TO authenticated
USING (public.is_admin());

CREATE POLICY "admin_roles_admin_only" ON public.admin_roles
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Realtime
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.services;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.sub_services;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.service_samples;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.global_settings;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Storage bucket + policies
INSERT INTO storage.buckets (id, name, public)
VALUES ('service-media', 'service-media', true)
ON CONFLICT (id) DO UPDATE SET public = EXCLUDED.public;

DROP POLICY IF EXISTS "Public can read service-media" ON storage.objects;
DROP POLICY IF EXISTS "Admins can write service-media" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update service-media" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete service-media" ON storage.objects;

CREATE POLICY "Public can read service-media" ON storage.objects
FOR SELECT TO anon, authenticated
USING (bucket_id = 'service-media');

CREATE POLICY "Admins can write service-media" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'service-media' AND public.is_admin());

CREATE POLICY "Admins can update service-media" ON storage.objects
FOR UPDATE TO authenticated
USING (bucket_id = 'service-media' AND public.is_admin());

CREATE POLICY "Admins can delete service-media" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'service-media' AND public.is_admin());

-- Seed settings
INSERT INTO public.global_settings (whatsapp_number, admin_email)
SELECT '94707075501', 'Yushidusathsara0625@outlook.com'
WHERE NOT EXISTS (SELECT 1 FROM public.global_settings);

-- Seed services
INSERT INTO public.services (slug, name, description)
VALUES
  ('graphic-design', 'Graphic Design', 'Premium graphic design services.'),
  ('video-editing', 'Video Editing', 'Professional video editing services.'),
  ('web-development', 'Web Development', 'Premium web development services.')
ON CONFLICT (slug) DO NOTHING;

-- Seed sub-services (as top-level categories)
WITH s AS (SELECT id FROM public.services WHERE slug = 'graphic-design')
INSERT INTO public.sub_services (service_id, slug, name, description, sort_order)
SELECT s.id, x.slug, x.name, x.description, x.sort_order
FROM s
CROSS JOIN (VALUES
  ('logo-branding', 'Logo & Branding', 'Logo Design, Business Card Design, Letterhead Design.', 1),
  ('advertising-print', 'Advertising & Print Designs', 'Flyer Design, Poster Design, Banner Design (Shop / Event).', 2),
  ('social-media-designs', 'Social Media Designs', 'Social Media Post Design, Facebook Cover Design, Instagram Post & Story Design, YouTube Thumbnail Design.', 3),
  ('tuition-education', 'Tuition & Education Designs', 'Tuition Class Poster Design, Class Advertisement, Tuition Flyer Design, Tuition Note (Tute) Cover Design, YouTube Class Thumbnail, School Event Poster Design.', 4),
  ('event-invitation', 'Event & Invitation Designs', 'Invitation Card Design (Wedding / Birthday), Certificate Design, Event Backdrop Design.', 5),
  ('packaging-label', 'Packaging & Label Designs', 'Sticker & Label Design, Packaging Design.', 6),
  ('publication-book', 'Publication & Book Designs', 'Book Cover Design, Calendar Design.', 7),
  ('apparel-print', 'Apparel & Print Designs', 'T-Shirt Design.', 8),
  ('corporate-presentation', 'Corporate Presentation Designs', 'Presentation (PowerPoint) Design.', 9)
) AS x(slug,name,description,sort_order)
ON CONFLICT (service_id, slug) DO NOTHING;

WITH s AS (SELECT id FROM public.services WHERE slug = 'video-editing')
INSERT INTO public.sub_services (service_id, slug, name, description, sort_order)
SELECT s.id, x.slug, x.name, x.description, x.sort_order
FROM s
CROSS JOIN (VALUES
  ('social-media', 'Social Media Video Editing', 'Social Media Video Editing, YouTube Shorts Editing, Reels & TikTok Video Editing, Social Media Ad Shorts, Motivational Video Editing.', 1),
  ('youtube-creators', 'YouTube & Content Creator Videos', 'YouTube Video Editing, Vlog Editing, Gaming Video Editing, Documentary Style Editing, Intro & Outro Video Editing, Subtitle & Caption Editing.', 2),
  ('tuition-education', 'Tuition & Educational Videos', 'Tuition Class Video Editing, Educational Video Editing, Screen Recording Editing, Presentation Video Editing.', 3),
  ('event-personal', 'Event & Personal Videos', 'Event Highlight Video Editing, Wedding Highlight Editing, Birthday Video Editing, Slideshow Video Editing, Photo to Video Editing, Music Video Editing.', 4),
  ('business-promotional', 'Business & Promotional Videos', 'Advertisement Video Editing, Promotional Video Editing, Product Video Editing, Business Promo Videos, Corporate Video Editing, Real Estate Video Editing.', 5),
  ('motion-graphics', 'Motion Graphics & Advanced Editing', 'Logo Animation Videos, Green Screen Editing, Color Correction & Grading.', 6)
) AS x(slug,name,description,sort_order)
ON CONFLICT (service_id, slug) DO NOTHING;

WITH s AS (SELECT id FROM public.services WHERE slug = 'web-development')
INSERT INTO public.sub_services (service_id, slug, name, description, sort_order)
SELECT s.id, x.slug, x.name, x.description, x.sort_order
FROM s
CROSS JOIN (VALUES
  ('business-sites', 'Business Website Development', 'Company Profile Website, Small Business Website, Personal Portfolio Website, Tuition / Education Website, Landing Page Design, Blog Website, NGO / Organization Website.', 1),
  ('custom-solutions', 'Custom Web Solutions', 'E-commerce Website, Booking / Appointment Website, Admin Dashboard Systems, School / Tuition Management Systems, Custom Web Applications, Website Redesign, Website Maintenance & Updates.', 2)
) AS x(slug,name,description,sort_order)
ON CONFLICT (service_id, slug) DO NOTHING;