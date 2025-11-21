-- Phase 3: Achievement Media Storage
-- Creates storage bucket for work items, projects, and other achievement media
-- Supports images and documents (videos can be added later)
-- No schema changes to profiles table

-- ============================================
-- STORAGE BUCKET
-- ============================================

-- Create achievement-media bucket for work samples, project images, documents
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'achievement-media',
  'achievement-media',
  true, -- Public bucket so portfolio media is viewable
  10485760, -- 10MB limit per file
  array[
    -- Images
    'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml',
    -- Documents
    'application/pdf',
    'application/msword', -- .doc
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', -- .docx
    'application/vnd.ms-excel', -- .xls
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', -- .xlsx
    'application/vnd.ms-powerpoint', -- .ppt
    'application/vnd.openxmlformats-officedocument.presentationml.presentation', -- .pptx
    'text/plain', -- .txt
    'text/csv' -- .csv
  ]
)
on conflict (id) do nothing;

-- ============================================
-- STORAGE RLS POLICIES
-- ============================================

-- Users can upload to their own folder
drop policy if exists "Users can upload their own achievement media" on storage.objects;
create policy "Users can upload their own achievement media"
on storage.objects for insert
with check (
  bucket_id = 'achievement-media' 
  and auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can update their own media
drop policy if exists "Users can update their own achievement media" on storage.objects;
create policy "Users can update their own achievement media"
on storage.objects for update
using (
  bucket_id = 'achievement-media' 
  and auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can delete their own media
drop policy if exists "Users can delete their own achievement media" on storage.objects;
create policy "Users can delete their own achievement media"
on storage.objects for delete
using (
  bucket_id = 'achievement-media' 
  and auth.uid()::text = (storage.foldername(name))[1]
);

-- Anyone can view achievement media (public bucket for portfolio sharing)
drop policy if exists "Anyone can view achievement media" on storage.objects;
create policy "Anyone can view achievement media"
on storage.objects for select
using (bucket_id = 'achievement-media');

-- ============================================
-- NOTES
-- ============================================
-- Phase 3: Achievement media storage
-- - Creates achievement-media bucket for work items, projects, etc.
-- - Supports: images (JPEG, PNG, GIF, WebP, SVG), PDFs, Office docs, text files
-- - 10MB file size limit
-- - Sets up RLS for user-specific folders
-- - No changes to profiles table
-- - Media URLs stored in existing cvData.workExperience[].images[], etc.
--
-- To add video support later:
-- 1. Run: ALTER BUCKET achievement-media SET file_size_limit = 52428800; (50MB)
-- 2. Add video MIME types to allowed_mime_types array
-- 3. Update validation in storageService.ts
