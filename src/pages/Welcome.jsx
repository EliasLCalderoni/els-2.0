import React from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { BookOpen, Sparkles } from "lucide-react";

export default function Welcome() {
  const handleLogin = () => {
    base44.auth.redirectToLogin();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#8B9D83] via-[#A4B5A0] to-[#C5D3C0] flex items-center justify-center p-4">
      <div className="max-w-lg w-full space-y-8 text-center">
        <div className="space-y-6">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#faf6ea]/90 shadow-lg">
            <BookOpen className="w-10 h-10 text-[#6B7D63]" />
          </div>
          
          <h1 className="text-6xl font-bold text-white tracking-tight">ELS</h1>
          
          <p className="text-2xl text-white/90 font-medium">
            Your AI Learning Assistant
          </p>
          
          <p className="text-lg text-white/80 max-w-md mx-auto">
            Meet Iris, your personal study companion. Get help with homework, manage your schedule, and ace your tests.
          </p>
        </div>

        <div className="space-y-4 pt-8">
          <Button
            onClick={handleLogin}
            className="w-full h-14 text-lg bg-[#faf6ea] text-[#6B7D63] hover:bg-[#faf6ea]/90 rounded-full shadow-xl font-semibold flex items-center justify-center gap-2"
          >
            <Sparkles className="w-5 h-5" />
            Get Started
          </Button>
        </div>
      </div>
    </div>
  );
}