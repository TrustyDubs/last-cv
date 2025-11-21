import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { getProfileBySlug, getUserProfileRole } from '@/services/profileService';
import { useCV } from '@/context/CVContext';
import { useAuth } from '@/context/AuthContext';
import CVView from '@/components/CVView';
import { Button } from '@/components/ui/button';
import { Download, Share2, Save, Check, Loader2, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { EnhancedStickyToolbar } from '@/components/EnhancedStickyToolbar';
import { useTheme } from '@/components/ThemeProvider';
import { UserMenu } from '@/components/UserMenu';

const ProfileEditPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { cvData, setCVData, saveProfile, isSaving, hasUnsavedChanges, lastSavedAt } = useCV();
  const { effectiveTheme } = useTheme();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<'owner' | 'admin' | 'editor' | null>(null);
  const [hasLoadedProfile, setHasLoadedProfile] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      if (!slug) {
        setError('No profile slug provided');
        setLoading(false);
        return;
      }

      if (!user) {
        // Not authenticated, redirect to public view
        navigate(`/${slug}`, { replace: true });
        return;
      }

      // Only load once
      if (hasLoadedProfile) return;

      try {
        // Check user's role
        const role = await getUserProfileRole(slug);
        setUserRole(role);

        // Only owner and editor can access edit mode
        if (role !== 'owner' && role !== 'editor') {
          navigate(`/${slug}`, { replace: true });
          return;
        }

        // Load the profile
        const { data: profile, error: profileError } = await getProfileBySlug(slug);
        
        if (profileError || !profile) {
          setError('Profile not found');
          setLoading(false);
          return;
        }

        setCVData(profile.profile_data);
        setHasLoadedProfile(true);
        setLoading(false);
      } catch (err) {
        console.error('Error loading profile:', err);
        setError('Failed to load profile');
        setLoading(false);
      }
    };

    loadProfile();
  }, [slug, user, navigate, setCVData, hasLoadedProfile]);

  const handleExport = () => {
    navigate('/profile/export-preview', { state: { from: location.pathname } });
  };

  const handleSave = async () => {
    try {
      await saveProfile();
      toast.success('Profile saved successfully!');
    } catch (error) {
      toast.error('Failed to save profile');
      console.error('Save error:', error);
    }
  };

  const handleShareProfile = () => {
    const url = `${window.location.origin}/${slug}`;
    navigator.clipboard.writeText(url);
    toast.success('Profile URL copied to clipboard!');
  };

  const getStatusText = () => {
    if (isSaving) return 'Saving...';
    if (hasUnsavedChanges) return 'Unsaved changes';
    if (lastSavedAt) {
      const now = new Date();
      const diff = Math.floor((now.getTime() - lastSavedAt.getTime()) / 1000);
      if (diff < 60) return 'Saved just now';
      if (diff < 3600) return `Saved ${Math.floor(diff / 60)}m ago`;
      return 'Saved';
    }
    return 'Not saved';
  };

  const getStatusIcon = () => {
    if (isSaving) return <Loader2 size={16} className="animate-spin" />;
    if (hasUnsavedChanges) return <Save size={16} />;
    return <Check size={16} />;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !cvData) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border sticky top-0 bg-background/80 backdrop-blur-sm z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
            <Button variant="ghost" size="icon" onClick={() => navigate('/')} className="p-0 w-auto h-auto hover:bg-transparent">
              <img 
                src={effectiveTheme === 'dark' ? 
                  "/Joju_Logo_Neon_Overlapped_White.png" : 
                  "/Joju_Logo_Neon_Overlapped_Black2.png"} 
                alt="Joju Logo" 
                className="h-10 w-auto" 
              />
            </Button>
            
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 ml-2">
                <span className="text-sm text-muted-foreground">
                  {getStatusText()}
                </span>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={handleSave}
                        disabled={isSaving}
                        className="h-9 w-9"
                      >
                        {getStatusIcon()}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{hasUnsavedChanges ? 'Save now' : 'Auto-save enabled'}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>

              <Button variant="ghost" size="sm" onClick={handleShareProfile}>
                <Share2 size={18} />
              </Button>

              <UserMenu />
            </div>
          </div>
        </header>
        
        <main className="max-w-3xl mx-auto px-4 sm:px-6 py-32 text-center">
          <h2 className="text-2xl font-semibold mb-4">Access Denied</h2>
          <p className="text-muted-foreground mb-8">
            {error || 'You don\'t have permission to edit this profile.'}
          </p>
          <Button onClick={() => navigate('/')}>Go Home</Button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border sticky top-0 bg-background/80 backdrop-blur-sm z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')} className="p-0 w-auto h-auto hover:bg-transparent">
            <img 
              src={effectiveTheme === 'dark' ? 
                "/Joju_Logo_Neon_Overlapped_White.png" : 
                "/Joju_Logo_Neon_Overlapped_Black2.png"} 
              alt="Joju Logo" 
              className="h-10 w-auto" 
            />
          </Button>
          
          <div className="flex items-center gap-2">


            <div className="flex items-center gap-2 ml-2">
              <span className="text-sm text-muted-foreground">
                {getStatusText()}
              </span>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={handleSave}
                      disabled={isSaving}
                      className="h-9 w-9"
                    >
                      {getStatusIcon()}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{hasUnsavedChanges ? 'Save now' : 'Auto-save enabled'}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <Button variant="ghost" size="sm" onClick={handleShareProfile}>
                <Share2 size={18} />
              </Button>
            </div>

            <UserMenu />
          </div>
        </div>
      </header>
      
      <main>
        <CVView />
        <EnhancedStickyToolbar />
      </main>
    </div>
  );
};

export default ProfileEditPage;
