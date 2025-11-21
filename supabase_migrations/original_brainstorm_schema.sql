-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Core Tables
-- ============

-- Profiles table
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  username text unique not null,
  display_name text not null,
  email text unique not null,
  profile_photo_url text,
  profile_photo_bg text,
  profession text,
  location text,
  pronouns text,
  byline text,
  website text,
  website_url text,
  about text,
  phone text,
  status jsonb default '{"text": null, "emoji": null, "timestamp": null}'::jsonb
);

-- User Settings table
create table user_settings (
  id uuid references profiles(id) on delete cascade primary key,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  section_order jsonb default '[]'::jsonb,
  theme_preferences jsonb default '{}'::jsonb,
  privacy_settings jsonb default '{}'::jsonb
);

-- Achievements table (JSONB)
create table achievements (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete cascade not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  type text not null,
  data jsonb not null,
  source_view_id uuid,
  is_public boolean default true
);

-- Contact table
create table contact (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete cascade not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  platform text not null,
  handle text not null,
  url text,
  is_public boolean default true
);

-- View System Tables
-- =================

-- Views table
create table views (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete cascade not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  name text not null,
  description text,
  system_slug text not null, -- Auto-generated random slug
  is_public boolean default false,
  is_pinned boolean default false, -- Whether this is the user's pinned/default view
  template_key text,
  theme_settings jsonb default '{}'::jsonb,
  seo_settings jsonb default '{}'::jsonb,
  unique(user_id, system_slug)
);

-- View sections table
create table view_sections (
  id uuid primary key default uuid_generate_v4(),
  view_id uuid references views(id) on delete cascade not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  section_type text not null,
  title text not null,
  description text,
  is_visible boolean default true,
  sort_order integer not null,
  filter_rules jsonb default '{}'::jsonb
);

-- View items table
create table view_items (
  id uuid primary key default uuid_generate_v4(),
  view_section_id uuid references view_sections(id) on delete cascade not null,
  achievement_id uuid references achievements(id) on delete cascade not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  is_visible boolean default true,
  sort_order integer not null,
  display_options jsonb default '{}'::jsonb
);

-- Helper Functions
-- ===============

-- Function to generate random system slugs
create function generate_system_slug() returns text as $$
declare
  chars text := 'abcdefghijklmnopqrstuvwxyz0123456789';
  result text := '';
  i integer := 0;
  slug_exists boolean := true;
begin
  -- Generate random slugs until we find an unused one
  while slug_exists loop
    -- Generate a random 8-character slug
    result := '';
    for i in 1..8 loop
      result := result || substr(chars, floor(random() * length(chars) + 1)::integer, 1);
    end loop;
    
    -- Check if this slug exists
    select exists(
      select 1 from views where system_slug = result
    ) into slug_exists;
  end loop;
  
  return result;
end;
$$ language plpgsql;

-- Function to set a view as pinned (and unpin others)
create function set_pinned_view(user_id uuid, view_id uuid) returns void as $$
begin
  -- Unpin all other views
  update views
  set is_pinned = false
  where user_id = set_pinned_view.user_id;
  
  -- Pin the selected view
  update views
  set is_pinned = true
  where id = view_id and user_id = set_pinned_view.user_id;
end;
$$ language plpgsql;

-- Trigger to automatically generate system_slug for new views
create or replace function set_system_slug() returns trigger as $$
begin
  if new.system_slug is null then
    new.system_slug := generate_system_slug();
  end if;
  return new;
end;
$$ language plpgsql;

create trigger views_set_system_slug
before insert on views
for each row
execute function set_system_slug();

-- Row Level Security
-- =================

-- Enable RLS on all tables
alter table profiles enable row level security;
alter table user_settings enable row level security;
alter table achievements enable row level security;
alter table contact enable row level security;
alter table views enable row level security;
alter table view_sections enable row level security;
alter table view_items enable row level security;

-- Create policies for profiles
create policy "Users can view their own profile"
  on profiles for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on profiles for update
  using (auth.uid() = id);

-- Create policies for user settings
create policy "Users can view their own settings"
  on user_settings for select
  using (auth.uid() = id);

create policy "Users can update their own settings"
  on user_settings for update
  using (auth.uid() = id);

-- Create policies for achievements
create policy "Users can view their own achievements"
  on achievements for select
  using (auth.uid() = user_id);

create policy "Users can insert their own achievements"
  on achievements for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own achievements"
  on achievements for update
  using (auth.uid() = user_id);

create policy "Users can delete their own achievements"
  on achievements for delete
  using (auth.uid() = user_id);

create policy "Public can view public achievements"
  on achievements for select
  using (is_public = true);

-- Create policies for contacts
create policy "Users can view their own contacts"
  on contact for select
  using (auth.uid() = user_id);

create policy "Users can manage their own contacts"
  on contact for all
  using (auth.uid() = user_id);

create policy "Public can view public contacts"
  on contact for select
  using (is_public = true);

-- Create policies for views
create policy "Users can view their own views"
  on views for select
  using (auth.uid() = user_id);

create policy "Users can manage their own views"
  on views for all
  using (auth.uid() = user_id);

create policy "Public can view public views"
  on views for select
  using (is_public = true);

-- Create policies for view sections
create policy "Users can view their own view sections"
  on view_sections for select
  using (
    view_id in (
      select id from views where user_id = auth.uid()
    )
  );

create policy "Users can manage their own view sections"
  on view_sections for all
  using (
    view_id in (
      select id from views where user_id = auth.uid()
    )
  );

create policy "Public can view public view sections"
  on view_sections for select
  using (
    view_id in (
      select id from views where is_public = true
    )
  );

-- Create policies for view items
create policy "Users can view their own view items"
  on view_items for select
  using (
    view_section_id in (
      select id from view_sections where view_id in (
        select id from views where user_id = auth.uid()
      )
    )
  );

create policy "Users can manage their own view items"
  on view_items for all
  using (
    view_section_id in (
      select id from view_sections where view_id in (
        select id from views where user_id = auth.uid()
      )
    )
  );

create policy "Public can view public view items"
  on view_items for select
  using (
    view_section_id in (
      select id from view_sections where view_id in (
        select id from views where is_public = true
      )
    )
  );

-- Phase 2: Vanity URLs (Beta Testing)
-- ==================================
-- Uncomment when ready to implement

/*
-- Add vanity URLs table for beta testing
create table vanity_urls (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete cascade not null,
  view_id uuid references views(id) on delete cascade not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  slug text not null,
  is_active boolean default true,
  unique(slug), -- Global uniqueness for vanity slugs
  unique(user_id, slug) -- User can't have duplicate slugs
);

-- Enable RLS on vanity_urls
alter table vanity_urls enable row level security;

-- Create policies for vanity URLs
create policy "Users can view their own vanity URLs"
  on vanity_urls for select
  using (auth.uid() = user_id);

create policy "Users can manage their own vanity URLs"
  on vanity_urls for all
  using (auth.uid() = user_id);

-- For beta testing, allow any user to create a limited number of vanity URLs
create function can_create_vanity_url(user_id uuid) returns boolean as $$
declare
  current_count integer;
  beta_limit integer := 3; -- Beta testing limit
begin
  -- Count user's existing vanity URLs
  select count(*) into current_count
  from vanity_urls
  where vanity_urls.user_id = can_create_vanity_url.user_id;
  
  -- Check if under beta limit
  return current_count < beta_limit;
end;
$$ language plpgsql;
*/

-- Phase 3: Full Subscription System
-- ================================
-- Uncomment when ready to implement

/*
-- Add subscription table when ready to implement tiers
create table user_subscriptions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete cascade not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  subscription_tier text not null default 'free',
  vanity_slug_limit integer not null default 0,
  custom_domain_limit integer not null default 0,
  features jsonb default '{}'::jsonb,
  subscription_status text not null default 'active',
  payment_provider text,
  payment_reference text,
  current_period_end timestamp with time zone,
  unique(user_id)
);

-- Add custom domains table
create table custom_domains (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete cascade not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  domain text not null unique,
  verification_status text not null default 'pending',
  dns_records jsonb,
  ssl_status text,
  is_active boolean default false
);

-- Add domain mappings table
create table domain_view_mappings (
  id uuid primary key default uuid_generate_v4(),
  domain_id uuid references custom_domains(id) on delete cascade not null,
  view_id uuid references views(id) on delete cascade not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  path_pattern text not null default '/', -- URL path pattern to match
  is_active boolean default true,
  sort_order integer not null default 0, -- For resolving conflicts
  unique(domain_id, path_pattern)
);

-- Enable RLS on new tables
alter table user_subscriptions enable row level security;
alter table custom_domains enable row level security;
alter table domain_view_mappings enable row level security;

-- Create policies for custom domains
create policy "Users can view their own custom domains"
  on custom_domains for select
  using (auth.uid() = user_id);

create policy "Users can manage their own custom domains"
  on custom_domains for all
  using (auth.uid() = user_id);

-- Create policies for domain mappings
create policy "Users can view their own domain mappings"
  on domain_view_mappings for select
  using (
    domain_id in (
      select id from custom_domains where user_id = auth.uid()
    )
  );

create policy "Users can manage their own domain mappings"
  on domain_view_mappings for all
  using (
    domain_id in (
      select id from custom_domains where user_id = auth.uid()
    )
  );

-- Update vanity URL function to check subscription
create or replace function can_create_vanity_url(user_id uuid) returns boolean as $$
declare
  current_count integer;
  user_limit integer;
begin
  -- Get user's subscription limit
  select coalesce(vanity_slug_limit, 0) into user_limit
  from user_subscriptions
  where user_subscriptions.user_id = can_create_vanity_url.user_id;
  
  -- Count user's existing vanity URLs
  select count(*) into current_count
  from vanity_urls
  where vanity_urls.user_id = can_create_vanity_url.user_id;
  
  -- Check if under limit
  return current_count < user_limit;
end;
$$ language plpgsql;
*/
