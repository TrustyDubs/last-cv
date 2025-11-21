-- ============================================
-- MIGRATION: Decouple Profiles from Auth Users
-- ============================================
-- Makes profiles.id independent and adds optional auth_user_id foreign key
-- This allows waitlist entries without auth users

-- STEP 1: Add new auth_user_id column
-- This will hold the optional link to auth.users
alter table profiles
  add column if not exists auth_user_id uuid references auth.users(id) on delete set null;

-- STEP 2: Copy existing id values to auth_user_id
-- All existing profiles have auth users, so migrate the data
update profiles
set auth_user_id = id
where auth_user_id is null;

-- STEP 3: Drop the foreign key constraint on id
alter table profiles
  drop constraint if exists profiles_id_fkey;

-- STEP 4: Create index on auth_user_id for performance
create index if not exists idx_profiles_auth_user_id on profiles(auth_user_id);

-- STEP 5: Update profile_data constraint to allow empty general for waitlist
alter table profiles drop constraint if exists profile_data_has_general;
alter table profiles add constraint profile_data_has_general 
  check (account_status = 'waitlist' OR profile_data ? 'general');

-- ============================================
-- UPDATE RLS POLICIES
-- ============================================

-- Drop old policies that use auth.uid() = id
drop policy if exists "Users can view their own profile" on profiles;
drop policy if exists "Users can insert their own profile" on profiles;
drop policy if exists "Users can update their own profile" on profiles;
drop policy if exists "Users can delete their own profile" on profiles;

-- Create new policies using auth_user_id
create policy "Users can view their own profile"
  on profiles for select
  using (auth.uid() = auth_user_id);

create policy "Users can insert their own profile"
  on profiles for insert
  with check (auth.uid() = auth_user_id);

create policy "Users can update their own profile"
  on profiles for update
  using (auth.uid() = auth_user_id);

create policy "Users can delete their own profile"
  on profiles for delete
  using (auth.uid() = auth_user_id);

-- Allow anyone to insert waitlist entries (no auth required)
create policy "Anyone can create waitlist entry"
  on profiles for insert
  with check (account_status = 'waitlist' and auth_user_id is null);

-- Allow public to view profiles by slug (already exists, but ensuring it's there)
drop policy if exists "Public can view profiles by slug" on profiles;
create policy "Public can view profiles by slug"
  on profiles for select
  using (slug is not null and account_status in ('beta', 'active'));

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Function to generate a unique slug
create or replace function generate_unique_slug(requested text) returns text as $$
declare
  base_slug text;
  final_slug text;
  counter integer := 1;
  slug_exists boolean;
begin
  base_slug := lower(trim(regexp_replace(requested, '[^a-zA-Z0-9]+', '-', 'g'), '-'));
  final_slug := base_slug;
  
  loop
    select exists(
      select 1 from profiles where slug = final_slug or requested_slug = final_slug
    ) into slug_exists;
    
    exit when not slug_exists;
    final_slug := base_slug || '-' || counter;
    counter := counter + 1;
  end loop;
  
  return final_slug;
end;
$$ language plpgsql;

-- Function to approve a waitlist user
create or replace function approve_waitlist_user(waitlist_email text, assign_slug text default null) returns void as $$
declare
  user_requested_slug text;
  final_slug text;
begin
  select requested_slug into user_requested_slug
  from profiles
  where email = waitlist_email and account_status = 'waitlist';
  
  if assign_slug is not null then
    final_slug := generate_unique_slug(assign_slug);
  elsif user_requested_slug is not null then
    final_slug := generate_unique_slug(user_requested_slug);
  else
    final_slug := generate_unique_slug(substring(waitlist_email from '^[^@]+'));
  end if;
  
  update profiles
  set 
    account_status = 'beta',
    slug = final_slug,
    approved_at = now()
  where email = waitlist_email and account_status = 'waitlist';
end;
$$ language plpgsql;

-- Function to link auth user to profile after they sign in
create or replace function link_auth_user_to_profile(user_email text, user_auth_id uuid) returns void as $$
begin
  update profiles
  set auth_user_id = user_auth_id
  where email = user_email and auth_user_id is null;
end;
$$ language plpgsql;

-- Trigger function to automatically link auth user on first login
create or replace function auto_link_auth_user_to_profile() returns trigger as $$
begin
  -- Check if a profile exists with this email but no auth_user_id
  update profiles
  set auth_user_id = new.id
  where email = new.email and auth_user_id is null;
  
  return new;
end;
$$ language plpgsql security definer;

-- Create trigger on auth.users insert (runs when user signs up/is invited)
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function auto_link_auth_user_to_profile();

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Verify migration worked:
-- select id, email, auth_user_id, account_status, slug from profiles;

-- Check that existing profiles have auth_user_id populated:
-- select count(*) from profiles where auth_user_id is not null;

-- ============================================
-- ADMIN WORKFLOW
-- ============================================

-- 1. View waitlist entries:
-- select id, email, requested_slug, created_at, waitlist_notes
-- from profiles
-- where account_status = 'waitlist'
-- order by created_at asc;

-- 2. Approve user and assign slug:
-- select approve_waitlist_user('user@example.com');
-- OR with custom slug:
-- select approve_waitlist_user('user@example.com', 'custom-slug');

-- 3. Invite user via Supabase Dashboard (Authentication -> Users -> Invite User)

-- 4. After user signs in for first time, link their auth account:
-- select link_auth_user_to_profile('user@example.com', 'their-new-auth-user-id');
-- OR manually:
-- update profiles set auth_user_id = 'auth-user-id' where email = 'user@example.com';
