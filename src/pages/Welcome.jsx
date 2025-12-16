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
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [cursorTrail, setCursorTrail] = useState([]);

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

  useEffect(() => {
    // Check if user has already seen welcome
    const hasSeenWelcome = sessionStorage.getItem('hasSeenWelcome');
    if (hasSeenWelcome && user) {
      // Skip welcome and go directly to dashboard
      navigateToDashboard();
    }
  }, [user]);

  // Track mouse movement for interactive elements
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
      
      // Add to trail
      setCursorTrail((prev) => {
        const newTrail = [...prev, { x: e.clientX, y: e.clientY, id: Date.now() }];
        return newTrail.slice(-15); // Keep last 15 positions
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Clean up old trail items
  useEffect(() => {
    const interval = setInterval(() => {
      setCursorTrail((prev) => prev.filter((_, idx) => idx > prev.length - 10));
    }, 50);
    return () => clearInterval(interval);
  }, []);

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
      {/* Animated Background decoration with smooth gradients */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div 
          className="absolute w-[600px] h-[600px] rounded-full blur-[120px]"
          style={{ 
            background: `radial-gradient(circle, ${accent}40 0%, ${accent}10 50%, transparent 100%)`,
            left: '10%',
            top: '10%'
          }}
          animate={{ 
            scale: [1, 1.15, 1],
            x: [0, 30, 0],
            y: [0, -20, 0],
            opacity: [0.3, 0.4, 0.3]
          }}
          transition={{ 
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div 
          className="absolute w-[700px] h-[700px] rounded-full blur-[120px]"
          style={{ 
            background: `radial-gradient(circle, ${accent}40 0%, ${accent}10 50%, transparent 100%)`,
            right: '10%',
            bottom: '10%'
          }}
          animate={{ 
            scale: [1, 1.2, 1],
            x: [0, -30, 0],
            y: [0, 30, 0],
            opacity: [0.3, 0.5, 0.3]
          }}
          transition={{ 
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div 
          className="absolute w-[500px] h-[500px] rounded-full blur-[100px]"
          style={{ 
            background: `radial-gradient(circle, ${accent}30 0%, ${accent}08 50%, transparent 100%)`,
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)'
          }}
          animate={{ 
            scale: [1, 1.3, 1],
            rotate: [0, 180, 360],
            opacity: [0.2, 0.35, 0.2]
          }}
          transition={{ 
            duration: 15,
            repeat: Infinity,
            ease: "linear"
          }}
        />

        {/* Interactive cursor orb that follows mouse */}
        <motion.div
          className="absolute w-32 h-32 rounded-full blur-2xl pointer-events-none"
          style={{
            background: `radial-gradient(circle, ${accent}60 0%, transparent 70%)`,
            left: mousePosition.x - 64,
            top: mousePosition.y - 64,
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.4 }}
          transition={{ type: "spring", damping: 30, stiffness: 200 }}
        />

        {/* Cursor trail effect */}
        {cursorTrail.map((pos, idx) => (
          <motion.div
            key={pos.id}
            className="absolute w-2 h-2 rounded-full pointer-events-none"
            style={{
              background: accent,
              left: pos.x,
              top: pos.y,
              opacity: (idx + 1) / cursorTrail.length * 0.5
            }}
            initial={{ scale: 1, opacity: 0.5 }}
            animate={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.6 }}
          />
        ))}
      </div>

      {/* Grid pattern overlay */}
      <div 
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `linear-gradient(${style.text} 1px, transparent 1px), linear-gradient(90deg, ${style.text} 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }}
      />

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

        {/* Continue Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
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