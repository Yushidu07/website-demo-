-- Tighten anonymous insert policy to avoid permissive TRUE check
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public' AND tablename='site_visits' AND policyname='Public can insert visits'
  ) THEN
    DROP POLICY "Public can insert visits" ON public.site_visits;
  END IF;
END $$;

CREATE POLICY "Public can insert visits"
ON public.site_visits
FOR INSERT
WITH CHECK (
  session_id IS NOT NULL
  AND length(session_id) BETWEEN 8 AND 128
  AND path IS NOT NULL
  AND length(path) BETWEEN 1 AND 512
  AND left(path, 1) = '/'
);