
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { LayoutDashboard, BookOpen, GraduationCap, LogOut, Settings, Shield } from "lucide-react"; // Added Shield import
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
      // In a real application, you would also call an API to invalidate the session
      // e.g., await base44.auth.logout();
      window.location.href = createPageUrl("Onboarding");
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-gray-50">
        <Sidebar className="border-r border-gray-200">
          <SidebarHeader className="border-b border-gray-200 p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900 text-lg">ELS</h2>
                <p className="text-xs text-gray-600">Elevated Learning System</p>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="p-3 flex flex-col h-full">
            <SidebarGroup className="flex-1">
              <SidebarGroupContent>
                <SidebarMenu>
                  {navigationItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton 
                        asChild 
                        className={`
                          hover:bg-indigo-50 hover:text-indigo-600
                          transition-all duration-200 rounded-xl mb-1
                          ${location.pathname === item.url ? 'bg-indigo-50 text-indigo-600 font-medium' : ''}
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
            <SidebarGroup className="border-t border-gray-200 pt-3">
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton 
                      asChild 
                      className={`
                        hover:bg-indigo-50 hover:text-indigo-600
                        transition-all duration-200 rounded-xl mb-1
                        ${location.pathname === createPageUrl("Settings") ? 'bg-indigo-50 text-indigo-600 font-medium' : ''}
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
                      className="hover:bg-red-50 hover:text-red-600 transition-all duration-200 rounded-xl"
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

        <main className="flex-1 flex flex-col">
          <header className="bg-white border-b border-gray-200 px-6 py-4 md:hidden sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="hover:bg-gray-100 p-2 rounded-lg transition-colors duration-200" />
              <div className="flex items-center gap-2">
                <GraduationCap className="w-6 h-6 text-indigo-600" />
                <div>
                  <h1 className="text-xl font-bold text-gray-900">ELS</h1>
                  <p className="text-xs text-gray-500">Elevated Learning System</p>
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
