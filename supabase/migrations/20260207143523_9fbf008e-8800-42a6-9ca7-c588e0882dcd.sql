-- Add second-level subcategory table (offers) for per-subcategory portfolios

create table if not exists public.service_offers (
  id uuid primary key default gen_random_uuid(),
  sub_service_id uuid not null references public.sub_services(id) on delete cascade,
  slug text not null,
  name text not null,
  description text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(sub_service_id, slug)
);

alter table public.service_offers enable row level security;

-- updated_at trigger
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_service_offers_updated_at') THEN
    CREATE TRIGGER trg_service_offers_updated_at BEFORE UPDATE ON public.service_offers
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
END $$;

-- Link samples to offer (sub-category)
alter table public.service_samples add column if not exists offer_id uuid references public.service_offers(id) on delete cascade;
create index if not exists idx_service_samples_offer_id on public.service_samples(offer_id);

-- Policies
DROP POLICY IF EXISTS "offers_select_public" ON public.service_offers;
DROP POLICY IF EXISTS "offers_admin_write" ON public.service_offers;

CREATE POLICY "offers_select_public" ON public.service_offers
FOR SELECT TO anon, authenticated
USING (true);

CREATE POLICY "offers_admin_write" ON public.service_offers
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Realtime
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.service_offers;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Seed offers helper
create or replace function public._seed_offer(_service_slug text, _category_slug text, _offer_slug text, _offer_name text, _sort int)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  _service_id uuid;
  _sub_service_id uuid;
begin
  select id into _service_id from public.services where slug = _service_slug;
  if _service_id is null then return; end if;

  select id into _sub_service_id from public.sub_services where service_id = _service_id and slug = _category_slug;
  if _sub_service_id is null then return; end if;

  insert into public.service_offers(sub_service_id, slug, name, sort_order)
  values (_sub_service_id, _offer_slug, _offer_name, _sort)
  on conflict (sub_service_id, slug) do update set name = excluded.name, sort_order = excluded.sort_order;
end;
$$;

-- Graphic Design offers
select public._seed_offer('graphic-design','logo-branding','logo-design','Logo Design',1);
select public._seed_offer('graphic-design','logo-branding','business-card-design','Business Card Design',2);
select public._seed_offer('graphic-design','logo-branding','letterhead-design','Letterhead Design',3);

select public._seed_offer('graphic-design','advertising-print','flyer-design','Flyer Design',1);
select public._seed_offer('graphic-design','advertising-print','poster-design','Poster Design',2);
select public._seed_offer('graphic-design','advertising-print','banner-design','Banner Design (Shop / Event)',3);

select public._seed_offer('graphic-design','social-media-designs','social-posts','Social Media Post Design',1);
select public._seed_offer('graphic-design','social-media-designs','facebook-cover','Facebook Cover Design',2);
select public._seed_offer('graphic-design','social-media-designs','instagram-post-story','Instagram Post & Story Design',3);
select public._seed_offer('graphic-design','social-media-designs','youtube-thumbnail','YouTube Thumbnail Design',4);

select public._seed_offer('graphic-design','tuition-education','tuition-class-poster','Tuition Class Poster Design',1);
select public._seed_offer('graphic-design','tuition-education','class-advertisement','Class Advertisement',2);
select public._seed_offer('graphic-design','tuition-education','tuition-flyer','Tuition Flyer Design',3);
select public._seed_offer('graphic-design','tuition-education','tute-cover','Tuition Note (Tute) Cover Design',4);
select public._seed_offer('graphic-design','tuition-education','youtube-class-thumbnail','YouTube Class Thumbnail',5);
select public._seed_offer('graphic-design','tuition-education','school-event-poster','School Event Poster Design',6);

select public._seed_offer('graphic-design','event-invitation','invitation-card','Invitation Card Design (Wedding / Birthday)',1);
select public._seed_offer('graphic-design','event-invitation','certificate-design','Certificate Design',2);
select public._seed_offer('graphic-design','event-invitation','event-backdrop','Event Backdrop Design',3);

select public._seed_offer('graphic-design','packaging-label','sticker-label','Sticker & Label Design',1);
select public._seed_offer('graphic-design','packaging-label','packaging-design','Packaging Design',2);

select public._seed_offer('graphic-design','publication-book','book-cover','Book Cover Design',1);
select public._seed_offer('graphic-design','publication-book','calendar-design','Calendar Design',2);

select public._seed_offer('graphic-design','apparel-print','tshirt-design','T-Shirt Design',1);

select public._seed_offer('graphic-design','corporate-presentation','ppt-design','Presentation (PowerPoint) Design',1);

-- Video Editing offers
select public._seed_offer('video-editing','social-media','social-media-editing','Social Media Video Editing',1);
select public._seed_offer('video-editing','social-media','youtube-shorts','YouTube Shorts Editing',2);
select public._seed_offer('video-editing','social-media','reels-tiktok','Reels & TikTok Video Editing',3);
select public._seed_offer('video-editing','social-media','ad-shorts','Social Media Ad Shorts',4);
select public._seed_offer('video-editing','social-media','motivational','Motivational Video Editing',5);

select public._seed_offer('video-editing','youtube-creators','youtube-editing','YouTube Video Editing',1);
select public._seed_offer('video-editing','youtube-creators','vlog','Vlog Editing',2);
select public._seed_offer('video-editing','youtube-creators','gaming','Gaming Video Editing',3);
select public._seed_offer('video-editing','youtube-creators','documentary','Documentary Style Editing',4);
select public._seed_offer('video-editing','youtube-creators','intro-outro','Intro & Outro Video Editing',5);
select public._seed_offer('video-editing','youtube-creators','subtitles','Subtitle & Caption Editing',6);

select public._seed_offer('video-editing','tuition-education','tuition-class','Tuition Class Video Editing',1);
select public._seed_offer('video-editing','tuition-education','educational','Educational Video Editing',2);
select public._seed_offer('video-editing','tuition-education','screen-recording','Screen Recording Editing',3);
select public._seed_offer('video-editing','tuition-education','presentations','Presentation Video Editing',4);

select public._seed_offer('video-editing','event-personal','event-highlights','Event Highlight Video Editing',1);
select public._seed_offer('video-editing','event-personal','wedding','Wedding Highlight Editing',2);
select public._seed_offer('video-editing','event-personal','birthday','Birthday Video Editing',3);
select public._seed_offer('video-editing','event-personal','slideshow','Slideshow Video Editing',4);
select public._seed_offer('video-editing','event-personal','photo-to-video','Photo to Video Editing',5);
select public._seed_offer('video-editing','event-personal','music-video','Music Video Editing',6);

select public._seed_offer('video-editing','business-promotional','ads','Advertisement Video Editing',1);
select public._seed_offer('video-editing','business-promotional','promotional','Promotional Video Editing',2);
select public._seed_offer('video-editing','business-promotional','product','Product Video Editing',3);
select public._seed_offer('video-editing','business-promotional','business-promo','Business Promo Videos',4);
select public._seed_offer('video-editing','business-promotional','corporate','Corporate Video Editing',5);
select public._seed_offer('video-editing','business-promotional','real-estate','Real Estate Video Editing',6);

select public._seed_offer('video-editing','motion-graphics','logo-animation','Logo Animation Videos',1);
select public._seed_offer('video-editing','motion-graphics','green-screen','Green Screen Editing',2);
select public._seed_offer('video-editing','motion-graphics','color-grading','Color Correction & Grading',3);

-- Web Development offers
select public._seed_offer('web-development','business-sites','company-profile','Company Profile Website',1);
select public._seed_offer('web-development','business-sites','small-business','Small Business Website',2);
select public._seed_offer('web-development','business-sites','personal-portfolio','Personal Portfolio Website',3);
select public._seed_offer('web-development','business-sites','tuition-education','Tuition / Education Website',4);
select public._seed_offer('web-development','business-sites','landing-page','Landing Page Design',5);
select public._seed_offer('web-development','business-sites','blog','Blog Website',6);
select public._seed_offer('web-development','business-sites','ngo','NGO / Organization Website',7);

select public._seed_offer('web-development','custom-solutions','ecommerce','E-commerce Website',1);
select public._seed_offer('web-development','custom-solutions','booking','Booking / Appointment Website',2);
select public._seed_offer('web-development','custom-solutions','admin-dashboards','Admin Dashboard Systems',3);
select public._seed_offer('web-development','custom-solutions','school-management','School / Tuition Management Systems',4);
select public._seed_offer('web-development','custom-solutions','web-apps','Custom Web Applications',5);
select public._seed_offer('web-development','custom-solutions','redesign','Website Redesign',6);
select public._seed_offer('web-development','custom-solutions','maintenance','Website Maintenance & Updates',7);

-- (Optional) remove helper after seeding
-- keep it for future idempotent seeds
