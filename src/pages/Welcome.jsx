import React from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";

export default function Welcome() {
  const handleLogin = () => {
    base44.auth.redirectToLogin();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-green-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8 text-center">
        <div className="space-y-4">
          <h1 className="text-5xl font-bold text-gray-900">ELS</h1>
          <p className="text-xl text-gray-600">
            [Your welcome text here]
          </p>
          <p className="text-gray-500">
            [Your description here]
          </p>
        </div>

        <div className="space-y-4 pt-8">
          <Button
            onClick={handleLogin}
            className="w-full h-12 text-lg bg-emerald-600 hover:bg-emerald-700 text-white rounded-full"
          >
            Get Started
          </Button>
          <Button
            onClick={handleLogin}
            variant="outline"
            className="w-full h-12 text-lg border-2 border-gray-300 hover:bg-gray-50 rounded-full"
          >
            Sign In
          </Button>
        </div>
      </div>
    </div>
  );
}