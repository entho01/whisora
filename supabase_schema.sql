-- 1. Create Messages Table for Real-time Chat
CREATE TABLE IF NOT EXISTS public.messages (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    sender_name TEXT NOT NULL DEFAULT 'Anonymous',
    content TEXT,
    media_url TEXT,
    media_type TEXT CHECK (media_type IN ('image', 'video', 'audio', 'file', 'gif')),
    room_id TEXT DEFAULT 'global'
);

-- Enable Realtime on messages table
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;

-- Enable Row Level Security (RLS) and allow public read/write for demo
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access" ON public.messages FOR SELECT USING (true);
CREATE POLICY "Allow public insert access" ON public.messages FOR INSERT WITH CHECK (true);

-- 2. Storage Bucket Instructions
-- In your Supabase Dashboard, go to Storage -> Create a new bucket named: "whisora-media"
-- Set the bucket as "Public".
