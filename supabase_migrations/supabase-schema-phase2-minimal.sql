-- Phase 2 (Minimal): Profile Photo Storage Only
-- Creates storage bucket for avatar uploads
-- No schema changes to profiles table

-- ============================================
-- STORAGE BUCKET
-- ============================================

-- Create profile-images bucket for avatars
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'profile-images',
  'profile-images',
  true, -- Public bucket so avatars are viewable
  5242880, -- 5MB limit per file
  array['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
)
on conflict (id) do nothing;

-- ============================================
-- STORAGE RLS POLICIES
-- ============================================

-- Users can upload to their own folder
drop policy if exists "Users can upload their own profile images" on storage.objects;
create policy "Users can upload their own profile images"
on storage.objects for insert
with check (
  bucket_id = 'profile-images' 
  and auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can update their own images
drop policy if exists "Users can update their own profile images" on storage.objects;
create policy "Users can update their own profile images"
on storage.objects for update
using (
  bucket_id = 'profile-images' 
  and auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can delete their own images
drop policy if exists "Users can delete their own profile images" on storage.objects;
create policy "Users can delete their own profile images"
on storage.objects for delete
using (
  bucket_id = 'profile-images' 
  and auth.uid()::text = (storage.foldername(name))[1]
);

-- Anyone can view profile images (public bucket)
drop policy if exists "Anyone can view profile images" on storage.objects;
create policy "Anyone can view profile images"
on storage.objects for select
using (bucket_id = 'profile-images');

-- ============================================
-- NOTES
-- ============================================
-- Phase 2 (Minimal): Profile photo storage only
-- - Creates profile-images bucket
-- - Sets up RLS for user-specific folders
-- - No changes to profiles table
-- - Avatar URLs stored in existing profile_data.general.profilePhoto field
