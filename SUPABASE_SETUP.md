# Supabase Setup for JojuApp

This document tracks the setup and integration of Supabase with JojuApp.

## Progress Tracker

- [x] Create Supabase project
- [x] Configure authentication
- [x] Get API keys
- [x] Set up environment variables
- [x] Install Supabase client
- [ ] Set up basic authentication (Phase 0)
- [ ] Create database tables
- [ ] Set up Row-Level Security (RLS)
- [ ] Create Supabase client file
- [ ] Create Auth Context
- [ ] Create Profile Service
- [ ] Create Achievement Service
- [ ] Integrate with CV Context
- [ ] Test database operations

## 1. Supabase Project Setup

- **Project Name**: jojuapp
- **Project URL**: https://kefjgkgawqatjcdmbrxq.supabase.co
- **Project Reference ID**: kefjgkgawqatjcdmbrxq

## 2. Implementation Phases

### Phase 0: Authentication Only (Start Here)

This phase sets up authentication without any database schema, allowing you to test user signup/login before committing to the full database structure.

**What you'll accomplish:**
- User signup and login functionality
- Session management
- Basic authentication UI
- No database tables required (Supabase handles auth users automatically)

**Steps:**

1. **Install Supabase Client** (if not already done):
   ```bash
   npm install @supabase/supabase-js
   ```

2. **Set up environment variables** in your `.env` file:
   ```
   VITE_SUPABASE_URL=https://kefjgkgawqatjcdmbrxq.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

3. **Create Supabase client** at `src/lib/supabase.ts`:
   ```typescript
   import { createClient } from '@supabase/supabase-js';
   
   const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
   const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
   
   export const supabase = createClient(supabaseUrl, supabaseAnonKey);
   ```

4. **Configure authentication in Supabase dashboard**:
   - Go to Authentication → Settings
   - Set Site URL: `http://localhost:5173` (for development)
   - Add Redirect URLs: `http://localhost:5173/**`
   - Enable Email provider (or other providers as needed)
   - Configure email templates if desired

5. **Create Auth Context** at `src/context/AuthContext.tsx`:
   ```typescript
   import React, { createContext, useContext, useEffect, useState } from 'react';
   import { Session, User } from '@supabase/supabase-js';
   import { supabase } from '@/lib/supabase';
   
   interface AuthContextType {
     session: Session | null;
     user: User | null;
     loading: boolean;
     signIn: (email: string, password: string) => Promise<void>;
     signUp: (email: string, password: string) => Promise<void>;
     signOut: () => Promise<void>;
   }
   
   const AuthContext = createContext<AuthContextType | undefined>(undefined);
   
   export function AuthProvider({ children }: { children: React.ReactNode }) {
     const [session, setSession] = useState<Session | null>(null);
     const [user, setUser] = useState<User | null>(null);
     const [loading, setLoading] = useState(true);
   
     useEffect(() => {
       // Get initial session
       supabase.auth.getSession().then(({ data: { session } }) => {
         setSession(session);
         setUser(session?.user ?? null);
         setLoading(false);
       });
   
       // Listen for auth changes
       const { data: { subscription } } = supabase.auth.onAuthStateChange(
         (_event, session) => {
           setSession(session);
           setUser(session?.user ?? null);
           setLoading(false);
         }
       );
   
       return () => subscription.unsubscribe();
     }, []);
   
     const signIn = async (email: string, password: string) => {
       const { error } = await supabase.auth.signInWithPassword({ email, password });
       if (error) throw error;
     };
   
     const signUp = async (email: string, password: string) => {
       const { error } = await supabase.auth.signUp({ email, password });
       if (error) throw error;
     };
   
     const signOut = async () => {
       const { error } = await supabase.auth.signOut();
       if (error) throw error;
     };
   
     return (
       <AuthContext.Provider value={{ session, user, loading, signIn, signUp, signOut }}>
         {children}
       </AuthContext.Provider>
     );
   }
   
   export function useAuth() {
     const context = useContext(AuthContext);
     if (context === undefined) {
       throw new Error('useAuth must be used within an AuthProvider');
     }
     return context;
   }
   ```

6. **Wrap your app with AuthProvider** in `src/App.tsx` or `src/main.tsx`:
   ```typescript
   import { AuthProvider } from './context/AuthContext';
   
   // In your app setup:
   <AuthProvider>
     <App />
   </AuthProvider>
   ```

7. **Create basic auth UI components** (Login/Signup forms):
   - Use the `useAuth()` hook to access authentication functions
   - Test signup, login, and logout functionality

8. **Test authentication**:
   - Sign up a new user
   - Verify email confirmation (if enabled)
   - Log in with credentials
   - Check that session persists on page reload
   - Test logout functionality

**What's NOT included in Phase 0:**
- No database tables
- No user profiles
- No data storage
- Just authentication and session management

Once authentication is working, you can proceed to Phase 1 to add the database schema.

### Phase 1: Core Database Tables (MVP)

- **Profiles**: User profile information
- **User Settings**: User preferences and settings
- **Achievements**: User accomplishments stored as JSONB
- **Contact**: User contact methods
- **Views**: User-created views of their achievements
- **View Sections**: Sections within a view
- **View Items**: Links between achievements and view sections

### Phase 2: Vanity URLs (Beta Testing)

- **Vanity URLs**: Custom slugs for views
- Beta testing limit of 3 vanity URLs per user

### Phase 3: Full Subscription System

- **User Subscriptions**: Subscription tiers and limits
- **Custom Domains**: User-owned domains
- **Domain View Mappings**: Links between domains and views

## 3. URL Routing Strategy

### Phase 1: Basic URL Structure
- Pinned view: `jojuapp.com/u/{username}`
- Other views: `jojuapp.com/u/{username}/{system-slug}`

### Phase 2: Vanity URLs
- Adds: `jojuapp.com/{vanity-slug}`

### Phase 3: Custom Domains
- Adds: `{custom-domain}/[path]`

## 4. Implementation Steps

1. **Create Database Tables**:
   - Run the SQL script in the Supabase SQL Editor
   - The script will create all tables, functions, and RLS policies

2. **Set Up Authentication**:
   - Configure email authentication
   - Set up redirect URLs

3. **Create Client Files**:
   - Create Supabase client file
   - Create Auth context
   - Create service files for data operations

4. **Implement URL Routing**:
   - Set up routes for username/slug pattern
   - Implement view resolution logic

5. **Test Operations**:
   - Create test users
   - Test CRUD operations on all tables
   - Verify RLS policies are working correctly

## 5. Supabase Client Setup

```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

## 6. Auth Context

```typescript
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

interface AuthContextType {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const signUp = async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  return (
    <AuthContext.Provider value={{ session, user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
```

## 7. Profile Service

```typescript
import { supabase } from '@/lib/supabase';
import { GeneralInfo } from '@/types/cv';

// Convert from app structure to database structure
function toDbProfile(profileData: Partial<GeneralInfo>) {
  return {
    display_name: profileData.displayName,
    profession: profileData.profession,
    location: profileData.location,
    pronouns: profileData.pronouns,
    byline: profileData.byline,
    website: profileData.website,
    website_url: profileData.websiteURL,
    about: profileData.about,
    profile_photo_url: profileData.profilePhoto,
    profile_photo_bg: profileData.profilePhotoBg,
    username: profileData.username,
  };
}

// Convert from database structure to app structure
function toAppProfile(dbProfile: any): Partial<GeneralInfo> {
  return {
    displayName: dbProfile.display_name,
    profession: dbProfile.profession,
    location: dbProfile.location,
    pronouns: dbProfile.pronouns,
    byline: dbProfile.byline,
    website: dbProfile.website,
    websiteURL: dbProfile.website_url,
    about: dbProfile.about,
    profilePhoto: dbProfile.profile_photo_url,
    profilePhotoBg: dbProfile.profile_photo_bg,
    username: dbProfile.username,
  };
}

export async function getProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  
  return { 
    data: data ? toAppProfile(data) : null, 
    error 
  };
}

export async function updateProfile(userId: string, profileData: Partial<GeneralInfo>) {
  const { data, error } = await supabase
    .from('profiles')
    .update(toDbProfile(profileData))
    .eq('id', userId)
    .select();
  
  return { 
    data: data && data.length > 0 ? toAppProfile(data[0]) : null, 
    error 
  };
}

export async function createProfile(userId: string, email: string, profileData: Partial<GeneralInfo>) {
  const dbProfileData = {
    id: userId,
    email,
    username: profileData.username || email.split('@')[0],
    display_name: profileData.displayName || '',
    ...toDbProfile(profileData)
  };

  const { data, error } = await supabase
    .from('profiles')
    .insert(dbProfileData)
    .select();
  
  return { 
    data: data && data.length > 0 ? toAppProfile(data[0]) : null, 
    error 
  };
}
```

## 8. Achievement Service

```typescript
import { supabase } from '@/lib/supabase';

export async function getAchievements(userId: string, type?: string) {
  let query = supabase
    .from('achievements')
    .select('*')
    .eq('user_id', userId)
    .order('sort_order', { ascending: true });
  
  if (type) {
    query = query.eq('type', type);
  }
  
  const { data, error } = await query;
  
  // Transform the data to match your app's structure
  const transformedData = data?.map(item => ({
    ...item.data,
    dbId: item.id, // Keep the database ID for reference
    type: item.type
  }));
  
  return { data: transformedData, error };
}

export async function addAchievement(userId: string, type: string, achievementData: any) {
  const { data, error } = await supabase
    .from('achievements')
    .insert({
      user_id: userId,
      type,
      data: achievementData
    })
    .select();
  
  return { 
    data: data && data.length > 0 ? {
      ...data[0].data,
      dbId: data[0].id,
      type: data[0].type
    } : null, 
    error 
  };
}

export async function updateAchievement(id: string, userId: string, achievementData: any) {
  const { data, error } = await supabase
    .from('achievements')
    .update({ data: achievementData })
    .eq('id', id)
    .eq('user_id', userId)
    .select();
  
  return { 
    data: data && data.length > 0 ? {
      ...data[0].data,
      dbId: data[0].id,
      type: data[0].type
    } : null, 
    error 
  };
}

export async function deleteAchievement(id: string, userId: string) {
  return await supabase
    .from('achievements')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);
}
```

## 9. View Service

```typescript
import { supabase } from '@/lib/supabase';

export async function getViews(userId: string) {
  const { data, error } = await supabase
    .from('views')
    .select('*')
    .eq('user_id', userId);
  
  return { data, error };
}

export async function getView(userId: string, systemSlug: string) {
  const { data, error } = await supabase
    .from('views')
    .select('*')
    .eq('user_id', userId)
    .eq('system_slug', systemSlug)
    .single();
  
  return { data, error };
}

export async function getPinnedView(userId: string) {
  const { data, error } = await supabase
    .from('views')
    .select('*')
    .eq('user_id', userId)
    .eq('is_pinned', true)
    .single();
  
  return { data, error };
}

export async function createView(userId: string, viewData: any) {
  // system_slug will be auto-generated by the trigger
  const { data, error } = await supabase
    .from('views')
    .insert({
      user_id: userId,
      name: viewData.name,
      description: viewData.description,
      is_public: viewData.isPublic || false,
      is_pinned: viewData.isPinned || false,
      template_key: viewData.templateKey,
      theme_settings: viewData.themeSettings || {},
      seo_settings: viewData.seoSettings || {}
    })
    .select();
  
  // If this is the first view or marked as pinned, ensure it's set as pinned
  if (data && data.length > 0 && viewData.isPinned) {
    await supabase.rpc('set_pinned_view', {
      user_id: userId,
      view_id: data[0].id
    });
  }
  
  return { data: data && data.length > 0 ? data[0] : null, error };
}

export async function updateView(id: string, userId: string, viewData: any) {
  const { data, error } = await supabase
    .from('views')
    .update({
      name: viewData.name,
      description: viewData.description,
      is_public: viewData.isPublic,
      theme_settings: viewData.themeSettings,
      seo_settings: viewData.seoSettings
    })
    .eq('id', id)
    .eq('user_id', userId)
    .select();
  
  // If marked as pinned, ensure it's set as pinned
  if (data && data.length > 0 && viewData.isPinned) {
    await supabase.rpc('set_pinned_view', {
      user_id: userId,
      view_id: id
    });
  }
  
  return { data: data && data.length > 0 ? data[0] : null, error };
}

export async function deleteView(id: string, userId: string) {
  return await supabase
    .from('views')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);
}
```

## 10. Next Steps

- [ ] Execute SQL scripts in Supabase SQL Editor
- [ ] Create client files in the project
- [ ] Test authentication flow
- [ ] Test data operations
- [ ] Integrate with existing UI components
