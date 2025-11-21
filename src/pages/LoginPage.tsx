// Dedicated login page with:
// OTP code (6-digit) sent via email as default
// Magic link included in same email as alternative
// Password authentication with signup capability
// "Check your email" confirmation screen
// Clean UI matching your brand

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Mail, Lock, ArrowLeft } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { getUserSlug } from '@/services/profileService';
import { MatrixBackground } from '@/components/ui/matricks-background';

// Static config to prevent re-creating objects on every render
const MATRIX_BG_CONFIG = {
  emphasizedText: "",
  typingSpeed: 10,
  messageDuration: 3000,
  fadeOutDuration: 1000,
  emphasizedPosition: { x: 50, y: 20 },
  textAlignment: "center" as const,
  lineHeight: 1.5,
  primaryColor: "40, 40, 40",
  fontSize: 18,
  animationSpeed: 0.05,
  animationPattern: "ripple" as const,
  patternSpeed: 1.75,
  characterSpacing: 1.5,
  emphasizedColor: "255, 255, 255",
  emphasizedGlow: true,
  emphasizedPulse: true,
  emphasizedSize: 18,
  customFont: "JojuOne",
  // Ripple effect colors
  rippleLowColor: "10, 10, 10",
  rippleHighColor: "40, 40, 40",
  rippleIntensity: 2,
  rippleDensity: 0.25,
  // Flash effect
  maxFlashIntensity: 0.4,
  flashFrequency: 0.001,
  // Vignette effect
  vignetteEnabled: true,
  vignetteIntensity: 0.99,
  vignetteSpread: 0.2,
  vignetteColor: "0, 0, 0"
};

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [usePassword, setUsePassword] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const { signInWithPassword, signUpWithPassword, signInWithMagicLink, verifyOtp } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleOtpRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await signInWithMagicLink(email);
      setOtpSent(true);
      toast({
        title: "Check your email",
        description: "We've sent you a 6-digit code and a magic link.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to send login email",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await verifyOtp(email, otpCode);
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
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Invalid code. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isSignup) {
        await signUpWithPassword(email, password);
        toast({
          title: "Success",
          description: "Account created! Check your email to confirm.",
        });
      } else {
        await signInWithPassword(email, password);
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
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || `Failed to ${isSignup ? 'sign up' : 'sign in'}`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (otpSent) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 relative">
      <MatrixBackground {...MATRIX_BG_CONFIG} />
        <Card className="w-full max-w-md relative z-10">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <Mail className="h-12 w-12 text-primary" />
            </div>
            <CardTitle>Check your email</CardTitle>
            <CardDescription>
              We've sent a 6-digit code to <strong>{email}</strong>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleOtpVerify} className="space-y-4 py-8">
              <div className="space-y-2">
                <Label htmlFor="otp">Enter 6-digit code</Label>
                <Input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  className="text-center text-2xl tracking-widest"
                  autoFocus
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading || otpCode.length !== 6}>
                {loading ? 'Verifying...' : 'Verify code'}
              </Button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">Or click the link in your email</span>
              </div>
            </div>

            <Button
              variant="ghost"
              className="w-full"
              onClick={() => {
                setOtpSent(false);
                setEmail('');
                setOtpCode('');
              }}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <MatrixBackground {...MATRIX_BG_CONFIG} />
      <Card className="w-full max-w-md relative z-10">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <img 
              src="/Joju_Logo_Neon_Overlapped_White.png"
              alt="Joju Logo" 
              className="h-16 w-auto" 
            />
          </div>
          <CardTitle>Welcome</CardTitle>
          <CardDescription>
            {usePassword 
              ? (isSignup ? 'Create your account' : 'Sign in with your password')
              : 'Sign in with a one-time code'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!usePassword ? (
            <form onSubmit={handleOtpRequest} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Sending...' : 'Send code'}
              </Button>
            </form>
          ) : (
            <form onSubmit={handlePasswordAuth} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email-pw">Email</Label>
                <Input
                  id="email-pw"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (isSignup ? 'Creating account...' : 'Signing in...') : (isSignup ? 'Create account' : 'Sign in')}
              </Button>
              {usePassword && (
                <Button
                  type="button"
                  variant="link"
                  className="w-full text-sm"
                  onClick={() => setIsSignup(!isSignup)}
                >
                  {isSignup ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
                </Button>
              )}
            </form>
          )}

          <div className="mt-6">
            <Button
              variant="ghost"
              className="w-full my-4"
              onClick={() => {
                setUsePassword(!usePassword);
                setIsSignup(false);
              }}
            >
              {usePassword ? (
                <>
                  <Mail className="mr-2 h-4 w-4" />
                  Use one-time code instead
                </>
              ) : (
                <>
                  <Lock className="mr-2 h-4 w-4" />
                  Use password instead
                </>
              )}
            </Button>
          </div>

          <Separator />

          <div className="mt-4 text-center">
            <Button
              variant="link"
              onClick={() => navigate('/')}
              className="text-sm"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to home
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
