import { useCV } from '@/context/CVContext';
import { useLocation, useNavigate } from 'react-router-dom';
import CVView from '@/components/CVView';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Download, Share2, Info, Rows3, Save, Check, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { EnhancedStickyToolbar } from '@/components/EnhancedStickyToolbar';
import { RedditIcon } from '@/components/ui/reddit-icon';
import { useTheme } from '@/components/ThemeProvider';
import { UserMenu } from '@/components/UserMenu';
import { BLANK_TEMPLATE } from '@/components/SectionTemplates';
import { useAuth } from '@/context/AuthContext';
import { useEffect } from 'react';

const ProfilePage = () => {
  const { cvData, setCVData, saveProfile, isSaving, hasUnsavedChanges, lastSavedAt, isDemoMode, loadFromLocalStorage } = useCV();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { effectiveTheme } = useTheme();
  const isPdfUpload = location.state?.isPdf;
  
  // Load from localStorage on mount for /local-profile route
  useEffect(() => {
    if (location.pathname === '/local-profile' && !cvData) {
      loadFromLocalStorage();
    }
  }, [location.pathname, cvData, loadFromLocalStorage]);
  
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

  // Format last saved time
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
            
            {cvData && (
              <>
                <Button variant="ghost" size="sm" onClick={handleExport}>
                  <Download size={18} className="" />
                </Button>
                
                <Button variant="ghost" size="sm">
                  <Share2 size={18} className="" />
                </Button>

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
              </>
            )}

            <UserMenu />
          </div>
        </div>
      </header>
      
      <main>
        {cvData ? (
          <>
            <CVView />
            <EnhancedStickyToolbar />
          </>
        ) : isPdfUpload ? (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-32 text-center">
            <h2 className="text-2xl font-semibold mb-4">PDF Upload Received</h2>
            <p className="text-muted-foreground mb-8">
              PDF parsing is not yet implemented. Please upload a JSON file to see your CV data.
            </p>
            <Button onClick={() => navigate('/')}>Back to Import</Button>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-32 text-center">
            <h2 className="text-2xl font-semibold mb-4">No CV Data</h2>
            <p className="text-muted-foreground mb-8">
              You haven't imported any CV data yet. Upload a file or start a profile from scratch.
            </p>
            {/* <Button onClick={() => navigate('/')}>Back to Import</Button> */}
            
            <Button
              variant="outline"
              className="rounded-full w-96 py-2 text-sm text-white/80 font-normal my-4 bg-white/10 hover:bg-white/20 backdrop-blur-md border-white/20"
              onClick={() => {
                setCVData(BLANK_TEMPLATE);
                navigate('/profile');
              }}
            >
              START FROM SCRATCH
            </Button>
          </div>
        )}
      </main>
    </div>
  );
};

export default ProfilePage;
