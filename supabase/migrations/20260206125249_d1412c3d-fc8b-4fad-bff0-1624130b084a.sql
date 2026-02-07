-- Add upload policies for storage buckets (admins upload via service role, so these are for public viewing)
-- Storage policies for uploading (service role key handles this in edge functions)

-- Enable realtime for tables so changes appear instantly
ALTER PUBLICATION supabase_realtime ADD TABLE public.lab_assignments;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notes;
ALTER PUBLICATION supabase_realtime ADD TABLE public.pyqs;
ALTER PUBLICATION supabase_realtime ADD TABLE public.student_groups;