-- ============================================
-- MIGRATION: Profile-User Link Table with Roles
-- ============================================
-- Creates many-to-many relationship between users and profiles
-- Supports extensible role system (owner, editor, viewer, etc.)

-- STEP 1: Create profile_user_roles link table
create table if not exists profile_user_roles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null references auth.users(id) on delete cascade,
  profile_id uuid not null references profiles(id) on delete cascade,
  role text not null default 'owner',
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  
  -- Ensure a user can only have one role per profile
  unique(auth_user_id, profile_id),
  
  -- Validate role values
  constraint valid_role check (role in ('owner', 'editor', 'admin'))
);

-- STEP 2: Create indexes for performance
create index if not exists idx_profile_user_roles_user on profile_user_roles(auth_user_id);
create index if not exists idx_profile_user_roles_profile on profile_user_roles(profile_id);
create index if not exists idx_profile_user_roles_role on profile_user_roles(role);

-- STEP 3: Migrate existing auth_user_id relationships to link table
insert into profile_user_roles (auth_user_id, profile_id, role)
select auth_user_id, id, 'owner'
from profiles
where auth_user_id is not null
on conflict (auth_user_id, profile_id) do nothing;

-- STEP 4: Add slug validation and uniqueness
alter table profiles 
  add constraint valid_slug_format 
  check (slug ~ '^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$');

-- Reserved slugs that cannot be used
create table if not exists reserved_slugs (
  slug text primary key,
  reason text,
  created_at timestamptz default now()
);

-- Insert reserved slugs
insert into reserved_slugs (slug, reason) values
  ('admin', 'System route'),
  ('api', 'System route'),
  ('auth', 'System route'),
  ('login', 'System route'),
  ('signup', 'System route'),
  ('logout', 'System route'),
  ('callback', 'System route'),
  ('settings', 'System route'),
  ('profile', 'System route'),
  ('local-profile', 'System route'),
  ('about', 'Common page'),
  ('privacy', 'Common page'),
  ('terms', 'Common page'),
  ('contact', 'Common page'),
  ('help', 'Common page'),
  ('support', 'Common page'),
  ('docs', 'Common page'),
  ('www', 'Special'),
  ('app', 'Special'),
  ('dashboard', 'Special'),
  ('account', 'Special'),
  ('user', 'Special'),
  ('users', 'Special'),
  ('export-preview', 'System route'),
  ('resume-review', 'System route'),
  ('privacy-policy', 'System route')
on conflict (slug) do nothing;

-- STEP 5: Update generate_unique_slug to check reserved slugs
create or replace function generate_unique_slug(requested text) returns text as $$
declare
  base_slug text;
  final_slug text;
  counter integer := 1;
  slug_exists boolean;
begin
  -- Normalize the slug
  base_slug := lower(trim(regexp_replace(requested, '[^a-zA-Z0-9]+', '-', 'g'), '-'));
  
  -- Ensure it matches format requirements
  if not (base_slug ~ '^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$') then
    raise exception 'Invalid slug format: %', base_slug;
  end if;
  
  final_slug := base_slug;
  
  loop
    -- Check if slug exists in profiles or reserved_slugs
    select exists(
      select 1 from profiles where slug = final_slug
      union
      select 1 from reserved_slugs where slug = final_slug
    ) into slug_exists;
    
    exit when not slug_exists;
    final_slug := base_slug || '-' || counter;
    counter := counter + 1;
  end loop;
  
  return final_slug;
end;
$$ language plpgsql;

-- STEP 6: Function to check slug availability
create or replace function is_slug_available(check_slug text) returns boolean as $$
declare
  is_available boolean;
begin
  -- Normalize the slug
  check_slug := lower(trim(check_slug));
  
  -- Check format
  if not (check_slug ~ '^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$') then
    return false;
  end if;
  
  -- Check if slug is taken
  select not exists(
    select 1 from profiles where slug = check_slug
    union
    select 1 from reserved_slugs where slug = check_slug
  ) into is_available;
  
  return is_available;
end;
$$ language plpgsql;

-- STEP 7: Function to check if user owns/has access to profile
create or replace function user_has_profile_access(
  user_id uuid, 
  profile_slug text, 
  required_role text default 'owner'
) returns boolean as $$
declare
  user_role text;
  role_hierarchy int;
  required_hierarchy int;
begin
  -- Role hierarchy: owner > admin > editor
  case required_role
    when 'owner' then required_hierarchy := 3;
    when 'admin' then required_hierarchy := 2;
    when 'editor' then required_hierarchy := 1;
    else required_hierarchy := 0;
  end case;
  
  -- Get user's role for this profile
  select upr.role into user_role
  from profile_user_roles upr
  join profiles p on p.id = upr.profile_id
  where upr.auth_user_id = user_id and p.slug = profile_slug;
  
  if user_role is null then
    return false;
  end if;
  
  -- Check hierarchy
  case user_role
    when 'owner' then role_hierarchy := 3;
    when 'admin' then role_hierarchy := 2;
    when 'editor' then role_hierarchy := 1;
    else role_hierarchy := 0;
  end case;
  
  return role_hierarchy >= required_hierarchy;
end;
$$ language plpgsql security definer;

-- STEP 8: Update RLS policies for profiles table
drop policy if exists "Users can view their own profile" on profiles;
drop policy if exists "Users can insert their own profile" on profiles;
drop policy if exists "Users can update their own profile" on profiles;
drop policy if exists "Users can delete their own profile" on profiles;
drop policy if exists "Public can view profiles by slug" on profiles;

-- Users can view profiles they have access to
create policy "Users can view profiles with access"
  on profiles for select
  using (
    -- Public profiles (beta/active with slug)
    (slug is not null and account_status in ('beta', 'active'))
    or
    -- Profiles user has access to via roles table
    exists (
      select 1 from profile_user_roles
      where profile_user_roles.profile_id = profiles.id
      and profile_user_roles.auth_user_id = auth.uid()
    )
    or
    -- Profiles directly owned by user (for backward compatibility during migration)
    auth_user_id = auth.uid()
  );

-- Users can insert profiles - simplified to allow creation
create policy "Authenticated users can create profiles"
  on profiles for insert
  with check (
    auth.uid() is not null 
    and (auth_user_id = auth.uid() or auth_user_id is null)
  );

-- Users can update profiles they own
create policy "Users can update profiles they own"
  on profiles for update
  using (
    exists (
      select 1 from profile_user_roles
      where profile_user_roles.profile_id = profiles.id
      and profile_user_roles.auth_user_id = auth.uid()
      and profile_user_roles.role in ('owner', 'editor', 'admin')
    )
    or
    -- Direct ownership (backward compatibility)
    auth_user_id = auth.uid()
  );

-- Users can delete profiles they own
create policy "Users can delete profiles they own"
  on profiles for delete
  using (
    exists (
      select 1 from profile_user_roles
      where profile_user_roles.profile_id = profiles.id
      and profile_user_roles.auth_user_id = auth.uid()
      and profile_user_roles.role = 'owner'
    )
    or
    -- Direct ownership (backward compatibility)
    auth_user_id = auth.uid()
  );

-- Allow waitlist entries
create policy "Anyone can create waitlist entry"
  on profiles for insert
  with check (account_status = 'waitlist' and auth_user_id is null);

-- STEP 9: RLS policies for profile_user_roles table
alter table profile_user_roles enable row level security;

-- Users can view their own role assignments
create policy "Users can view their own role assignments"
  on profile_user_roles for select
  using (auth_user_id = auth.uid());

-- Only owners can manage role assignments
create policy "Owners can manage role assignments"
  on profile_user_roles for all
  using (
    exists (
      select 1 from profile_user_roles as owner_check
      where owner_check.profile_id = profile_user_roles.profile_id
      and owner_check.auth_user_id = auth.uid()
      and owner_check.role = 'owner'
    )
  );

-- STEP 10: Trigger to auto-create owner role when profile is created
create or replace function auto_create_profile_owner() returns trigger as $$
begin
  -- Create owner role for the user who created the profile
  if new.auth_user_id is not null then
    insert into profile_user_roles (auth_user_id, profile_id, role)
    values (new.auth_user_id, new.id, 'owner')
    on conflict (auth_user_id, profile_id) do nothing;
  end if;
  
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_profile_created on profiles;
create trigger on_profile_created
  after insert on profiles
  for each row
  execute function auto_create_profile_owner();

-- STEP 11: Update auto_link_auth_user_to_profile to create owner role
create or replace function auto_link_auth_user_to_profile() returns trigger as $$
begin
  -- Check if a profile exists with this email but no auth_user_id
  update profiles
  set auth_user_id = new.id
  where email = new.email and auth_user_id is null;
  
  -- Create owner role for any profiles that were just linked
  insert into profile_user_roles (auth_user_id, profile_id, role)
  select new.id, id, 'owner'
  from profiles
  where email = new.email and auth_user_id = new.id
  on conflict (auth_user_id, profile_id) do nothing;
  
  return new;
end;
$$ language plpgsql security definer;

-- ============================================
-- HELPER QUERIES
-- ============================================

-- Get all profiles a user has access to
-- select p.*, upr.role
-- from profiles p
-- join profile_user_roles upr on upr.profile_id = p.id
-- where upr.auth_user_id = 'user-uuid';

-- Check if slug is available
-- select is_slug_available('desired-slug');

-- Check if user has access to profile
-- select user_has_profile_access('user-uuid', 'profile-slug', 'owner');
