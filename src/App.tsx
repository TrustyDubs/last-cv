import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import ProfilePage from "./pages/ProfilePage";
import PublicProfilePage from "./pages/PublicProfilePage";
import ProfileEditPage from "./pages/ProfileEditPage";
import LoginPage from "./pages/LoginPage";
import AuthCallbackPage from "./pages/AuthCallbackPage";
import NotFound from "./pages/NotFound";
import { CVProvider } from "./context/CVContext";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./components/ThemeProvider";
import { ProtectedRoute } from "./components/ProtectedRoute";
import ExportPreviewPage from "./pages/ExportPreviewPage";
import ResumeReviewPage from "./pages/ResumeReviewPage";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        <CVProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/auth/callback" element={<AuthCallbackPage />} />
                
                {/* Demo mode - local storage profile */}
                <Route path="/local-profile" element={<ProfilePage />} />
                
                <Route path="/resume-review" element={<ResumeReviewPage />} />
                <Route path="/profile/export-preview" element={
                  <ProtectedRoute>
                    <ExportPreviewPage />
                  </ProtectedRoute>
                } />
                <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                
                {/* Slug-based profile routes - must be last to avoid conflicts */}
                <Route path="/:slug/edit" element={<ProfileEditPage />} />
                <Route path="/:slug" element={<PublicProfilePage />} />
                
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </CVProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
