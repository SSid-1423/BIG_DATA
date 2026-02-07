-- Add storage policies to allow uploads to all buckets
-- Since admin auth is custom (not Supabase Auth), we allow public access to storage
-- The admin authentication is handled at the edge function level

-- Policies for notes-files bucket
CREATE POLICY "Allow public read access on notes-files"
ON storage.objects FOR SELECT
USING (bucket_id = 'notes-files');

CREATE POLICY "Allow public insert access on notes-files"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'notes-files');

CREATE POLICY "Allow public update access on notes-files"
ON storage.objects FOR UPDATE
USING (bucket_id = 'notes-files');

CREATE POLICY "Allow public delete access on notes-files"
ON storage.objects FOR DELETE
USING (bucket_id = 'notes-files');

-- Policies for pyq-files bucket
CREATE POLICY "Allow public read access on pyq-files"
ON storage.objects FOR SELECT
USING (bucket_id = 'pyq-files');

CREATE POLICY "Allow public insert access on pyq-files"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'pyq-files');

CREATE POLICY "Allow public update access on pyq-files"
ON storage.objects FOR UPDATE
USING (bucket_id = 'pyq-files');

CREATE POLICY "Allow public delete access on pyq-files"
ON storage.objects FOR DELETE
USING (bucket_id = 'pyq-files');

-- Policies for lab-images bucket
CREATE POLICY "Allow public read access on lab-images"
ON storage.objects FOR SELECT
USING (bucket_id = 'lab-images');

CREATE POLICY "Allow public insert access on lab-images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'lab-images');

CREATE POLICY "Allow public update access on lab-images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'lab-images');

CREATE POLICY "Allow public delete access on lab-images"
ON storage.objects FOR DELETE
USING (bucket_id = 'lab-images');

-- Policies for student-photos bucket
CREATE POLICY "Allow public read access on student-photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'student-photos');

CREATE POLICY "Allow public insert access on student-photos"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'student-photos');

CREATE POLICY "Allow public update access on student-photos"
ON storage.objects FOR UPDATE
USING (bucket_id = 'student-photos');

CREATE POLICY "Allow public delete access on student-photos"
ON storage.objects FOR DELETE
USING (bucket_id = 'student-photos');