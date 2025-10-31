import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Calendar,
  BookOpen,
  FileText,
  Gamepad2,
  Trophy,
  Sparkles,
  GraduationCap,
  Settings,
  Users,
  LogOut
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

export default function Layout({ children }) {
  const location = useLocation();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const isTeacherMode = user?.teacher_mode || false;

  const studentNav = [
    { title: "Dashboard", url: createPageUrl("Dashboard"), icon: LayoutDashboard },
    { title: "Schedule", url: createPageUrl("Schedule"), icon: Calendar },
    { title: "Homework", url: createPageUrl("Homework"), icon: BookOpen },
    { title: "Tests", url: createPageUrl("Tests"), icon: FileText },
    { title: "Activities", url: createPageUrl("Activities"), icon: Gamepad2 },
    { title: "Grades", url: createPageUrl("Grades"), icon: Trophy },
    { title: "Leaderboard", url: createPageUrl("Leaderboard"), icon: Trophy },
    { title: "AI Assistant", url: createPageUrl("AIAssistant"), icon: Sparkles },
  ];

  const teacherNav = [
    { title: "Teacher Control Panel", url: createPageUrl("TeacherDashboard"), icon: LayoutDashboard },
    { title: "Student Progress", url: createPageUrl("StudentProgress"), icon: Users },
  ];

  const navigationItems = isTeacherMode ? teacherNav : studentNav;
  const primaryColor = user?.primary_color || '#4F46E5';
  const accentColor = user?.accent_color || '#FF6B6B';

  const handleLogout = async () => {
    if (confirm('Are you sure you want to logout?')) {
      window.location.href = createPageUrl("Login");
      await base44.auth.logout();
    }
  };

  return (
    <SidebarProvider>
      <style>{`
        :root {
          --primary: ${primaryColor};
          --primary-light: ${primaryColor}dd;
          --accent: ${accentColor};
          --success: #10B981;
          --warning: #F59E0B;
          --background: #FAFAFA;
          --card-bg: #FFFFFF;
          --text-primary: #1F2937;
          --text-secondary: #6B7280;
          --border: #E5E7EB;
        }
      `}</style>
      <div className="min-h-screen flex w-full bg-[var(--background)]">
        <Sidebar className="border-r border-[var(--border)]">
          <SidebarHeader className="border-b border-[var(--border)] p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-[var(--primary)] to-[var(--primary-light)] rounded-2xl flex items-center justify-center shadow-lg">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-[var(--text-primary)] text-lg">EduFlow</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  {isTeacherMode ? 'Teacher Mode' : 'Student Mode'}
                </p>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="p-3">
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navigationItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton 
                        asChild 
                        className={`
                          hover:bg-[var(--primary)]/10 hover:text-[var(--primary)] 
                          transition-all duration-200 rounded-xl mb-1
                          ${location.pathname === item.url ? 'bg-[var(--primary)]/10 text-[var(--primary)] font-medium' : ''}
                        `}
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
          </SidebarContent>

          <SidebarFooter className="border-t border-[var(--border)] p-3">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  asChild 
                  className={`
                    hover:bg-[var(--primary)]/10 hover:text-[var(--primary)] 
                    transition-all duration-200 rounded-xl mb-2
                    ${location.pathname === createPageUrl("Settings") ? 'bg-[var(--primary)]/10 text-[var(--primary)] font-medium' : ''}
                  `}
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
                  className="hover:bg-red-50 hover:text-red-600 transition-all duration-200 rounded-xl text-red-600"
                >
                  <div className="flex items-center gap-3 px-4 py-3 w-full">
                    <LogOut className="w-5 h-5" />
                    <span>Logout</span>
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col">
          <header className="bg-white border-b border-[var(--border)] px-6 py-4 md:hidden sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="hover:bg-gray-100 p-2 rounded-lg transition-colors duration-200" />
              <div className="flex items-center gap-2">
                <GraduationCap className="w-6 h-6 text-[var(--primary)]" />
                <h1 className="text-xl font-bold text-[var(--text-primary)]">EduFlow</h1>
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