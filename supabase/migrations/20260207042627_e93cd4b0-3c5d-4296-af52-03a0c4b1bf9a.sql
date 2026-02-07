-- Create table for storing admin OTPs
CREATE TABLE public.admin_otps (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  otp_code TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used BOOLEAN NOT NULL DEFAULT false
);

-- Enable RLS
ALTER TABLE public.admin_otps ENABLE ROW LEVEL SECURITY;

-- Allow public read access to check OTP (for the public endpoint approach)
CREATE POLICY "Allow public read of OTPs" 
ON public.admin_otps 
FOR SELECT 
USING (true);

-- Create index for faster lookups
CREATE INDEX idx_admin_otps_email ON public.admin_otps(email);
CREATE INDEX idx_admin_otps_expires_at ON public.admin_otps(expires_at);