-- Private bucket for chat document/photo attachments
INSERT INTO storage.buckets (id, name, public)
VALUES ('chat-attachments', 'chat-attachments', false)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload into a folder matching a booking they belong to
CREATE POLICY "Chat participants can upload attachments"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'chat-attachments'
  AND EXISTS (
    SELECT 1 FROM public.bookings b
    WHERE b.id::text = (storage.foldername(name))[1]
      AND (b.customer_id = auth.uid() OR b.provider_user_id = auth.uid())
  )
);

-- Allow only the booking participants to read attachments
CREATE POLICY "Chat participants can read attachments"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'chat-attachments'
  AND EXISTS (
    SELECT 1 FROM public.bookings b
    WHERE b.id::text = (storage.foldername(name))[1]
      AND (b.customer_id = auth.uid() OR b.provider_user_id = auth.uid())
  )
);

-- Allow uploader to delete their own attachments
CREATE POLICY "Uploader can delete own attachments"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'chat-attachments'
  AND owner = auth.uid()
);

-- Add filename column for documents so the original name is preserved
ALTER TABLE public.chat_messages
ADD COLUMN IF NOT EXISTS file_name text;