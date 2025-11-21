import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle2, XCircle, Loader2, ExternalLink, Copy } from 'lucide-react';
import { checkSlugAvailability, updateProfileSlug, getUserSlug } from '@/services/profileService';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';

export const SlugSettings = () => {
  const { user } = useAuth();
  const [currentSlug, setCurrentSlug] = useState<string | null>(null);
  const [newSlug, setNewSlug] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [availability, setAvailability] = useState<{ available: boolean; error?: string } | null>(null);
  const [loadingCurrent, setLoadingCurrent] = useState(true);

  useEffect(() => {
    const loadCurrentSlug = async () => {
      if (!user) return;
      
      try {
        const slug = await getUserSlug();
        setCurrentSlug(slug);
      } catch (error) {
        console.error('Error loading current slug:', error);
      } finally {
        setLoadingCurrent(false);
      }
    };

    loadCurrentSlug();
  }, [user]);

  useEffect(() => {
    if (!newSlug) {
      setAvailability(null);
      return;
    }

    const checkDebounced = setTimeout(async () => {
      setIsChecking(true);
      try {
        const result = await checkSlugAvailability(newSlug);
        setAvailability(result);
      } catch (error) {
        console.error('Error checking slug:', error);
        setAvailability({ available: false, error: 'Failed to check availability' });
      } finally {
        setIsChecking(false);
      }
    }, 500);

    return () => clearTimeout(checkDebounced);
  }, [newSlug]);

  const handleUpdateSlug = async () => {
    if (!availability?.available) return;

    setIsUpdating(true);
    try {
      const { error } = await updateProfileSlug(newSlug);
      
      if (error) {
        toast.error(error.message || 'Failed to update slug');
        return;
      }

      setCurrentSlug(newSlug);
      setNewSlug('');
      setAvailability(null);
      toast.success('Profile URL updated successfully!');
    } catch (error) {
      console.error('Error updating slug:', error);
      toast.error('Failed to update slug');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCopyUrl = () => {
    if (!currentSlug) return;
    
    const url = `${window.location.origin}/${currentSlug}`;
    navigator.clipboard.writeText(url);
    toast.success('Profile URL copied to clipboard!');
  };

  const handleVisitProfile = () => {
    if (!currentSlug) return;
    window.open(`/${currentSlug}`, '_blank');
  };

  if (!user) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Profile URL</CardTitle>
          <CardDescription>Sign in to set up your custom profile URL</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile URL</CardTitle>
        <CardDescription>
          Customize your public profile URL. This is how others will find and view your profile.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {loadingCurrent ? (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading current URL...</span>
          </div>
        ) : currentSlug ? (
          <div className="space-y-2">
            <Label>Current Profile URL</Label>
            <div className="flex items-center gap-2">
              <div className="flex-1 px-3 py-2 bg-muted rounded-md font-mono text-sm">
                joju.app/{currentSlug}
              </div>
              <Button variant="outline" size="icon" onClick={handleCopyUrl}>
                <Copy className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" onClick={handleVisitProfile}>
                <ExternalLink className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ) : (
          <Alert>
            <AlertDescription>
              You don't have a custom URL yet. Set one below to make your profile publicly accessible.
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-2">
          <Label htmlFor="new-slug">
            {currentSlug ? 'Change URL' : 'Set Profile URL'}
          </Label>
          <div className="flex items-start gap-2">
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">joju.app/</span>
                <Input
                  id="new-slug"
                  value={newSlug}
                  onChange={(e) => setNewSlug(e.target.value.toLowerCase())}
                  placeholder="your-username"
                  className="flex-1"
                  disabled={isUpdating}
                />
                {isChecking && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                {!isChecking && availability && (
                  availability.available ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-destructive" />
                  )
                )}
              </div>
              {availability && !availability.available && (
                <p className="text-sm text-destructive">
                  {availability.error || 'This URL is not available'}
                </p>
              )}
              {availability && availability.available && (
                <p className="text-sm text-green-600">
                  This URL is available!
                </p>
              )}
            </div>
            <Button
              onClick={handleUpdateSlug}
              disabled={!availability?.available || isUpdating || !newSlug}
            >
              {isUpdating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                currentSlug ? 'Update' : 'Set URL'
              )}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            3-30 characters, lowercase letters, numbers, and hyphens only. Must start and end with a letter or number.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
