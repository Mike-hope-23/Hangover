-- Run once in Supabase > SQL Editor, on the existing project.
-- Lets the "assets" bucket accept MP4/WebM videos (for the footer banner) up to 15 MB.
-- Images are still limited to 5 MB by the admin page.
update storage.buckets
set file_size_limit = 15728640,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']
where id = 'assets';
