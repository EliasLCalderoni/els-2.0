import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  LayoutDashboard,
  Calendar,
  BookOpen,
  FileText,
  Gamepad2,
  Trophy,
  Sparkles,
  GraduationCap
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
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

const navigationItems = [
  {
    title: "Dashboard",
    url: createPageUrl("Dashboard"),
    icon: LayoutDashboard,
  },
  {
    title: "Schedule",
    url: createPageUrl("Schedule"),
    icon: Calendar,
  },
  {
    title: "Homework",
    url: createPageUrl("Homework"),
    icon: BookOpen,
  },
  {
    title: "Tests",
    url: createPageUrl("Tests"),
    icon: FileText,
  },
  {
    title: "Activities",
    url: createPageUrl("Activities"),
    icon: Gamepad2,
  },
  {
    title: "Leaderboard",
    url: createPageUrl("Leaderboard"),
    icon: Trophy,
  },
  {
    title: "AI Assistant",
    url: createPageUrl("AIAssistant"),
    icon: Sparkles,
  },
];

export default function Layout({ children }) {
  const location = useLocation();

  return (
    <SidebarProvider>
      <style>{`
        :root {
          --primary: #4F46E5;
          --primary-light: #6366F1;
          --accent: #FF6B6B;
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
                <p className="text-xs text-[var(--text-secondary)]">Smart Learning</p>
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