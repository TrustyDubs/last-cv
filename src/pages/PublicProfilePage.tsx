import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProfileBySlug, getUserProfileRole } from '@/services/profileService';
import { CVData } from '@/types/cv';
import CVView from '@/components/CVView';
import { Button } from '@/components/ui/button';
import { Share2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useTheme } from '@/components/ThemeProvider';
import { RedditIcon } from '@/components/ui/reddit-icon';
import { UserMenu } from '@/components/UserMenu';
import { useAuth } from '@/context/AuthContext';
import { Banner } from '@/components/ui/banner';

const PublicProfilePage = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { effectiveTheme } = useTheme();
  
  const [cvData, setCvData] = useState<CVData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<'owner' | 'admin' | 'editor' | null>(null);
  const [loadKey, setLoadKey] = useState(0); // Force reload on navigation

  useEffect(() => {
    const loadProfile = async () => {
      if (!slug) {
        setError('No profile slug provided');
        setLoading(false);
        return;
      }

      setLoading(true); // Reset loading state
      try {
        // Load the profile
        const { data: profile, error: profileError } = await getProfileBySlug(slug);
        
        if (profileError || !profile) {
          setError('Profile not found');
          setLoading(false);
          return;
        }

        setCvData(profile.profile_data);

        // Check if user has edit access
        if (user) {
          const role = await getUserProfileRole(slug);
          setUserRole(role);
          
          // If user is owner or editor, redirect to edit mode
          if (role === 'owner' || role === 'editor') {
            navigate(`/${slug}/edit`, { replace: true });
            return;
          }
        }

        setLoading(false);
      } catch (err) {
        console.error('Error loading profile:', err);
        setError('Failed to load profile');
        setLoading(false);
      }
    };

    loadProfile();
  }, [slug, user, navigate, loadKey]);

  // Reload when component becomes visible (e.g., after navigating back)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        setLoadKey(prev => prev + 1);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const handleShare = async () => {
    const url = `${window.location.origin}/${slug}`;
    
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Profile link copied to clipboard!');
    } catch (err) {
      toast.error('Failed to copy link');
    }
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
              <ThemeToggle />
              <UserMenu />
            </div>
          </div>
        </header>
        
        <main className="max-w-3xl mx-auto px-4 sm:px-6 py-32 text-center">
          <h2 className="text-2xl font-semibold mb-4">Profile Not Found</h2>
          <p className="text-muted-foreground mb-8">
            {error || 'The profile you\'re looking for doesn\'t exist or is not publicly available.'}
          </p>
          <Button onClick={() => navigate('/')}>Go Home</Button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative">
      <Banner showWhenUnauthenticated={true} />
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
            <a
              href="https://www.reddit.com/r/joju/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center w-9 h-9 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
              aria-label="Visit Reddit"
            >
              <RedditIcon size={18} className="text-muted-foreground hover:text-foreground transition-colors" />
            </a>
            
            <ThemeToggle />
            
            <Button variant="ghost" size="sm" onClick={handleShare}>
              <Share2 size={18} />
            </Button>

            <UserMenu />
          </div>
        </div>
      </header>
      
      <main className="pt-16">
        {/* Read-only CV View - we'll need to pass a readOnly prop to CVView */}
        <CVView readOnly={true} cvData={cvData} />
      </main>
    </div>
  );
};

export default PublicProfilePage;
