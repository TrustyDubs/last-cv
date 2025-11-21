------------------------------------------
-- FIRST VERSION
-------------------------------------------

-- create or replace function auto_link_auth_user_to_profile() returns trigger as $$
-- declare
--   linked_profile_ids uuid[];
-- begin
--   -- Update profiles with matching email and store which ones were updated
--   with updated_profiles as (
--     update profiles
--     set auth_user_id = new.id
--     where email = new.email and auth_user_id is null
--     returning id
--   )
--   select array_agg(id) into linked_profile_ids from updated_profiles;
  
--   -- Only create owner roles if we actually linked profiles
--   if linked_profile_ids is not null and array_length(linked_profile_ids, 1) > 0 then
--     insert into profile_user_roles (auth_user_id, profile_id, role)
--     select new.id, unnest(linked_profile_ids), 'owner'
--     on conflict (auth_user_id, profile_id) do nothing;
--   end if;
  
--   return new;
-- end;
-- $$ language plpgsql security definer;

-------------------------------------------
-- SECOND VERSION..
-------------------------------------------

-- create or replace function auto_link_auth_user_to_profile() returns trigger as $$
-- declare
--   linked_profile_ids uuid[];
--   new_profile_id uuid;
-- begin
--   -- Try to link to existing profile (for waitlist users)
--   with updated_profiles as (
--     update profiles
--     set auth_user_id = new.id
--     where email = new.email and auth_user_id is null
--     returning id
--   )
--   select array_agg(id) into linked_profile_ids from updated_profiles;
  
--   -- Create owner roles for linked profiles
--   if linked_profile_ids is not null and array_length(linked_profile_ids, 1) > 0 then
--     insert into profile_user_roles (auth_user_id, profile_id, role)
--     select new.id, unnest(linked_profile_ids), 'owner'
--     on conflict (auth_user_id, profile_id) do nothing;
--   else
--     -- No existing profile found, create a new one for this user
--     insert into profiles (id, auth_user_id, email, profile_data, account_status)
--     values (
--       gen_random_uuid(),
--       new.id,
--       new.email,
--       jsonb_build_object('general', jsonb_build_object()),
--       'active'
--     )
--     returning id into new_profile_id;
    
--     -- Owner role will be auto-created by the on_profile_created trigger
--   end if;
  
--   return new;
-- end;
-- $$ language plpgsql security definer;

-------------------------------------------
-- THRID VERSION
-------------------------------------------

-- -- Drop and recreate the trigger function with proper transaction handling
-- CREATE OR REPLACE FUNCTION auto_link_auth_user_to_profile() RETURNS trigger AS $$
-- DECLARE
--   linked_profile_ids uuid[];
--   new_profile_id uuid;
-- BEGIN
--   -- Try to link to existing profile (for waitlist users)
--   WITH updated_profiles AS (
--     UPDATE profiles
--     SET auth_user_id = NEW.id
--     WHERE email = NEW.email AND auth_user_id IS NULL
--     RETURNING id
--   )
--   SELECT array_agg(id) INTO linked_profile_ids FROM updated_profiles;
  
--   -- Create owner roles for linked profiles
--   IF linked_profile_ids IS NOT NULL AND array_length(linked_profile_ids, 1) > 0 THEN
--     INSERT INTO profile_user_roles (auth_user_id, profile_id, role)
--     SELECT NEW.id, unnest(linked_profile_ids), 'owner'
--     ON CONFLICT (auth_user_id, profile_id) DO NOTHING;
--   ELSE
--     -- No existing profile found, create a new one
--     -- Use NEW.id directly since we're in the same transaction
--     INSERT INTO profiles (id, auth_user_id, email, profile_data, account_status)
--     VALUES (
--       gen_random_uuid(),
--       NEW.id,
--       COALESCE(NEW.email, NEW.raw_user_meta_data->>'email'),
--       jsonb_build_object('general', jsonb_build_object()),
--       'active'
--     )
--     RETURNING id INTO new_profile_id;
--   END IF;
  
--   RETURN NEW;
-- EXCEPTION
--   WHEN OTHERS THEN
--     -- Log error but don't fail the auth user creation
--     RAISE WARNING 'Failed to create profile for user %: %', NEW.id, SQLERRM;
--     RETURN NEW;
-- END;
-- $$ LANGUAGE plpgsql SECURITY INVOKER;

-------------------------------------------
-- FOURTH VERSION
-------------------------------------------

-- -- Option 1: Update the function to explicitly use public schema
-- CREATE OR REPLACE FUNCTION auto_link_auth_user_to_profile() RETURNS trigger AS $$
-- DECLARE
--   linked_profile_ids uuid[];
--   new_profile_id uuid;
-- BEGIN
--   -- Try to link to existing profile (for waitlist users)
--   WITH updated_profiles AS (
--     UPDATE public.profiles
--     SET auth_user_id = NEW.id
--     WHERE email = NEW.email AND auth_user_id IS NULL
--     RETURNING id
--   )
--   SELECT array_agg(id) INTO linked_profile_ids FROM updated_profiles;
  
--   -- Create owner roles for linked profiles
--   IF linked_profile_ids IS NOT NULL AND array_length(linked_profile_ids, 1) > 0 THEN
--     INSERT INTO public.profile_user_roles (auth_user_id, profile_id, role)
--     SELECT NEW.id, unnest(linked_profile_ids), 'owner'
--     ON CONFLICT (auth_user_id, profile_id) DO NOTHING;
--   ELSE
--     -- No existing profile found, create a new one
--     INSERT INTO public.profiles (id, auth_user_id, email, profile_data, account_status)
--     VALUES (
--       gen_random_uuid(),
--       NEW.id,
--       COALESCE(NEW.email, NEW.raw_user_meta_data->>'email'),
--       jsonb_build_object('general', jsonb_build_object()),
--       'active'
--     )
--     RETURNING id INTO new_profile_id;
--   END IF;
  
--   RETURN NEW;
-- EXCEPTION
--   WHEN OTHERS THEN
--     RAISE WARNING 'Failed to create profile for user %: %', NEW.id, SQLERRM;
--     RETURN NEW;
-- END;
-- $$ LANGUAGE plpgsql SECURITY INVOKER
-- SET search_path = public, auth;

-------------------------------------------
-- FIFTH VERSION
-------------------------------------------

-- CREATE OR REPLACE FUNCTION auto_link_auth_user_to_profile() RETURNS trigger AS $$
-- DECLARE
--   linked_profile_ids uuid[];
--   new_profile_id uuid;
-- BEGIN
--   -- Try to link to existing profile (for waitlist users)
--   WITH updated_profiles AS (
--     UPDATE public.profiles
--     SET auth_user_id = NEW.id
--     WHERE email = NEW.email AND auth_user_id IS NULL
--     RETURNING id
--   )
--   SELECT array_agg(id) INTO linked_profile_ids FROM updated_profiles;
  
--   -- Create owner roles for linked profiles
--   IF linked_profile_ids IS NOT NULL AND array_length(linked_profile_ids, 1) > 0 THEN
--     INSERT INTO public.profile_user_roles (auth_user_id, profile_id, role)
--     SELECT NEW.id, unnest(linked_profile_ids), 'owner'
--     ON CONFLICT (auth_user_id, profile_id) DO NOTHING;
--   ELSE
--     -- No existing profile found, create a new one
--     INSERT INTO public.profiles (id, auth_user_id, email, profile_data, account_status)
--     VALUES (
--       gen_random_uuid(),
--       NEW.id,
--       COALESCE(NEW.email, NEW.raw_user_meta_data->>'email'),
--       jsonb_build_object('general', jsonb_build_object()),
--       'active'
--     )
--     RETURNING id INTO new_profile_id;
--   END IF;
  
--   RETURN NEW;
-- END;
-- $$ LANGUAGE plpgsql SECURITY DEFINER
-- SET search_path = public, auth;

-------------------------------------------
-- SIXTH VERSION
-------------------------------------------

CREATE OR REPLACE FUNCTION auto_link_auth_user_to_profile() RETURNS trigger AS $$
DECLARE
  linked_profile_ids uuid[];
  new_profile_id uuid;
  generated_slug text;
BEGIN
  -- Try to link to existing profile (for waitlist users)
  WITH updated_profiles AS (
    UPDATE public.profiles
    SET auth_user_id = NEW.id
    WHERE email = NEW.email AND auth_user_id IS NULL
    RETURNING id
  )
  SELECT array_agg(id) INTO linked_profile_ids FROM updated_profiles;
  
  -- Create owner roles for linked profiles
  IF linked_profile_ids IS NOT NULL AND array_length(linked_profile_ids, 1) > 0 THEN
    INSERT INTO public.profile_user_roles (auth_user_id, profile_id, role)
    SELECT NEW.id, unnest(linked_profile_ids), 'owner'
    ON CONFLICT (auth_user_id, profile_id) DO NOTHING;
  ELSE
    -- Generate a slug from the email username
    generated_slug := generate_unique_slug(substring(COALESCE(NEW.email, NEW.raw_user_meta_data->>'email') from '^[^@]+'));
    
    -- No existing profile found, create a new one
    INSERT INTO public.profiles (id, auth_user_id, email, profile_data, account_status, slug)
    VALUES (
      gen_random_uuid(),
      NEW.id,
      COALESCE(NEW.email, NEW.raw_user_meta_data->>'email'),
      jsonb_build_object('general', jsonb_build_object()),
      'active',
      generated_slug
    )
    RETURNING id INTO new_profile_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, auth;

-------------------------------------------
-- SEVENTH VERSION - Random slug generation
-------------------------------------------

CREATE OR REPLACE FUNCTION auto_link_auth_user_to_profile() RETURNS trigger AS $$
DECLARE
  linked_profile_ids uuid[];
  new_profile_id uuid;
  generated_slug text;
  random_string text;
BEGIN
  -- Try to link to existing profile (for waitlist users)
  WITH updated_profiles AS (
    UPDATE public.profiles
    SET auth_user_id = NEW.id
    WHERE email = NEW.email AND auth_user_id IS NULL
    RETURNING id
  )
  SELECT array_agg(id) INTO linked_profile_ids FROM updated_profiles;
  
  -- Create owner roles for linked profiles
  IF linked_profile_ids IS NOT NULL AND array_length(linked_profile_ids, 1) > 0 THEN
    INSERT INTO public.profile_user_roles (auth_user_id, profile_id, role)
    SELECT NEW.id, unnest(linked_profile_ids), 'owner'
    ON CONFLICT (auth_user_id, profile_id) DO NOTHING;
  ELSE
    -- Generate a random slug using first 8 chars of UUID (lowercase alphanumeric)
    random_string := lower(substring(replace(gen_random_uuid()::text, '-', '') from 1 for 8));
    generated_slug := 'user-' || random_string;
    
    -- Ensure uniqueness (unlikely to collide, but check anyway)
    WHILE EXISTS (SELECT 1 FROM public.profiles WHERE slug = generated_slug) OR 
          EXISTS (SELECT 1 FROM public.reserved_slugs WHERE slug = generated_slug) LOOP
      random_string := lower(substring(replace(gen_random_uuid()::text, '-', '') from 1 for 8));
      generated_slug := 'user-' || random_string;
    END LOOP;
    
    -- No existing profile found, create a new one
    INSERT INTO public.profiles (id, auth_user_id, email, profile_data, account_status, slug)
    VALUES (
      gen_random_uuid(),
      NEW.id,
      COALESCE(NEW.email, NEW.raw_user_meta_data->>'email'),
      jsonb_build_object('general', jsonb_build_object()),
      'active',
      generated_slug
    )
    RETURNING id INTO new_profile_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, auth;