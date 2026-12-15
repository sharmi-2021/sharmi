DROP POLICY IF EXISTS "public read" ON public.site_settings;
CREATE POLICY "admin read" ON public.site_settings FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));

DROP POLICY IF EXISTS "gallery public read" ON storage.objects;
CREATE POLICY "gallery admin read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'gallery' AND (select public.has_role((select auth.uid()), 'admin')));