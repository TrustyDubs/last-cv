// Handles magic link redirects
// Verifies the session
// Redirects to profile on success
// Shows loading state during verification

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import { getUserSlug } from '@/services/profileService';
import { MatrixBackground } from '@/components/ui/matricks-background';

// Static config to prevent re-creating objects on every render
const MATRIX_BG_CONFIG = {
  emphasizedMessages: [
    "Signing you in...",
  ],
  typingSpeed: 10,
  messageDuration: 3000,
  fadeOutDuration: 1000,
  emphasizedPosition: { x: 50, y: 50 },
  textAlignment: "center" as const,
  lineHeight: 1.5,
  primaryColor: "40, 40, 40",
  fontSize: 18,
  animationSpeed: 0.5,
  animationPattern: "random" as const,
  patternSpeed: 0.5,
  characterSpacing: 1.5,
  emphasizedColor: "255, 255, 255",
  emphasizedGlow: true,
  emphasizedPulse: true,
  emphasizedSize: 18,
  customFont: "JojuOne",
  // Ripple effect colors (for when pattern is "ripple")
  rippleLowColor: "10, 10, 10",
  rippleHighColor: "40, 40, 40",
  rippleIntensity: 2,
  rippleDensity: 0.5,
  // Flash effect
  maxFlashIntensity: 0.4,
  flashFrequency: 0.001,
  // Vignette effect
  vignetteEnabled: true,
  vignetteIntensity: 0.8,
  vignetteSpread: 0.4,
  vignetteColor: "0, 0, 0"
};

export default function AuthCallbackPage() {
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Handle the magic link callback
    const handleAuthCallback = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        
        if (error) throw error;
        
        if (data.session) {
          toast({
            title: "Success",
            description: "Logged in successfully!",
          });
          
          // Get user's slug and redirect appropriately
          try {
            const slug = await getUserSlug();
            if (slug) {
              navigate(`/${slug}/edit`);
            } else {
              navigate('/local-profile');
            }
          } catch {
            navigate('/local-profile');
          }
        } else {
          throw new Error('No session found');
        }
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Failed to sign in",
          variant: "destructive",
        });
        navigate('/login');
      }
    };

    handleAuthCallback();
  }, [navigate, toast]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <MatrixBackground {...MATRIX_BG_CONFIG} />
      {/* <div className="text-center relative z-10">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
        <p className="text-white">Signing you in...</p>
      </div> */}
    </div>
  );
}
