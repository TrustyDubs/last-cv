import { useAuth } from '@/context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { User, LogOut, CircleUser, CircleUserRound, Download, Moon, Sun, Monitor } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getUserSlug } from '@/services/profileService';
import { useEffect, useState } from 'react';
import { RedditIcon } from '@/components/ui/reddit-icon';
import { useTheme } from '@/components/ThemeProvider';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

export const UserMenu = () => {
  const { user, signOut, loading } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, setTheme } = useTheme();
  const [userSlug, setUserSlug] = useState<string | null>(null);

  useEffect(() => {
    const loadSlug = async () => {
      if (user) {
        const slug = await getUserSlug();
        setUserSlug(slug);
      }
    };
    loadSlug();
  }, [user]);

  const handleSignOut = async () => {
    try {
      await signOut();
      toast({
        title: "Success",
        description: "Logged out successfully!",
      });
      navigate('/');
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "An error occurred",
        variant: "destructive",
      });
    }
  };

  const handleProfileClick = () => {
    if (userSlug) {
      navigate(`/${userSlug}/edit`);
    } else {
      navigate('/local-profile');
    }
  };

  const handleExport = () => {
    navigate('/profile/export-preview', { state: { from: location.pathname } });
  };

  const handleReddit = () => {
    window.open('https://www.reddit.com/r/joju/', '_blank', 'noopener,noreferrer');
  };

  const handleThemeChange = (value: string) => {
    if (value) {
      setTheme(value as 'light' | 'dark' | 'system');
    }
  };

  // Check if we're on the profile edit page
  const isOnEditPage = location.pathname.includes('/edit');

  if (loading) {
    return (
      <Button variant="ghost" size="sm" disabled>
        Loading...
      </Button>
    );
  }

  if (!user) {
    return (
      <Button variant="outline" size="sm" onClick={() => navigate('/login')}>
        Sign In
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="">
          <Avatar>
            <AvatarImage src={user?.photoURL || '/Avatar.svg'} />
            <AvatarFallback>YN</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem disabled>
          <span>{user.email}</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleProfileClick}>
          <User className="mr-2 h-4 w-4" />
          <span>Profile</span>
        </DropdownMenuItem>

        {isOnEditPage && (
          <DropdownMenuItem onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            <span>Export</span>
          </DropdownMenuItem>
        )}

        <DropdownMenuItem onClick={handleSignOut}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>Sign Out</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={handleReddit}>
          <RedditIcon size={16} className="mr-2" />
          <span>Visit the Joju Reddit</span>
        </DropdownMenuItem>

        <div className="px-2 py-2">
          <ToggleGroup 
            type="single" 
            value={theme} 
            onValueChange={handleThemeChange}
            className="grid grid-cols-3 gap-1"
          >
            <ToggleGroupItem value="light" aria-label="Light mode" className="flex-1">
              <Sun className="h-4 w-4" />
            </ToggleGroupItem>
            <ToggleGroupItem value="dark" aria-label="Dark mode" className="flex-1">
              <Moon className="h-4 w-4" />
            </ToggleGroupItem>
            <ToggleGroupItem value="system" aria-label="System theme" className="flex-1">
              <Monitor className="h-4 w-4" />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
