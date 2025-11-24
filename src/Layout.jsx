import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { LayoutDashboard, BookOpen, GraduationCap, RefreshCw, Settings, User, MessageSquare, Calendar as CalendarIcon, Shield, Crown, UserPlus } from "lucide-react";
import { getTranslation } from "@/components/utils/translations";

// Helper function to calculate contrasting text color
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
  const [previewRole, setPreviewRole] = useState(null);
  
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const theme = user?.theme || 'dark';
  const lang = user?.language || 'en';
  const t = (key) => getTranslation(lang, key);
  const userRole = user?.role_type || 'student';
  
  // Owner preview mode
  const OWNER_EMAIL = "elias.l.calderoni@gmail.com";
  const isActualOwner = user?.email === OWNER_EMAIL;
  const effectiveRole = previewRole || userRole;

  // Users access features based on their role (or preview role)
  const isPrincipal = effectiveRole === 'principal' || effectiveRole === 'owner';
  const isOwner = effectiveRole === 'owner';
  const isTeacher = effectiveRole === 'teacher' || isPrincipal || isOwner;

  const studentNavigation = [
    { title: t('dashboard'), url: createPageUrl("Dashboard"), icon: LayoutDashboard },
    { title: t('homework'), url: createPageUrl("Homework"), icon: BookOpen },
    { title: t('schedule'), url: createPageUrl("StudentSchedule"), icon: CalendarIcon },
    { title: t('messages'), url: createPageUrl("Messages"), icon: MessageSquare },
  ];

  const teacherNavigation = [
    { title: t('dashboard'), url: createPageUrl("TeacherDashboard"), icon: User },
    { title: t('messages'), url: createPageUrl("Messages"), icon: MessageSquare },
  ];

  // Principal navigation without dashboard
  const principalNavigation = [
    { title: t('messages'), url: createPageUrl("Messages"), icon: MessageSquare },
    { title: t('manageTeachers'), url: createPageUrl("PrincipalManagement"), icon: UserPlus },
  ];

  // Owner navigation without dashboard
  const ownerNavigation = [
    { title: t('ownerDashboard'), url: createPageUrl("OwnerDashboard"), icon: Crown },
    { title: t('messages'), url: createPageUrl("Messages"), icon: MessageSquare },
    { title: t('manageTeachers'), url: createPageUrl("PrincipalManagement"), icon: UserPlus },
  ];

  // Select appropriate navigation based on role
  let navigationItems = studentNavigation;
  if (isOwner) {
    navigationItems = ownerNavigation;
  } else if (isPrincipal) {
    navigationItems = principalNavigation;
  } else if (isTeacher) {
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
          --theme-accent-hover: ${style.accentHover};
        }
        
        /* Override Tailwind border classes with theme colors */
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
                {user?.school_name && (
                  <p className="text-xs truncate" style={{ color: style.textSecondary }}>
                    {user.school_name}
                  </p>
                )}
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
                  {isActualOwner && previewRole && (
                    <SidebarMenuItem>
                      <SidebarMenuButton 
                        onClick={() => {
                          setPreviewRole(null);
                          navigate(createPageUrl("OwnerDashboard"));
                        }}
                        className="transition-all duration-200 rounded-xl mb-1"
                        style={{
                          color: getContrastColor(accent),
                          backgroundColor: accent
                        }}
                      >
                        <div className="flex items-center gap-3 px-4 py-3">
                          <Crown className="w-5 h-5" />
                          <span>Back to Owner</span>
                        </div>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}
                  {isActualOwner && !previewRole && (
                    <>
                      <SidebarMenuItem>
                        <SidebarMenuButton 
                          className="transition-all duration-200 rounded-xl mb-1"
                          style={{ color: style.textSecondary }}
                        >
                          <div className="px-4 py-2">
                            <p className="text-xs font-medium mb-2" style={{ color: style.textSecondary }}>Preview as:</p>
                          </div>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                      <SidebarMenuItem>
                        <SidebarMenuButton 
                          onClick={() => {
                            setPreviewRole('student');
                            navigate(createPageUrl("Dashboard"));
                          }}
                          className="transition-all duration-200 rounded-xl mb-1"
                          style={{ color: style.textSecondary }}
                        >
                          <div className="flex items-center gap-3 px-4 py-2">
                            <User className="w-4 h-4" />
                            <span className="text-sm">Student</span>
                          </div>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                      <SidebarMenuItem>
                        <SidebarMenuButton 
                          onClick={() => {
                            setPreviewRole('teacher');
                            navigate(createPageUrl("TeacherDashboard"));
                          }}
                          className="transition-all duration-200 rounded-xl mb-1"
                          style={{ color: style.textSecondary }}
                        >
                          <div className="flex items-center gap-3 px-4 py-2">
                            <User className="w-4 h-4" />
                            <span className="text-sm">Teacher</span>
                          </div>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                      <SidebarMenuItem>
                        <SidebarMenuButton 
                          onClick={() => {
                            setPreviewRole('principal');
                            navigate(createPageUrl("TeacherDashboard"));
                          }}
                          className="transition-all duration-200 rounded-xl mb-1"
                          style={{ color: style.textSecondary }}
                        >
                          <div className="flex items-center gap-3 px-4 py-2">
                            <Shield className="w-4 h-4" />
                            <span className="text-sm">Principal</span>
                          </div>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    </>
                  )}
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
                        <span>{t('settings')}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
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
                  {user?.school_name && (
                    <p className="text-xs truncate" style={{ color: style.textSecondary }}>
                      {user.school_name}
                    </p>
                  )}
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