import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { LayoutDashboard, BookOpen, GraduationCap, LogOut, Settings } from "lucide-react";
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

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  // Don't show sidebar on Onboarding page
  if (currentPageName === "Onboarding") {
    return <>{children}</>;
  }

  const theme = user?.theme || 'dark';
  const backgroundImage = user?.background_image || '';

  const navigationItems = [
    { title: "Dashboard", url: createPageUrl("Dashboard"), icon: LayoutDashboard },
    { title: "Homework", url: createPageUrl("Homework"), icon: BookOpen },
  ];

  const handleLogout = async () => {
    if (confirm('Are you sure you want to logout?')) {
      window.location.href = createPageUrl("Onboarding");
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

  const style = themeStyles[theme];

  // Generate sidebar background based on user's chosen background image
  const getSidebarStyle = () => {
    if (!backgroundImage) {
      return { backgroundColor: style.sidebar };
    }

    // Create a gradient overlay that matches the background image
    return {
      background: `
        linear-gradient(135deg, 
          rgba(0, 0, 0, 0.92) 0%, 
          rgba(20, 20, 20, 0.88) 50%, 
          rgba(0, 0, 0, 0.92) 100%
        ),
        url(${backgroundImage})
      `,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backdropFilter: 'blur(20px)',
    };
  };

  const sidebarStyle = getSidebarStyle();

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

        /* Sidebar backdrop effect */
        ${backgroundImage ? `
          [data-sidebar] {
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
          }
        ` : ''}
      `}</style>
      <div className="min-h-screen flex w-full" style={{ backgroundColor: style.bg }} data-theme={theme}>
        <Sidebar className="border-r" style={{ ...sidebarStyle, borderColor: backgroundImage ? 'rgba(255, 255, 255, 0.1)' : style.border }}>
          <SidebarHeader 
            className="p-6" 
            style={{ 
              backgroundColor: backgroundImage ? 'rgba(0, 0, 0, 0.3)' : style.sidebar, 
              borderBottom: `1px solid ${backgroundImage ? 'rgba(255, 255, 255, 0.1)' : style.border}`,
              backdropFilter: backgroundImage ? 'blur(10px)' : 'none'
            }}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-rose-700 rounded-2xl flex items-center justify-center shadow-lg shadow-red-900/50">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-lg" style={{ color: backgroundImage ? '#ffffff' : style.text }}>ELS</h2>
                <p className="text-xs" style={{ color: backgroundImage ? 'rgba(255, 255, 255, 0.7)' : style.textSecondary }}>Elevated Learning System</p>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="p-3 flex flex-col h-full" style={{ backgroundColor: 'transparent' }}>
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
                          color: location.pathname === item.url ? style.accent : (backgroundImage ? 'rgba(255, 255, 255, 0.8)' : style.textSecondary),
                          backgroundColor: location.pathname === item.url 
                            ? (backgroundImage ? 'rgba(239, 68, 68, 0.2)' : (theme === 'light' ? '#fee2e2' : style.card))
                            : 'transparent'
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

            <SidebarGroup 
              className="pt-3" 
              style={{ 
                borderTop: `1px solid ${backgroundImage ? 'rgba(255, 255, 255, 0.1)' : style.border}` 
              }}
            >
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
                        color: location.pathname === createPageUrl("Settings") ? style.accent : (backgroundImage ? 'rgba(255, 255, 255, 0.8)' : style.textSecondary),
                        backgroundColor: location.pathname === createPageUrl("Settings") 
                          ? (backgroundImage ? 'rgba(239, 68, 68, 0.2)' : (theme === 'light' ? '#fee2e2' : style.card))
                          : 'transparent'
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
                      onClick={handleLogout}
                      className="transition-all duration-200 rounded-xl"
                      style={{ color: backgroundImage ? 'rgba(255, 255, 255, 0.8)' : style.textSecondary }}
                    >
                      <div className="flex items-center gap-3 px-4 py-3">
                        <LogOut className="w-5 h-5" />
                        <span>Logout</span>
                      </div>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <main className="flex-1 flex flex-col" style={{ backgroundColor: style.bg }}>
          <header 
            className="px-6 py-4 md:hidden sticky top-0 z-10" 
            style={{ 
              backgroundColor: backgroundImage ? 'rgba(0, 0, 0, 0.8)' : style.sidebar, 
              borderBottom: `1px solid ${backgroundImage ? 'rgba(255, 255, 255, 0.1)' : style.border}`,
              backdropFilter: backgroundImage ? 'blur(20px)' : 'none'
            }}
          >
            <div className="flex items-center gap-4">
              <SidebarTrigger className="p-2 rounded-lg transition-colors duration-200" style={{ color: backgroundImage ? '#ffffff' : style.textSecondary }} />
              <div className="flex items-center gap-2">
                <GraduationCap className="w-6 h-6 text-red-500" />
                <div>
                  <h1 className="text-xl font-bold" style={{ color: backgroundImage ? '#ffffff' : style.text }}>ELS</h1>
                  <p className="text-xs" style={{ color: backgroundImage ? 'rgba(255, 255, 255, 0.7)' : style.textSecondary }}>Elevated Learning System</p>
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