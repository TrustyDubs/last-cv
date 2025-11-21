-- Phase 1: Minimal Profile Storage with JSONB
-- Simple profile table for saving/loading CV data
-- No storage buckets, no public profiles yet

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================
-- PROFILES TABLE
-- ============================================
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  
  -- Basic fields
  email text unique not null,
  
  -- All profile data stored as JSONB
  profile_data jsonb not null default '{}'::jsonb,
  
  -- Constraints
  constraint profile_data_has_general check (profile_data ? 'general'),
  constraint profile_data_size check (octet_length(profile_data::text) < 1000000) -- 1MB limit
);

-- ============================================
-- INDEXES
-- ============================================
create index idx_profile_data_gin on profiles using gin (profile_data);

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Trigger function to update updated_at timestamp
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Apply trigger to profiles table
create trigger update_profiles_updated_at
  before update on profiles
  for each row
  execute function update_updated_at_column();

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================
alter table profiles enable row level security;

-- Users can view their own profile
create policy "Users can view their own profile"
  on profiles for select
  using (auth.uid() = id);

-- Users can insert their own profile (during signup)
create policy "Users can insert their own profile"
  on profiles for insert
  with check (auth.uid() = id);

-- Users can update their own profile
create policy "Users can update their own profile"
  on profiles for update
  using (auth.uid() = id);

-- Users can delete their own profile
create policy "Users can delete their own profile"
  on profiles for delete
  using (auth.uid() = id);

-- ============================================
-- NOTES
-- ============================================
-- Phase 1: Basic profile storage only
-- Next phases will add:
-- - Phase 2: Storage buckets for images
-- - Phase 3: Public profiles with slugs
