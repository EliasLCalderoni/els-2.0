import React, { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Loader2 } from "lucide-react";
import { getTheme } from "@/components/utils/theme";

export default function Home() {
  const navigate = useNavigate();
  
  const { data: user, isLoading, error } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
    retry: false,
    staleTime: 0,
  });

  useEffect(() => {
    if (!isLoading && user) {
      // Check if already seen welcome this session
      const hasSeenWelcome = sessionStorage.getItem('hasSeenWelcome');
      if (hasSeenWelcome) {
        // Skip to dashboard
        const roleType = user.role_type || 'student';
        if (roleType === 'owner') {
          navigate(createPageUrl('OwnerDashboard'), { replace: true });
        } else if (roleType === 'principal') {
          navigate(createPageUrl('PrincipalManagement'), { replace: true });
        } else if (roleType === 'teacher') {
          navigate(createPageUrl('TeacherDashboard'), { replace: true });
        } else {
          navigate(createPageUrl('Dashboard'), { replace: true });
        }
      } else {
        // Show welcome first
        navigate(createPageUrl('Welcome'), { replace: true });
      }
    }
  }, [user, isLoading, navigate]);

  const theme = user?.theme || 'dark';
  const themeTokens = getTheme(theme);
  const style = {
    bg: themeTokens.bgPrimary,
    text: themeTokens.textPrimary,
  };
  const accent = user?.accent_color || '#ef4444';

  // Show loading state while resolving user role
  return (
    <div 
      className="min-h-screen flex items-center justify-center" 
      style={{ backgroundColor: style.bg, maxWidth: '100vw', overflow: 'hidden' }}
    >
      <div className="text-center">
        <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4" style={{ color: accent }} />
        <p style={{ color: style.text }}>Loading...</p>
      </div>
    </div>
  );
}