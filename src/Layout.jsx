import React, { useState } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "./utils";
import { Button } from "@/components/ui/button";
import { MessageSquare, Calendar, FileText, ClipboardCheck, Settings, Menu, X, LogOut } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function Layout({ children, currentPageName }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  if (currentPageName === "Welcome") {
    return children;
  }

  const navItems = [
    { name: "Chat", icon: MessageSquare, page: "Chat" },
    { name: "Schedule", icon: Calendar, page: "Schedule" },
    { name: "Homework", icon: FileText, page: "Homework" },
    { name: "Tests", icon: ClipboardCheck, page: "Tests" },
    { name: "Settings", icon: Settings, page: "Settings" },
  ];

  return (
    <div className="flex h-screen bg-[#faf6ea]">
      <div
        className={`${
          sidebarOpen ? "w-64" : "w-0"
        } transition-all duration-300 bg-[#faf6ea] border-r border-gray-200 overflow-hidden`}
      >
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-[#6B7D63]">ELS</h1>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(false)}
              className="md:hidden"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPageName === item.page;
              return (
                <Link
                  key={item.page}
                  to={createPageUrl(item.page)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? "bg-[#8B9D83] text-white"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.name}</span>
                </Link>
              );
            })}
          </nav>

          <div className="pt-6 border-t">
            <Button
              variant="ghost"
              onClick={() => base44.auth.logout()}
              className="w-full justify-start gap-3 text-gray-700 hover:bg-gray-100"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        {!sidebarOpen && (
          <div className="p-4 bg-[#faf6ea] border-b border-gray-200">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </Button>
          </div>
        )}
        
        <div className="flex-1 overflow-auto">
          {children}
        </div>
      </div>
    </div>
  );
}