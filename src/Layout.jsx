import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { LayoutDashboard, BookOpen, GraduationCap, LogOut, Settings, Shield } from "lucide-react";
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

  const isOperator = user?.email === 'elias.l.calderoni@gmail.com';

  const navigationItems = [
    { title: "Dashboard", url: createPageUrl("Dashboard"), icon: LayoutDashboard },
    { title: "Homework", url: createPageUrl("Homework"), icon: BookOpen },
  ];

  // Add Operator page if user is the operator
  if (isOperator) {
    navigationItems.push({
      title: "Operator",
      url: createPageUrl("Operator"),
      icon: Shield,
    });
  }

  const handleLogout = async () => {
    if (confirm('Are you sure you want to logout?')) {
      window.location.href = createPageUrl("Onboarding");
    }
  };

  return (
    <SidebarProvider>
      <style>{`
        :root {
          --color-bg-primary: #0a0a0a;
          --color-bg-secondary: #1a1a1a;
          --color-bg-tertiary: #2a2a2a;
          --color-text-primary: #ffffff;
          --color-text-secondary: #a0a0a0;
          --color-accent: #ef4444;
          --color-accent-hover: #dc2626;
        }
      `}</style>
      <div className="min-h-screen flex w-full bg-[#0a0a0a]">
        <Sidebar className="border-r border-zinc-800 bg-[#1a1a1a]">
          <SidebarHeader className="border-b border-zinc-800 p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-rose-700 rounded-2xl flex items-center justify-center shadow-lg shadow-red-900/50">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-white text-lg">ELS</h2>
                <p className="text-xs text-zinc-400">Elevated Learning System</p>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="p-3 flex flex-col h-full bg-[#1a1a1a]">
            <SidebarGroup className="flex-1">
              <SidebarGroupContent>
                <SidebarMenu>
                  {navigationItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton 
                        asChild 
                        className={`
                          hover:bg-zinc-800 hover:text-red-400
                          transition-all duration-200 rounded-xl mb-1 text-zinc-300
                          ${location.pathname === item.url ? 'bg-zinc-800 text-red-400 font-medium' : ''}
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

            {/* Bottom Section - Settings and Logout */}
            <SidebarGroup className="border-t border-zinc-800 pt-3">
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton 
                      asChild 
                      className={`
                        hover:bg-zinc-800 hover:text-red-400
                        transition-all duration-200 rounded-xl mb-1 text-zinc-300
                        ${location.pathname === createPageUrl("Settings") ? 'bg-zinc-800 text-red-400 font-medium' : ''}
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
                      className="hover:bg-red-950 hover:text-red-400 transition-all duration-200 rounded-xl text-zinc-300"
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

        <main className="flex-1 flex flex-col bg-[#0a0a0a]">
          <header className="bg-[#1a1a1a] border-b border-zinc-800 px-6 py-4 md:hidden sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="hover:bg-zinc-800 p-2 rounded-lg transition-colors duration-200 text-zinc-300" />
              <div className="flex items-center gap-2">
                <GraduationCap className="w-6 h-6 text-red-500" />
                <div>
                  <h1 className="text-xl font-bold text-white">ELS</h1>
                  <p className="text-xs text-zinc-400">Elevated Learning System</p>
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