import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { GraduationCap, BookOpen, Sparkles, Loader2, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { getTheme } from "@/components/utils/theme";
import { motion } from "framer-motion";

export default function Welcome() {
  const navigate = useNavigate();
  const [logoStyle, setLogoStyle] = useState(1);
  const [fadeOut, setFadeOut] = useState(false);

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
    retry: false,
    staleTime: 0,
  });

  const { data: appSettings } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => {
      const list = await base44.entities.AppSettings.list();
      return list[0] || null;
    },
    staleTime: 60000,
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

  // Don't auto-skip - always show welcome on first load
  useEffect(() => {
    const hasSeenWelcome = sessionStorage.getItem('hasSeenWelcome');
    // Only skip if seen in this session AND not first page load
    if (hasSeenWelcome && user && window.location.pathname !== createPageUrl("Welcome")) {
      navigateToDashboard();
    }
  }, [user]);

  const navigateToDashboard = () => {
    const needsOnboarding = (user?.role_type === 'student' || user?.role_type === 'teacher') && 
      (!user?.school_id || !user?.grade_id || !user?.class_id);
    
    if (needsOnboarding) {
      navigate(createPageUrl("Dashboard"));
    } else {
      const rolePages = {
        owner: "OwnerDashboard",
        principal: "PrincipalManagement",
        teacher: "TeacherDashboard",
        student: "Dashboard"
      };
      navigate(createPageUrl(rolePages[user?.role_type] || "Dashboard"));
    }
  };

  const handleContinue = () => {
    // Mark as seen
    sessionStorage.setItem('hasSeenWelcome', 'true');
    
    // Trigger fade out animation
    setFadeOut(true);
    
    // Navigate after animation
    setTimeout(() => {
      navigateToDashboard();
    }, 500);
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

  // Determine which background to use based on screen size
  const [isMobile, setIsMobile] = React.useState(window.innerWidth < 768);

  React.useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const backgroundUrl = isMobile ? appSettings?.welcome_bg_mobile_url : appSettings?.welcome_bg_desktop_url;
  const blurEnabled = isMobile ? appSettings?.welcome_bg_mobile_blur_enabled : appSettings?.welcome_bg_desktop_blur_enabled;
  const blurPx = isMobile ? appSettings?.welcome_bg_mobile_blur_px : appSettings?.welcome_bg_desktop_blur_px;

  return (
    <motion.div 
      className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden"
      style={{ backgroundColor: style.bg }}
      initial={{ opacity: 0 }}
      animate={{ opacity: fadeOut ? 0 : 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Custom uploaded background if available */}
      {backgroundUrl && (
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url(${backgroundUrl})`,
            filter: blurEnabled ? `blur(${blurPx || 0}px)` : 'none'
          }}
        />
      )}

      {/* Heart background (SVG) - only show if no custom background */}
      {!backgroundUrl && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
  {/* soft vignette so text stays readable */}
  <div
    className="absolute inset-0"
    style={{
      background:
        "radial-gradient(circle at 50% 40%, rgba(0,0,0,0.15), rgba(0,0,0,0.55) 70%, rgba(0,0,0,0.75) 100%)",
    }}
  />

  {/* blurred glow behind the heart */}
  <motion.div
    className="absolute"
    style={{
      width: "min(640px, 92vw)",
      height: "min(640px, 92vw)",
      background: accent,
      filter: "blur(80px)",
      opacity: 0.22,
      transform: "translateY(28px)",
      clipPath:
        "path('M 256 472 C 140 392 60 316 60 214 C 60 142 112 92 176 92 C 214 92 246 112 256 132 C 266 112 298 92 336 92 C 400 92 452 142 452 214 C 452 316 372 392 256 472 Z')",
    }}
    animate={{
      scale: [1, 1.04, 1, 1.055, 1], // "lub-dub" feel
    }}
    transition={{
      duration: 1.15,
      repeat: Infinity,
      ease: "easeInOut",
      times: [0, 0.18, 0.36, 0.58, 1],
    }}
  />

  {/* main heart */}
  <motion.svg
    viewBox="0 0 512 512"
    width="min(520px, 86vw)"
    height="min(520px, 86vw)"
    style={{
      filter:
        "blur(6px) drop-shadow(0 45px 110px rgba(0,0,0,0.45))",
      opacity: 0.60,
      transformStyle: "preserve-3d",
    }}
    animate={{
      scale: [1, 1.04, 1, 1.06, 1], // lub-dub
      rotateX: [0, 6, 0],
      rotateY: [0, -5, 0],
    }}
    transition={{
      duration: 1.15,
      repeat: Infinity,
      ease: "easeInOut",
      times: [0, 0.18, 0.36, 0.58, 1],
    }}
  >
    <defs>
      {/* deeper red base */}
      <linearGradient id="heartBase" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#ff3b3b" />
        <stop offset="45%" stopColor="#d80f1a" />
        <stop offset="100%" stopColor="#7a050b" />
      </linearGradient>

      {/* soft highlight like your photo */}
      <radialGradient id="heartHighlight" cx="35%" cy="25%" r="60%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
        <stop offset="35%" stopColor="#ffffff" stopOpacity="0.10" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>

      {/* subtle rim shading */}
      <radialGradient id="heartShade" cx="70%" cy="75%" r="70%">
        <stop offset="0%" stopColor="#000000" stopOpacity="0" />
        <stop offset="70%" stopColor="#000000" stopOpacity="0.15" />
        <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
      </radialGradient>
    </defs>

    {/* HEART SHAPE (same silhouette style as your screenshot) */}
    <path
      d="M 256 472
         C 140 392 60 316 60 214
         C 60 142 112 92 176 92
         C 214 92 246 112 256 132
         C 266 112 298 92 336 92
         C 400 92 452 142 452 214
         C 452 316 372 392 256 472 Z"
      fill="url(#heartBase)"
    />

    {/* highlight blob */}
    <path
      d="M 170 165
         C 165 120 215 98 250 125
         C 215 135 205 165 214 192
         C 198 190 182 182 170 165 Z"
      fill="url(#heartHighlight)"
    />

    {/* shading overlay */}
    <path
      d="M 256 472
         C 140 392 60 316 60 214
         C 60 142 112 92 176 92
         C 214 92 246 112 256 132
         C 266 112 298 92 336 92
         C 400 92 452 142 452 214
         C 452 316 372 392 256 472 Z"
      fill="url(#heartShade)"
    />
  </motion.svg>

  {/* extra specular sweep */}
  <motion.div
    className="absolute"
    style={{
      width: "min(240px, 40vw)",
      height: "min(240px, 40vw)",
      borderRadius: 9999,
      background:
        "radial-gradient(circle, rgba(255,255,255,0.35), transparent 70%)",
      filter: "blur(18px)",
      opacity: 0.18,
      transform: "translate(-40px, -55px)",
    }}
    animate={{
      opacity: [0.10, 0.22, 0.10, 0.26, 0.10],
      x: [-30, -20, -30, -10, -30],
      y: [-55, -60, -55, -65, -55],
    }}
    transition={{
      duration: 1.15,
      repeat: Infinity,
      ease: "easeInOut",
      times: [0, 0.18, 0.36, 0.58, 1],
    }}
  />
        </div>
      )}

      <div className="relative z-10 text-center max-w-md w-full space-y-8">
        {/* Logo */}
        <motion.div 
          className="flex justify-center mb-8"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ 
            type: "spring",
            stiffness: 260,
            damping: 20,
            delay: 0.1
          }}
        >
          <button 
            onClick={() => setLogoStyle((prev) => (prev % 3) + 1)}
            className="focus:outline-none"
            title="Click to cycle logo styles"
          >
            {renderLogo()}
          </button>
        </motion.div>

        {/* Welcome Text */}
        <motion.div 
          className="space-y-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h1 className="text-5xl font-bold tracking-tight" style={{ color: style.text }}>
            Welcome to ELS
          </h1>
          <p className="text-xl" style={{ color: style.textSecondary }}>
            Your Educational Learning System
          </p>
        </motion.div>

        {/* User Info */}
        {user?.full_name && (
          <motion.div 
            className="py-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <p className="text-lg" style={{ color: style.text }}>
              Hello, <span className="font-semibold">{user.full_name}</span>
            </p>
            {user?.school_name && (
              <p className="text-sm mt-1" style={{ color: style.textSecondary }}>
                {user.school_name}
              </p>
            )}
          </motion.div>
        )}

        {/* Continue Button with pulsing effect */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="relative"
        >
          {/* Pulsing background glow */}
          <motion.div
            className="absolute inset-0 rounded-2xl"
            style={{ 
              backgroundColor: accent,
              filter: 'blur(20px)'
            }}
            animate={{ 
              scale: [1, 1.15, 1],
              opacity: [0.4, 0.7, 0.4]
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          <Button
            onClick={handleContinue}
            size="lg"
            className="w-full text-lg py-6 rounded-2xl shadow-xl transform hover:scale-105 transition-all duration-300 relative z-10"
            style={{ 
              backgroundColor: accent, 
              color: getContrastColor(accent),
              boxShadow: `0 10px 30px -5px ${accent}80`
            }}
          >
            Continue
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </motion.div>

        {/* Small hint for logo cycling */}
        <motion.p 
          className="text-xs mt-4" 
          style={{ color: style.textSecondary, opacity: 0.5 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          transition={{ delay: 1 }}
        >
          Click the logo to see different styles
        </motion.p>
      </div>
    </motion.div>
  );
}