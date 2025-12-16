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

  return (
    <motion.div 
      className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden"
      style={{ backgroundColor: style.bg }}
      initial={{ opacity: 0 }}
      animate={{ opacity: fadeOut ? 0 : 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Smooth animated background with accent color gradients */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div 
          className="absolute w-[600px] h-[600px] rounded-full"
          style={{ 
            background: `radial-gradient(circle, ${accent}50 0%, ${accent}20 40%, transparent 70%)`,
            filter: 'blur(120px)',
            left: '10%',
            top: '10%'
          }}
          animate={{ 
            scale: [1, 1.2, 1],
            x: [0, 40, 0],
            y: [0, -25, 0],
            opacity: [0.4, 0.6, 0.4]
          }}
          transition={{ 
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div 
          className="absolute w-[700px] h-[700px] rounded-full"
          style={{ 
            background: `radial-gradient(circle, ${accent}50 0%, ${accent}20 40%, transparent 70%)`,
            filter: 'blur(120px)',
            right: '10%',
            bottom: '10%'
          }}
          animate={{ 
            scale: [1, 1.25, 1],
            x: [0, -35, 0],
            y: [0, 35, 0],
            opacity: [0.4, 0.7, 0.4]
          }}
          transition={{ 
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div 
          className="absolute w-[500px] h-[500px] rounded-full"
          style={{ 
            background: `radial-gradient(circle, ${accent}40 0%, ${accent}15 50%, transparent 70%)`,
            filter: 'blur(100px)',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)'
          }}
          animate={{ 
            scale: [1, 1.35, 1],
            opacity: [0.3, 0.5, 0.3]
          }}
          transition={{ 
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </div>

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