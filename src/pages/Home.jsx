import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GraduationCap, User, Shield, Crown, BookOpen, Calendar, Brain, MessageSquare, Loader2, ArrowRight } from "lucide-react";
import { getTheme } from "@/components/utils/theme";

export default function Home() {
  const navigate = useNavigate();
  
  const { data: user, isLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
    retry: false,
    staleTime: 0,
  });

  const theme = user?.theme || 'dark';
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

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: style.bg }}>
        <Loader2 className="w-12 h-12 animate-spin" style={{ color: accent }} />
      </div>
    );
  }

  const roleType = user?.role_type || 'student';

  const portals = [
    {
      role: 'student',
      title: 'Student Portal',
      description: 'Access homework, schedule, AI study tools, and messages',
      icon: User,
      color: '#3b82f6',
      path: createPageUrl('Dashboard'),
      features: ['Homework Tracker', 'Class Schedule', 'AI Study Partner', 'Messages']
    },
    {
      role: 'teacher',
      title: 'Teacher Portal',
      description: 'Manage classes, create homework, track student progress',
      icon: BookOpen,
      color: '#8b5cf6',
      path: createPageUrl('TeacherDashboard'),
      features: ['Class Management', 'Homework Creation', 'Student Progress', 'Announcements']
    },
    {
      role: 'principal',
      title: 'Principal Portal',
      description: 'Invite teachers, manage school operations',
      icon: Shield,
      color: '#f59e0b',
      path: createPageUrl('PrincipalManagement'),
      features: ['Teacher Invites', 'School Overview', 'User Management']
    },
    {
      role: 'owner',
      title: 'Owner Dashboard',
      description: 'System administration and user management',
      icon: Crown,
      color: '#ef4444',
      path: createPageUrl('OwnerDashboard'),
      features: ['User Management', 'School Creation', 'Role Assignment']
    }
  ];

  const currentPortal = portals.find(p => p.role === roleType);
  const otherPortals = portals.filter(p => p.role !== roleType);

  return (
    <div className="min-h-screen p-6 md:p-12" style={{ backgroundColor: style.bg }}>
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center space-y-4">
          <div 
            className="w-20 h-20 rounded-3xl mx-auto flex items-center justify-center shadow-2xl"
            style={{ backgroundColor: accent }}
          >
            <GraduationCap className="w-12 h-12" style={{ color: getContrastColor(accent) }} />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold" style={{ color: style.text }}>
            Welcome to ELS
          </h1>
          <p className="text-lg" style={{ color: style.textSecondary }}>
            Educational Learning System
          </p>
          {user && (
            <p className="text-sm" style={{ color: style.textSecondary }}>
              Logged in as <span className="font-medium" style={{ color: style.text }}>{user.full_name || user.email}</span>
            </p>
          )}
        </div>

        {/* Current Portal - Large Card */}
        {currentPortal && (
          <div>
            <h2 className="text-2xl font-bold mb-6" style={{ color: style.text }}>
              Your Portal
            </h2>
            <Card 
              className="border-2 shadow-2xl hover:shadow-3xl transition-all cursor-pointer group"
              style={{ backgroundColor: style.card, borderColor: accent }}
              onClick={() => navigate(currentPortal.path)}
            >
              <CardContent className="p-8">
                <div className="flex items-start gap-6">
                  <div 
                    className="w-20 h-20 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform"
                    style={{ backgroundColor: `${currentPortal.color}20` }}
                  >
                    <currentPortal.icon className="w-10 h-10" style={{ color: currentPortal.color }} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold mb-2" style={{ color: style.text }}>
                      {currentPortal.title}
                    </h3>
                    <p className="text-lg mb-4" style={{ color: style.textSecondary }}>
                      {currentPortal.description}
                    </p>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {currentPortal.features.map((feature, idx) => (
                        <span 
                          key={idx}
                          className="px-3 py-1 rounded-full text-sm font-medium"
                          style={{ backgroundColor: `${currentPortal.color}20`, color: currentPortal.color }}
                        >
                          {feature}
                        </span>
                      ))}
                    </div>
                    <Button
                      className="mt-2"
                      style={{ backgroundColor: accent, color: getContrastColor(accent) }}
                    >
                      Go to {currentPortal.title}
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Quick Links */}
        <div>
          <h2 className="text-2xl font-bold mb-6" style={{ color: style.text }}>
            Quick Access
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {roleType === 'student' && (
              <>
                <Card 
                  className="border shadow-xl hover:shadow-2xl transition-all cursor-pointer group"
                  style={{ backgroundColor: style.card, borderColor: style.border }}
                  onClick={() => navigate(createPageUrl('Homework'))}
                >
                  <CardContent className="p-6 text-center">
                    <BookOpen className="w-12 h-12 mx-auto mb-4 group-hover:scale-110 transition-transform" style={{ color: accent }} />
                    <h3 className="font-bold text-lg mb-2" style={{ color: style.text }}>Homework</h3>
                    <p className="text-sm" style={{ color: style.textSecondary }}>View and manage assignments</p>
                  </CardContent>
                </Card>
                <Card 
                  className="border shadow-xl hover:shadow-2xl transition-all cursor-pointer group"
                  style={{ backgroundColor: style.card, borderColor: style.border }}
                  onClick={() => navigate(createPageUrl('StudentSchedule'))}
                >
                  <CardContent className="p-6 text-center">
                    <Calendar className="w-12 h-12 mx-auto mb-4 group-hover:scale-110 transition-transform" style={{ color: accent }} />
                    <h3 className="font-bold text-lg mb-2" style={{ color: style.text }}>Schedule</h3>
                    <p className="text-sm" style={{ color: style.textSecondary }}>Your class schedule</p>
                  </CardContent>
                </Card>
                <Card 
                  className="border shadow-xl hover:shadow-2xl transition-all cursor-pointer group"
                  style={{ backgroundColor: style.card, borderColor: style.border }}
                  onClick={() => navigate(createPageUrl('StudyPartner'))}
                >
                  <CardContent className="p-6 text-center">
                    <Brain className="w-12 h-12 mx-auto mb-4 group-hover:scale-110 transition-transform" style={{ color: accent }} />
                    <h3 className="font-bold text-lg mb-2" style={{ color: style.text }}>Study Partner</h3>
                    <p className="text-sm" style={{ color: style.textSecondary }}>AI-powered study tools</p>
                  </CardContent>
                </Card>
              </>
            )}
            {roleType === 'teacher' && (
              <>
                <Card 
                  className="border shadow-xl hover:shadow-2xl transition-all cursor-pointer group"
                  style={{ backgroundColor: style.card, borderColor: style.border }}
                  onClick={() => navigate(createPageUrl('TeacherHomework'))}
                >
                  <CardContent className="p-6 text-center">
                    <BookOpen className="w-12 h-12 mx-auto mb-4 group-hover:scale-110 transition-transform" style={{ color: accent }} />
                    <h3 className="font-bold text-lg mb-2" style={{ color: style.text }}>Homework</h3>
                    <p className="text-sm" style={{ color: style.textSecondary }}>Create and track assignments</p>
                  </CardContent>
                </Card>
                <Card 
                  className="border shadow-xl hover:shadow-2xl transition-all cursor-pointer group"
                  style={{ backgroundColor: style.card, borderColor: style.border }}
                  onClick={() => navigate(createPageUrl('Messages'))}
                >
                  <CardContent className="p-6 text-center">
                    <MessageSquare className="w-12 h-12 mx-auto mb-4 group-hover:scale-110 transition-transform" style={{ color: accent }} />
                    <h3 className="font-bold text-lg mb-2" style={{ color: style.text }}>Messages</h3>
                    <p className="text-sm" style={{ color: style.textSecondary }}>Communicate with students</p>
                  </CardContent>
                </Card>
                <Card 
                  className="border shadow-xl hover:shadow-2xl transition-all cursor-pointer group"
                  style={{ backgroundColor: style.card, borderColor: style.border }}
                  onClick={() => navigate(createPageUrl('TeacherDashboard'))}
                >
                  <CardContent className="p-6 text-center">
                    <Calendar className="w-12 h-12 mx-auto mb-4 group-hover:scale-110 transition-transform" style={{ color: accent }} />
                    <h3 className="font-bold text-lg mb-2" style={{ color: style.text }}>Schedule</h3>
                    <p className="text-sm" style={{ color: style.textSecondary }}>View your teaching schedule</p>
                  </CardContent>
                </Card>
              </>
            )}
            {(roleType === 'principal' || roleType === 'owner') && (
              <Card 
                className="border shadow-xl hover:shadow-2xl transition-all cursor-pointer group"
                style={{ backgroundColor: style.card, borderColor: style.border }}
                onClick={() => navigate(createPageUrl('Messages'))}
              >
                <CardContent className="p-6 text-center">
                  <MessageSquare className="w-12 h-12 mx-auto mb-4 group-hover:scale-110 transition-transform" style={{ color: accent }} />
                  <h3 className="font-bold text-lg mb-2" style={{ color: style.text }}>Messages</h3>
                  <p className="text-sm" style={{ color: style.textSecondary }}>School communications</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}