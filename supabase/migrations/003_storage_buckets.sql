-- AI VIDEO MASTERY - Supabase Storage Buckets & Policies

INSERT INTO storage.buckets (id, name, public)
VALUES
  ('uploads', 'uploads', false),
  ('deliverables', 'deliverables', false),
  ('media', 'media', true),
  ('apk-releases', 'apk-releases', true)
ON CONFLICT (id) DO NOTHING;

-- Public read for media and apk-releases
CREATE POLICY "Public read media" ON storage.objects
  FOR SELECT USING (bucket_id IN ('media', 'apk-releases'));

-- Authenticated users can upload to their own folder in uploads/
CREATE POLICY "Users upload own files" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'uploads'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users read own uploads" ON storage.objects
  FOR SELECT USING (
    bucket_id IN ('uploads', 'deliverables')
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_admin()
    )
  );

CREATE POLICY "Admins manage all storage" ON storage.objects
  FOR ALL USING (public.is_admin());
