import React from "react";
import { Button } from "@/components/ui/button";
import { GraduationCap, ArrowRight, Sparkles } from "lucide-react";
import { getTheme } from "@/components/utils/theme";
import { getTranslation } from "@/components/utils/translations";

export default function WelcomeScreen({ user, onContinue }) {
  const theme = user?.theme || 'dark';
  const accent = user?.accent_color || '#ef4444';
  const lang = user?.language || 'en';
  const t = (key) => getTranslation(lang, key);
  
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

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('goodMorning');
    if (hour < 18) return t('goodAfternoon');
    return t('goodEvening');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden" style={{ backgroundColor: style.bg }}>
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div 
          className="absolute top-20 left-20 w-96 h-96 rounded-full blur-3xl animate-pulse"
          style={{ backgroundColor: accent, opacity: 0.2 }}
        />
        <div 
          className="absolute bottom-20 right-20 w-96 h-96 rounded-full blur-3xl animate-pulse"
          style={{ backgroundColor: accent, opacity: 0.15, animationDelay: '1s' }}
        />
        <div 
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full blur-3xl animate-pulse"
          style={{ backgroundColor: accent, opacity: 0.1, animationDelay: '2s' }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center max-w-2xl w-full space-y-8">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <div 
            className="w-32 h-32 rounded-3xl flex items-center justify-center shadow-2xl transform hover:scale-105 transition-transform duration-300 animate-float"
            style={{ 
              backgroundColor: accent,
              boxShadow: `0 20px 60px -10px ${accent}60`,
              animation: 'float 3s ease-in-out infinite'
            }}
          >
            <div className="relative">
              <GraduationCap className="w-20 h-20" style={{ color: getContrastColor(accent) }} />
              <Sparkles 
                className="w-6 h-6 absolute -top-2 -right-2 animate-spin-slow" 
                style={{ color: getContrastColor(accent), animationDuration: '3s' }} 
              />
            </div>
          </div>
        </div>

        {/* Greeting */}
        <div className="space-y-4">
          <h1 className="text-6xl font-bold tracking-tight" style={{ color: style.text }}>
            {getGreeting()}
          </h1>
          {user?.full_name && (
            <p className="text-3xl font-light" style={{ color: style.textSecondary }}>
              {user.full_name}
            </p>
          )}
        </div>

        {/* Welcome Message */}
        <div className="py-6">
          <p className="text-xl leading-relaxed" style={{ color: style.textSecondary }}>
            {t('welcome')} to your Educational Learning System
          </p>
          {user?.school_name && (
            <p className="text-lg mt-3" style={{ color: style.textSecondary, opacity: 0.8 }}>
              {user.school_name}
            </p>
          )}
        </div>

        {/* Continue Button */}
        <Button
          onClick={onContinue}
          size="lg"
          className="text-xl py-8 px-12 rounded-2xl shadow-2xl transform hover:scale-105 transition-all duration-300 group"
          style={{ 
            backgroundColor: accent, 
            color: getContrastColor(accent),
            boxShadow: `0 20px 40px -10px ${accent}80`
          }}
        >
          {t('continue')}
          <ArrowRight className="w-6 h-6 ml-3 group-hover:translate-x-2 transition-transform duration-300" />
        </Button>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        .animate-spin-slow {
          animation: spin 3s linear infinite;
        }
      `}</style>
    </div>
  );
}