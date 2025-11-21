import { supabase } from '@/lib/supabase';
import { CVData } from '@/types/cv';
import { validateCVData } from '@/schemas/cvDataSchema';
import { sanitizeObject } from '@/lib/sanitize';

export interface Profile {
  id: string;
  auth_user_id?: string | null;
  email: string;
  profile_data: CVData;
  created_at: string;
  updated_at: string;
  account_status?: string;
  slug?: string;
  requested_slug?: string;
}

/**
 * Get the current user's profile
 */
export async function getCurrentUserProfile() {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    return { data: null, error: new Error('Not authenticated') };
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('auth_user_id', user.id)
    .single();

  return { data: data as Profile | null, error };
}

/**
 * Create a new profile for the current user
 */
export async function createProfile(email: string, profileData: CVData, skipValidation = false) {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    return { data: null, error: new Error('Not authenticated') };
  }

  try {
    // Step 1: Sanitize all string inputs to prevent XSS (ALWAYS do this)
    const sanitized = sanitizeObject(profileData);
    
    // Step 2: Validate structure only for untrusted sources
    // Skip validation for AI-generated data (trusted internal source)
    const validated = skipValidation ? sanitized : validateCVData(sanitized);

    const { data, error } = await supabase
      .from('profiles')
      .insert({
        id: crypto.randomUUID(),
        auth_user_id: user.id,
        email,
        profile_data: validated
      })
      .select()
      .single();

    return { data: data as Profile | null, error };
  } catch (validationError) {
    console.error('Validation error:', validationError);
    return { 
      data: null, 
      error: new Error(`Validation failed: ${validationError instanceof Error ? validationError.message : 'Unknown error'}`) 
    };
  }
}

/**
 * Update the current user's profile data
 */
export async function updateProfileData(profileData: CVData, skipValidation = false) {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    return { data: null, error: new Error('Not authenticated') };
  }

  try {
    // Step 1: Sanitize all string inputs to prevent XSS (ALWAYS do this)
    const sanitized = sanitizeObject(profileData);
    
    // Step 2: Validate structure only for untrusted sources
    // Skip validation for AI-generated data (trusted internal source)
    const validated = skipValidation ? sanitized : validateCVData(sanitized);

    const { data, error } = await supabase
      .from('profiles')
      .update({ profile_data: validated })
      .eq('auth_user_id', user.id)
      .select()
      .single();

    return { data: data as Profile | null, error };
  } catch (validationError) {
    console.error('Validation error:', validationError);
    return { 
      data: null, 
      error: new Error(`Validation failed: ${validationError instanceof Error ? validationError.message : 'Unknown error'}`) 
    };
  }
}

/**
 * Delete the current user's profile
 */
export async function deleteProfile() {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    return { error: new Error('Not authenticated') };
  }

  const { error } = await supabase
    .from('profiles')
    .delete()
    .eq('auth_user_id', user.id);

  return { error };
}

/**
 * Check if current user has a profile
 */
export async function hasProfile(): Promise<boolean> {
  const { data } = await getCurrentUserProfile();
  return data !== null;
}

/**
 * Get current user's slug
 */
export async function getUserSlug(): Promise<string | null> {
  const { data } = await getCurrentUserProfile();
  return data?.slug || null;
}

/**
 * Get profile by slug (public or owned)
 */
export async function getProfileBySlug(slug: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('slug', slug)
    .single();

  return { data: data as Profile | null, error };
}

/**
 * Check if current user owns a profile by slug
 */
export async function userOwnsProfile(slug: string): Promise<boolean> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) return false;

  // Step 1: Get the profile ID by slug
  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('slug', slug)
    .single();

  if (!profile) return false;

  // Step 2: Check if user has owner role for this profile
  const { data: roleData } = await supabase
    .from('profile_user_roles')
    .select('role')
    .eq('profile_id', profile.id)
    .eq('auth_user_id', user.id)
    .eq('role', 'owner')
    .maybeSingle();

  return !!roleData;
}

/**
 * Get user's role for a profile
 */
export async function getUserProfileRole(slug: string): Promise<'owner' | 'admin' | 'editor' | null> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) return null;

  // First get the profile ID
  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('slug', slug)
    .single();

  if (!profile) return null;

  // Then get the user's role
  const { data: roleData } = await supabase
    .from('profile_user_roles')
    .select('role')
    .eq('profile_id', profile.id)
    .eq('auth_user_id', user.id)
    .maybeSingle();

  return (roleData?.role as 'owner' | 'admin' | 'editor') || null;
}

/**
 * Check if slug is available
 */
export async function checkSlugAvailability(slug: string): Promise<{ available: boolean; error?: string }> {
  // Validate format client-side first
  const slugRegex = /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/;
  
  if (!slugRegex.test(slug)) {
    return { 
      available: false, 
      error: 'Slug must be 3-30 characters, lowercase letters, numbers, and hyphens only' 
    };
  }

  // Check with database
  const { data, error } = await supabase.rpc('is_slug_available', { check_slug: slug });

  if (error) {
    return { available: false, error: error.message };
  }

  return { available: data === true };
}

/**
 * Update user's profile slug
 */
export async function updateProfileSlug(newSlug: string) {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    return { data: null, error: new Error('Not authenticated') };
  }

  // Check availability first
  const { available, error: availError } = await checkSlugAvailability(newSlug);
  if (!available) {
    return { data: null, error: new Error(availError || 'Slug not available') };
  }

  const { data, error } = await supabase
    .from('profiles')
    .update({ slug: newSlug })
    .eq('auth_user_id', user.id)
    .select()
    .single();

  return { data: data as Profile | null, error };
}

/**
 * Get all profiles the current user has access to
 */
export async function getUserProfiles() {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    return { data: null, error: new Error('Not authenticated') };
  }

  const { data, error } = await supabase
    .from('profiles')
    .select(`
      *,
      profile_user_roles!inner(role)
    `)
    .eq('profile_user_roles.auth_user_id', user.id);

  return { data: data as (Profile & { profile_user_roles: { role: string }[] })[] | null, error };
}
