import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { GraduationCap, BookOpen, Sparkles, Loader2, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { getTheme } from "@/components/utils/theme";

export default function Welcome() {
  const navigate = useNavigate();
  const [logoStyle, setLogoStyle] = useState(1); // Can cycle through different logo styles

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
    retry: false,
    staleTime: 0,
  });

  const theme = user?.theme || 'dark';
  const accent = user?.accent_color || '#ef4444';
  const themeTokens = getTheme(theme);
  
  const style = {
    bg: themeTokens.bgPrimary,
    text: themeTokens.textPrimary,
    textSecondary: themeTokens.textSecondary,
  };

  const getContrastColor = (hexColor) => {
    if (!hexColor) return '#ffffff';
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '#000000' : '#ffffff';
  };

  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: style.bg }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: accent }} />
      </div>
    );
  }

  const handleContinue = () => {
    // Check if user needs onboarding
    const needsOnboarding = (user?.role_type === 'student' || user?.role_type === 'teacher') && 
      (!user?.school_id || !user?.grade_id || !user?.class_id);
    
    if (needsOnboarding) {
      // Will be caught by Layout's onboarding gate
      navigate(createPageUrl("Dashboard"));
    } else {
      // Navigate to appropriate dashboard based on role
      const rolePages = {
        owner: "OwnerDashboard",
        principal: "PrincipalManagement",
        teacher: "TeacherDashboard",
        student: "Dashboard"
      };
      navigate(createPageUrl(rolePages[user?.role_type] || "Dashboard"));
    }
  };

  // Logo Style 1: Geometric Book + Graduation Cap
  const Logo1 = () => (
    <div className="relative">
      <div 
        className="w-32 h-32 rounded-3xl flex items-center justify-center shadow-2xl transform hover:scale-105 transition-transform duration-300"
        style={{ 
          backgroundColor: accent,
          boxShadow: `0 20px 60px -10px ${accent}60`
        }}
      >
        <div className="relative">
          <BookOpen className="w-16 h-16" style={{ color: getContrastColor(accent) }} />
          <GraduationCap 
            className="w-10 h-10 absolute -top-2 -right-2" 
            style={{ color: getContrastColor(accent) }} 
          />
        </div>
      </div>
    </div>
  );

  // Logo Style 2: Minimalist Typography
  const Logo2 = () => (
    <div className="relative">
      <div 
        className="w-32 h-32 rounded-3xl flex items-center justify-center shadow-2xl transform hover:scale-105 transition-transform duration-300"
        style={{ 
          backgroundColor: accent,
          boxShadow: `0 20px 60px -10px ${accent}60`
        }}
      >
        <div className="text-center">
          <div 
            className="text-5xl font-bold tracking-tighter"
            style={{ color: getContrastColor(accent) }}
          >
            ELS
          </div>
          <Sparkles 
            className="w-5 h-5 mx-auto mt-1" 
            style={{ color: getContrastColor(accent) }} 
          />
        </div>
      </div>
    </div>
  );

  // Logo Style 3: Layered Gradient
  const Logo3 = () => (
    <div className="relative">
      <div 
        className="w-32 h-32 rounded-3xl flex items-center justify-center shadow-2xl transform hover:scale-105 transition-transform duration-300 overflow-hidden"
        style={{ 
          background: `linear-gradient(135deg, ${accent} 0%, ${accent}dd 100%)`,
          boxShadow: `0 20px 60px -10px ${accent}60`
        }}
      >
        <div className="relative">
          <div className="absolute inset-0 bg-white/10 rounded-full blur-2xl"></div>
          <GraduationCap className="w-20 h-20 relative z-10" style={{ color: getContrastColor(accent) }} />
        </div>
      </div>
    </div>
  );

  // Render current logo style
  const renderLogo = () => {
    switch(logoStyle) {
      case 1: return <Logo1 />;
      case 2: return <Logo2 />;
      case 3: return <Logo3 />;
      default: return <Logo1 />;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: style.bg }}>
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden opacity-20">
        <div 
          className="absolute top-20 left-20 w-96 h-96 rounded-full blur-3xl"
          style={{ backgroundColor: accent }}
        />
        <div 
          className="absolute bottom-20 right-20 w-96 h-96 rounded-full blur-3xl"
          style={{ backgroundColor: accent }}
        />
      </div>

      <div className="relative z-10 text-center max-w-md w-full space-y-8">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <button 
            onClick={() => setLogoStyle((prev) => (prev % 3) + 1)}
            className="focus:outline-none"
            title="Click to cycle logo styles"
          >
            {renderLogo()}
          </button>
        </div>

        {/* Welcome Text */}
        <div className="space-y-3">
          <h1 className="text-5xl font-bold tracking-tight" style={{ color: style.text }}>
            Welcome to ELS
          </h1>
          <p className="text-xl" style={{ color: style.textSecondary }}>
            Your Educational Learning System
          </p>
        </div>

        {/* User Info */}
        {user?.full_name && (
          <div className="py-4">
            <p className="text-lg" style={{ color: style.text }}>
              Hello, <span className="font-semibold">{user.full_name}</span>
            </p>
            {user?.school_name && (
              <p className="text-sm mt-1" style={{ color: style.textSecondary }}>
                {user.school_name}
              </p>
            )}
          </div>
        )}

        {/* Continue Button */}
        <Button
          onClick={handleContinue}
          size="lg"
          className="w-full text-lg py-6 rounded-2xl shadow-xl transform hover:scale-105 transition-all duration-300"
          style={{ 
            backgroundColor: accent, 
            color: getContrastColor(accent),
            boxShadow: `0 10px 30px -5px ${accent}60`
          }}
        >
          Continue
          <ArrowRight className="w-5 h-5 ml-2" />
        </Button>

        {/* Small hint for logo cycling */}
        <p className="text-xs mt-4" style={{ color: style.textSecondary, opacity: 0.5 }}>
          Click the logo to see different styles
        </p>
      </div>
    </div>
  );
}