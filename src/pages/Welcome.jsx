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
     {/* Heart + fountain background */}
<div className="absolute inset-0 overflow-hidden pointer-events-none">
  {/* Soft vignette to keep text readable */}
  <div
    className="absolute inset-0"
    style={{
      background:
        "radial-gradient(circle at 50% 40%, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.55) 70%, rgba(0,0,0,0.75) 100%)",
    }}
  />

  {/* 3D-ish beating heart (blurred a bit, centered) */}
  <div className="absolute inset-0 flex items-center justify-center">
    {/* shadow depth */}
    <motion.div
      className="absolute"
      style={{
        width: 520,
        height: 520,
        background: accent,
        clipPath:
          "path('M12 21s-7.3-4.6-10-9.2C-0.2 8.3 1.1 4.9 4.2 3.5 6.2 2.6 8.5 3 10 4.6c1.5-1.6 3.8-2 5.8-1.1 3.1 1.4 4.4 4.8 2.2 8.3C19.3 16.4 12 21 12 21z')",
        filter: "blur(48px)",
        opacity: 0.18,
        transform: "translateY(22px)",
      }}
      animate={{ scale: [1, 1.05, 1, 1.02, 1] }} // “lub-dub”
      transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
    />

    {/* main heart */}
    <motion.svg
      viewBox="0 0 24 24"
      width={440}
      height={440}
      style={{
        color: accent,
        filter: "drop-shadow(0 30px 80px rgba(0,0,0,0.35)) blur(8px)",
        transformStyle: "preserve-3d",
      }}
      animate={{
        scale: [1, 1.06, 1, 1.035, 1], // “lub-dub”
        rotateX: [0, 4, 0],
      }}
      transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
    >
      <defs>
        <radialGradient id="heartLight" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="60%" stopColor="currentColor" stopOpacity="1" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.25" />
        </radialGradient>
      </defs>

      <path
        fill="url(#heartLight)"
        d="M12 21s-7.3-4.6-10-9.2C-0.2 8.3 1.1 4.9 4.2 3.5 6.2 2.6 8.5 3 10 4.6c1.5-1.6 3.8-2 5.8-1.1 3.1 1.4 4.4 4.8 2.2 8.3C19.3 16.4 12 21 12 21z"
      />
    </motion.svg>

    {/* specular highlight */}
    <motion.div
      className="absolute rounded-full"
      style={{
        width: 180,
        height: 180,
        background:
          "radial-gradient(circle, rgba(255,255,255,0.45), transparent 70%)",
        top: "38%",
        left: "48%",
        filter: "blur(18px)",
        opacity: 0.22,
      }}
      animate={{ opacity: [0.14, 0.28, 0.16, 0.24, 0.14] }}
      transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
    />
  </div>

  {/* Fountain of school “ideas” streaming upward */}
  {Array.from({ length: 18 }).map((_, i) => {
    const icons = [BookOpen, GraduationCap, Sparkles];
    const Icon = icons[i % icons.length];

    // deterministic variation (no Math.random)
    const x = ((i % 6) - 2.5) * 60;          // spread left/right
    const drift = (i % 2 === 0 ? 1 : -1) * (30 + i * 2);
    const size = 18 + (i % 4) * 6;
    const delay = i * 0.12;
    const duration = 2.2 + (i % 5) * 0.25;
    const startY = 80; // start just above heart center
    const endY = -520; // float up off screen

    return (
      <motion.div
        key={i}
        className="absolute left-1/2 top-1/2"
        style={{
          transform: `translate(-50%, -50%) translateX(${x}px) translateY(${startY}px)`,
          opacity: 0,
        }}
        animate={{
          opacity: [0, 0.75, 0.75, 0],
          x: [0, drift, drift * 1.15],
          y: [0, endY],
          rotate: [0, (i % 2 === 0 ? 18 : -18), (i % 2 === 0 ? 30 : -30)],
          scale: [0.9, 1.05, 1],
        }}
        transition={{
          delay,
          duration,
          repeat: Infinity,
          ease: "easeOut",
        }}
      >
        <Icon
          style={{
            width: size,
            height: size,
            color: accent,
            filter: "blur(0.3px) drop-shadow(0 10px 24px rgba(0,0,0,0.35))",
            opacity: 0.85,
          }}
        />
      </motion.div>
    );
  })}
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
          Dream big Work hard
        </motion.p>
      </div>
    </motion.div>
  );
}