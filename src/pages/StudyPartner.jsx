import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, BookMarked, Brain, Calendar, Sparkles } from "lucide-react";
import VocabularyMemorizer from "../components/study/VocabularyMemorizer";
import PopQuizzes from "../components/study/PopQuizzes";
import SmartStudyPlan from "../components/study/SmartStudyPlan";
import { getTheme } from "@/components/utils/theme";

export default function StudyPartner() {
  const [activeFeature, setActiveFeature] = useState(null);

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
    retry: false,
    staleTime: 0,
  });

  const theme = user?.theme || 'dark';
  const backgroundImage = user?.background_image || '';
  const blurBackground = user?.blur_background || false;

  const themeTokens = getTheme(theme);
  const style = {
    bg: themeTokens.bgPrimary,
    card: themeTokens.bgCard,
    border: themeTokens.borderPrimary,
    text: themeTokens.textPrimary,
    textSecondary: themeTokens.textSecondary,
  };
  const accent = user?.accent_color || '#ef4444';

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

  const features = [
    {
      id: 'vocabulary',
      title: 'Memorize Vocabulary',
      description: 'Upload notes or homework to create flashcards and practice vocabulary',
      icon: BookMarked,
      color: '#8b5cf6'
    },
    {
      id: 'quizzes',
      title: 'Pop Quizzes',
      description: 'Generate practice quizzes from your homework to test your knowledge',
      icon: Brain,
      color: '#3b82f6'
    },
    {
      id: 'studyplan',
      title: 'Smart Study Plan',
      description: 'Get AI-suggested study schedules based on your homework and deadlines',
      icon: Calendar,
      color: '#f59e0b'
    }
  ];

  return (
    <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 relative overflow-hidden" style={{ backgroundColor: style.bg, maxWidth: '100vw' }}>
      {backgroundImage && (
        <>
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ 
              backgroundImage: `url(${backgroundImage})`,
              filter: blurBackground ? 'blur(8px)' : 'none',
              transform: blurBackground ? 'scale(1.1)' : 'none'
            }}
          />
          <div className="absolute inset-0 bg-black/60" />
        </>
      )}

      <div className="max-w-7xl mx-auto space-y-6 relative z-10 w-full">
        <div className="flex items-center gap-3 mb-8">
          <div 
            className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg"
            style={{ backgroundColor: accent }}
          >
            <Sparkles className="w-6 h-6" style={{ color: getContrastColor(accent) }} />
          </div>
          <div>
            <h1 className="text-3xl font-bold" style={{ color: style.text }}>
              Study Partner
            </h1>
            <p style={{ color: style.textSecondary }}>
              AI-powered tools to help you learn and prepare
            </p>
          </div>
        </div>

        {activeFeature === null ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card 
                  key={feature.id}
                  className="border shadow-xl hover:shadow-2xl transition-all cursor-pointer group"
                  style={{ backgroundColor: style.card, borderColor: style.border }}
                  onClick={() => setActiveFeature(feature.id)}
                >
                  <CardContent className="p-6">
                    <div 
                      className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"
                      style={{ backgroundColor: `${feature.color}20` }}
                    >
                      <Icon className="w-7 h-7" style={{ color: feature.color }} />
                    </div>
                    <h3 className="text-xl font-bold mb-2" style={{ color: style.text }}>
                      {feature.title}
                    </h3>
                    <p className="text-sm" style={{ color: style.textSecondary }}>
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <>
            {activeFeature === 'vocabulary' && (
              <VocabularyMemorizer user={user} theme={theme} onBack={() => setActiveFeature(null)} />
            )}
            {activeFeature === 'quizzes' && (
              <PopQuizzes user={user} theme={theme} onBack={() => setActiveFeature(null)} />
            )}
            {activeFeature === 'studyplan' && (
              <SmartStudyPlan user={user} theme={theme} onBack={() => setActiveFeature(null)} />
            )}
          </>
        )}
      </div>
    </div>
  );
}