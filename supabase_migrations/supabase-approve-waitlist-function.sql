-- ============================================
-- MIGRATION: Waitlist Approval Function
-- ============================================
-- Creates a function to approve waitlist users and create auth accounts
-- Run this AFTER supabase-restructure-profiles.sql

-- Function to approve a waitlist user and create auth account
-- This function uses security definer to run with elevated privileges

-- !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
-- !!! NOTE: THIS WAS ONE IDEA, NOT CURRENTLY USED, HAS RISKS AND MAY NOT WORK.. Supposedly can't create auth users from within a function? And risks with the Security Definer privilege?
-- This note is being left at the same time as removing the waitlist behavior to be able to pivot to public profiles and slugs for now
-- !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!

create or replace function approve_waitlist_user(waitlist_email text, assign_slug text default null) returns jsonb as $$
declare
  user_requested_slug text;
  final_slug text;
  new_user_id uuid;
  result jsonb;
begin
  -- Get the user's requested slug
  select requested_slug into user_requested_slug
  from profiles
  where email = waitlist_email and account_status = 'waitlist';
  
  if user_requested_slug is null then
    return jsonb_build_object(
      'success', false,
      'error', 'No waitlist entry found for email: ' || waitlist_email
    );
  end if;
  
  -- Determine which slug to use
  if assign_slug is not null then
    final_slug := generate_unique_slug(assign_slug);
  elsif user_requested_slug is not null then
    final_slug := generate_unique_slug(user_requested_slug);
  else
    final_slug := generate_unique_slug(substring(waitlist_email from '^[^@]+'));
  end if;
  
  -- Generate new user ID
  new_user_id := gen_random_uuid();
  
  -- Create auth user with confirmed email
  -- Using raw SQL insert since we have security definer privileges
  insert into auth.users (
    id,
    instance_id,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    aud,
    role,
    created_at,
    updated_at,
    confirmation_token,
    is_sso_user
  ) values (
    new_user_id,
    '00000000-0000-0000-0000-000000000000',
    waitlist_email,
    crypt(gen_random_uuid()::text, gen_salt('bf')), -- Random password
    now(), -- Email confirmed
    jsonb_build_object('provider', 'email', 'providers', array['email']),
    jsonb_build_object('slug', final_slug),
    'authenticated',
    'authenticated',
    now(),
    now(),
    '',
    false
  );
  
  -- Create identity record for email provider
  insert into auth.identities (
    id,
    user_id,
    identity_data,
    provider,
    last_sign_in_at,
    created_at,
    updated_at
  ) values (
    new_user_id,
    new_user_id,
    jsonb_build_object('sub', new_user_id::text, 'email', waitlist_email),
    'email',
    now(),
    now(),
    now()
  );
  
  -- Update profile with beta status, slug, and link to auth user
  update profiles
  set 
    account_status = 'beta',
    slug = final_slug,
    approved_at = now(),
    auth_user_id = new_user_id
  where email = waitlist_email and account_status = 'waitlist';
  
  -- Return success
  result := jsonb_build_object(
    'success', true,
    'email', waitlist_email,
    'slug', final_slug,
    'user_id', new_user_id,
    'message', 'User approved. They can now sign in with magic link at /login'
  );
  
  return result;
  
exception when others then
  return jsonb_build_object(
    'success', false,
    'error', SQLERRM
  );
end;
$$ language plpgsql security definer set search_path = public, auth;

-- Grant execute permission to authenticated users (for admin dashboard)
-- You can restrict this further to specific roles later
grant execute on function approve_waitlist_user(text, text) to authenticated;

-- ============================================
-- ADMIN WORKFLOW
-- ============================================

-- 1. View waitlist entries:
-- select id, email, requested_slug, created_at, waitlist_notes
-- from profiles
-- where account_status = 'waitlist'
-- order by created_at asc;

-- 2. Approve user and create auth account (all in one step):
-- select approve_waitlist_user('user@example.com');
-- OR with custom slug:
-- select approve_waitlist_user('user@example.com', 'custom-slug');
--
-- This function will:
-- - Create auth.users entry with confirmed email
-- - Create auth.identities entry for email provider
-- - Update profile to beta status and assign slug
-- - Link auth_user_id to profile
-- - Return success/error message

-- 3. User can now sign in:
-- - Go to /login
-- - Enter email
-- - Click "Send Magic Link"
-- - Check email and click link
-- - Redirected to profile page, ready to use

-- 4. Optional - Send custom notification email to user
-- (You can set up email notifications separately)

-- ============================================
-- EXAMPLE USAGE
-- ============================================

-- Approve with requested slug:
-- select approve_waitlist_user('user@example.com');

-- Approve with custom slug:
-- select approve_waitlist_user('user@example.com', 'awesome-user');

-- Check result:
-- select * from profiles where email = 'user@example.com';
-- select * from auth.users where email = 'user@example.com';
