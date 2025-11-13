import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { LayoutDashboard, BookOpen, GraduationCap, RefreshCw, Settings, User, MessageSquare, Calendar as CalendarIcon, UserCheck, Shield } from "lucide-react";

const getContrastColor = (hexColor) => {
  if (!hexColor) return '#ffffff';
  const hex = hexColor.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? '#000000' : '#ffffff';
};

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const navigate = useNavigate();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  // Handle routing based on verification status
  useEffect(() => {
    if (!user) return;

    const publicPaths = ['/EmailVerification', '/SchoolSelection', '/TeacherVerificationRequest'];
    const isPublicPath = publicPaths.some(path => location.pathname.includes(path));
    
    if (!user.is_email_verified && !location.pathname.includes('EmailVerification')) {
      navigate(createPageUrl("EmailVerification"));
    } else if (user.is_email_verified && !user.onboarding_completed && !location.pathname.includes('SchoolSelection')) {
      navigate(createPageUrl("SchoolSelection"));
    }
  }, [user, location, navigate]);

  const theme = user?.theme || 'dark';
  const roleType = user?.role_type || 'student';
  const isSuperAdmin = user?.email === 'elias.l.calderoni@gmail.com';

  const studentNavigation = [
    { title: "Dashboard", url: createPageUrl("Dashboard"), icon: LayoutDashboard },
    { title: "Homework", url: createPageUrl("Homework"), icon: BookOpen },
    { title: "Schedule", url: createPageUrl("StudentSchedule"), icon: CalendarIcon },
    { title: "Messages", url: createPageUrl("Messages"), icon: MessageSquare },
  ];

  const teacherNavigation = [
    { title: "Dashboard", url: createPageUrl("TeacherDashboard"), icon: User },
    { title: "Homework", url: createPageUrl("Homework"), icon: BookOpen },
    { title: "Messages", url: createPageUrl("Messages"), icon: MessageSquare },
  ];

  const principalNavigation = [
    { title: "Principal Dashboard", url: createPageUrl("PrincipalDashboard"), icon: UserCheck },
    { title: "Messages", url: createPageUrl("Messages"), icon: MessageSquare },
  ];

  const superAdminNavigation = [
    { title: "Super Admin Panel", url: createPageUrl("SuperAdminPanel"), icon: Shield },
  ];

  let navigationItems = studentNavigation;
  if (isSuperAdmin) {
    navigationItems = superAdminNavigation;
  } else if (roleType === 'principal') {
    navigationItems = principalNavigation;
  } else if (roleType === 'teacher' && user?.is_teacher_verified) {
    navigationItems = teacherNavigation;
  }

  const themeStyles = {
    dark: {
      bg: '#0a0a0a',
      sidebar: '#1a1a1a',
      card: '#1a1a1a',
      border: '#3f3f46',
      text: '#ffffff',
      textSecondary: '#a1a1aa'
    },
    medium: {
      bg: '#27272a',
      sidebar: '#3f3f46',
      card: '#3f3f46',
      border: '#71717a',
      text: '#fafafa',
      textSecondary: '#d4d4d8'
    },
    light: {
      bg: '#f9fafb',
      sidebar: '#ffffff',
      card: '#ffffff',
      border: '#d1d5db',
      text: '#111827',
      textSecondary: '#6b7280'
    }
  };

  const style = themeStyles[theme];
  const accent = user?.accent_color || '#ef4444';

  // Don't show layout on verification pages
  const noLayoutPaths = ['/EmailVerification', '/SchoolSelection', '/TeacherVerificationRequest', '/SuperAdminPanel', '/PrincipalDashboard'];
  if (noLayoutPaths.some(path => location.pathname.includes(path))) {
    return children;
  }

  const getRoleLabel = () => {
    if (isSuperAdmin) return 'Super Admin';
    if (roleType === 'principal') return 'Principal';
    if (roleType === 'teacher') return 'Teacher Portal';
    return 'Student Portal';
  };

  return (
    <SidebarProvider>
      <style>{`
        :root {
          --theme-bg: ${style.bg};
          --theme-sidebar: ${style.sidebar};
          --theme-card: ${style.card};
          --theme-border: ${style.border};
          --theme-text: ${style.text};
          --theme-text-secondary: ${style.textSecondary};
          --theme-accent: ${style.accent};
        }
        
        [data-theme="${theme}"] .border-b {
          border-bottom-color: ${style.border} !important;
        }
        [data-theme="${theme}"] .border-t {
          border-top-color: ${style.border} !important;
        }
        [data-theme="${theme}"] .border-r {
          border-right-color: ${style.border} !important;
        }
      `}</style>
      <div className="min-h-screen flex w-full" style={{ backgroundColor: style.bg }} data-theme={theme}>
        <Sidebar className="border-r" style={{ backgroundColor: style.sidebar, borderColor: style.border }}>
          <SidebarHeader className="p-6" style={{ backgroundColor: style.sidebar, borderBottom: `1px solid ${style.border}` }}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg" style={{ backgroundColor: accent, boxShadow: `0 10px 15px -3px ${accent}40` }}>
                <GraduationCap className="w-6 h-6" style={{ color: getContrastColor(accent) }} />
              </div>
              <div>
                <h2 className="font-bold text-lg" style={{ color: style.text }}>ELS</h2>
                <p className="text-xs" style={{ color: style.textSecondary }}>
                  {getRoleLabel()}
                </p>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="p-3 flex flex-col h-full" style={{ backgroundColor: style.sidebar }}>
            <SidebarGroup className="flex-1">
              <SidebarGroupContent>
                <SidebarMenu>
                  {navigationItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton 
                        asChild 
                        className={`
                          transition-all duration-200 rounded-xl mb-1
                          ${location.pathname === item.url ? 'font-medium' : ''}
                        `}
                        style={{
                          color: location.pathname === item.url ? getContrastColor(accent) : style.textSecondary,
                          backgroundColor: location.pathname === item.url ? accent : 'transparent'
                        }}
                      >
                        <Link to={item.url} className="flex items-center gap-3 px-4 py-3">
                          <item.icon className="w-5 h-5" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup className="pt-3" style={{ borderTop: `1px solid ${style.border}` }}>
              <SidebarGroupContent>
                <SidebarMenu>
                  {!isSuperAdmin && (
                    <SidebarMenuItem>
                      <SidebarMenuButton 
                        asChild 
                        className={`
                          transition-all duration-200 rounded-xl mb-1
                          ${location.pathname === createPageUrl("Settings") ? 'font-medium' : ''}
                        `}
                        style={{
                          color: location.pathname === createPageUrl("Settings") ? getContrastColor(accent) : style.textSecondary,
                          backgroundColor: location.pathname === createPageUrl("Settings") ? accent : 'transparent'
                        }}
                      >
                        <Link to={createPageUrl("Settings")} className="flex items-center gap-3 px-4 py-3">
                          <Settings className="w-5 h-5" />
                          <span>Settings</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}

                  {roleType === 'student' && !isSuperAdmin && (
                    <SidebarMenuItem>
                      <SidebarMenuButton 
                        onClick={() => navigate(createPageUrl("TeacherVerificationRequest"))}
                        className="transition-all duration-200 rounded-xl"
                        style={{ color: style.textSecondary }}
                      >
                        <div className="flex items-center gap-3 px-4 py-3">
                          <UserCheck className="w-5 h-5" />
                          <span>Become a Teacher</span>
                        </div>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <main className="flex-1 flex flex-col" style={{ backgroundColor: style.bg }}>
          <header className="px-6 py-4 md:hidden sticky top-0 z-10" style={{ backgroundColor: style.sidebar, borderBottom: `1px solid ${style.border}` }}>
            <div className="flex items-center gap-4">
              <SidebarTrigger className="p-2 rounded-lg transition-colors duration-200" style={{ color: style.textSecondary }} />
              <div className="flex items-center gap-2">
                <GraduationCap className="w-6 h-6" style={{ color: accent }} />
                <div>
                  <h1 className="text-xl font-bold" style={{ color: style.text }}>ELS</h1>
                  <p className="text-xs" style={{ color: style.textSecondary }}>
                    {getRoleLabel()}
                  </p>
                </div>
              </div>
            </div>
          </header>

          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}