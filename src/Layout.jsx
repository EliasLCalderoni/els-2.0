import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { LayoutDashboard, BookOpen, GraduationCap, RefreshCw, Settings, User, MessageSquare } from "lucide-react";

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
  const [currentMode, setCurrentMode] = useState(() => {
    return localStorage.getItem('userMode') || 'student';
  });

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  useEffect(() => {
    localStorage.setItem('userMode', currentMode);
  }, [currentMode]);

  const theme = user?.theme || 'dark';
  const isTeacherMode = currentMode === 'teacher';

  const studentNavigation = [
    { title: "Dashboard", url: createPageUrl("Dashboard"), icon: LayoutDashboard },
    { title: "Homework", url: createPageUrl("Homework"), icon: BookOpen },
    { title: "Messages", url: createPageUrl("Messages"), icon: MessageSquare },
  ];

  const teacherNavigation = [
    { title: "Dashboard", url: createPageUrl("TeacherDashboard"), icon: User },
    { title: "Homework", url: createPageUrl("Homework"), icon: BookOpen },
    { title: "Messages", url: createPageUrl("Messages"), icon: MessageSquare },
  ];

  const navigationItems = isTeacherMode ? teacherNavigation : studentNavigation;

  const handleSwitchMode = () => {
    const newMode = currentMode === 'student' ? 'teacher' : 'student';
    setCurrentMode(newMode);
    
    // Navigate to the appropriate dashboard
    if (newMode === 'teacher') {
      navigate(createPageUrl("TeacherDashboard"));
    } else {
      navigate(createPageUrl("Dashboard"));
    }
  };

  const themeStyles = {
    dark: {
      bg: '#0a0a0a',
      sidebar: '#1a1a1a',
      card: '#1a1a1a',
      border: '#3f3f46',
      text: '#ffffff',
      textSecondary: '#a1a1aa',
      accent: '#ef4444',
      accentHover: '#dc2626'
    },
    medium: {
      bg: '#27272a',
      sidebar: '#3f3f46',
      card: '#3f3f46',
      border: '#71717a',
      text: '#fafafa',
      textSecondary: '#d4d4d8',
      accent: '#f87171',
      accentHover: '#ef4444'
    },
    light: {
      bg: '#f9fafb',
      sidebar: '#ffffff',
      card: '#ffffff',
      border: '#d1d5db',
      text: '#111827',
      textSecondary: '#6b7280',
      accent: '#dc2626',
      accentHover: '#b91c1c'
    }
  };

  // Use custom colors if available, otherwise use theme defaults
  const style = user?.custom_colors ? {
    bg: user.custom_colors.primary,
    sidebar: user.custom_colors.sidebar,
    card: user.custom_colors.card,
    border: '#3f3f46',
    text: getContrastColor(user.custom_colors.sidebar),
    textSecondary: getContrastColor(user.custom_colors.sidebar) === '#ffffff' ? '#a1a1aa' : '#6b7280',
    accent: user.custom_colors.accent,
    accentHover: user.custom_colors.accent
  } : themeStyles[theme];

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
              <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-rose-700 rounded-2xl flex items-center justify-center shadow-lg shadow-red-900/50">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-lg" style={{ color: style.text }}>ELS</h2>
                <p className="text-xs" style={{ color: style.textSecondary }}>
                  {isTeacherMode ? 'Teacher Portal' : 'Student Portal'}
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
                          color: location.pathname === item.url ? style.accent : style.textSecondary,
                          backgroundColor: location.pathname === item.url ? (theme === 'light' ? '#fee2e2' : style.card) : 'transparent'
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
                  <SidebarMenuItem>
                    <SidebarMenuButton 
                      asChild 
                      className={`
                        transition-all duration-200 rounded-xl mb-1
                        ${location.pathname === createPageUrl("Settings") ? 'font-medium' : ''}
                      `}
                      style={{
                        color: location.pathname === createPageUrl("Settings") ? style.accent : style.textSecondary,
                        backgroundColor: location.pathname === createPageUrl("Settings") ? (theme === 'light' ? '#fee2e2' : style.card) : 'transparent'
                      }}
                    >
                      <Link to={createPageUrl("Settings")} className="flex items-center gap-3 px-4 py-3">
                        <Settings className="w-5 h-5" />
                        <span>Settings</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>

                  <SidebarMenuItem>
                    <SidebarMenuButton 
                      onClick={handleSwitchMode}
                      className="transition-all duration-200 rounded-xl"
                      style={{ color: style.textSecondary }}
                    >
                      <div className="flex items-center gap-3 px-4 py-3">
                        <RefreshCw className="w-5 h-5" />
                        <span>Switch to {currentMode === 'student' ? 'Teacher' : 'Student'}</span>
                      </div>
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
                <GraduationCap className="w-6 h-6 text-red-500" />
                <div>
                  <h1 className="text-xl font-bold" style={{ color: style.text }}>ELS</h1>
                  <p className="text-xs" style={{ color: style.textSecondary }}>
                    {isTeacherMode ? 'Teacher Portal' : 'Student Portal'}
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