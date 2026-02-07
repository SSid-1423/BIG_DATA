-- Create enum for programming languages
CREATE TYPE public.programming_language AS ENUM (
  'python', 'c', 'cpp', 'java', 'javascript', 'php', 'go', 'rust', 'other'
);

-- Create enum for work types
CREATE TYPE public.work_type AS ENUM ('pdf', 'text', 'link');

-- Create admins table for authentication
CREATE TABLE public.admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on admins
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;

-- Only authenticated admins can view admin data (no public access)
CREATE POLICY "No public access to admins" ON public.admins
  FOR ALL USING (false);

-- Create lab_assignments table
CREATE TABLE public.lab_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  day_number INTEGER NOT NULL,
  programming_language programming_language NOT NULL DEFAULT 'python',
  code TEXT,
  expected_output_text TEXT,
  expected_output_image TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS and allow public read
ALTER TABLE public.lab_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view lab assignments" ON public.lab_assignments
  FOR SELECT USING (true);

-- Create notes table
CREATE TABLE public.notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_name TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS and allow public read
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view notes" ON public.notes
  FOR SELECT USING (true);

-- Create pyqs (previous year questions) table
CREATE TABLE public.pyqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_name TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS and allow public read
ALTER TABLE public.pyqs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view pyqs" ON public.pyqs
  FOR SELECT USING (true);

-- Create groups table
CREATE TABLE public.student_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student1_name TEXT NOT NULL,
  student1_photo TEXT,
  student2_name TEXT NOT NULL,
  student2_photo TEXT,
  assigned_topic TEXT NOT NULL,
  work_type work_type NOT NULL DEFAULT 'text',
  work_content TEXT,
  research_work TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS and allow public read
ALTER TABLE public.student_groups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view student groups" ON public.student_groups
  FOR SELECT USING (true);

-- Create storage buckets for files
INSERT INTO storage.buckets (id, name, public) VALUES ('lab-images', 'lab-images', true);
INSERT INTO storage.buckets (id, name, public) VALUES ('notes-files', 'notes-files', true);
INSERT INTO storage.buckets (id, name, public) VALUES ('pyq-files', 'pyq-files', true);
INSERT INTO storage.buckets (id, name, public) VALUES ('student-photos', 'student-photos', true);

-- Storage policies for public read access
CREATE POLICY "Public can view lab images" ON storage.objects
  FOR SELECT USING (bucket_id = 'lab-images');

CREATE POLICY "Public can view notes files" ON storage.objects
  FOR SELECT USING (bucket_id = 'notes-files');

CREATE POLICY "Public can view pyq files" ON storage.objects
  FOR SELECT USING (bucket_id = 'pyq-files');

CREATE POLICY "Public can view student photos" ON storage.objects
  FOR SELECT USING (bucket_id = 'student-photos');

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for updated_at
CREATE TRIGGER update_lab_assignments_updated_at
  BEFORE UPDATE ON public.lab_assignments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_notes_updated_at
  BEFORE UPDATE ON public.notes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_pyqs_updated_at
  BEFORE UPDATE ON public.pyqs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_student_groups_updated_at
  BEFORE UPDATE ON public.student_groups
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();