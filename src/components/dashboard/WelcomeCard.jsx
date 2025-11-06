import React from "react";
import { Card } from "@/components/ui/card";
import { format } from "date-fns";

export default function WelcomeCard({ user }) {
  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <Card className="border border-gray-200 bg-white shadow-sm">
      <div className="p-8 md:p-10">
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">
            {format(new Date(), 'EEEE, MMMM d, yyyy')}
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold text-gray-900">
            {greeting()}, {user?.full_name?.split(' ')[0] || 'Student'}
          </h1>
          <p className="text-gray-600 text-lg">
            Here's your academic overview for today
          </p>
        </div>
      </div>
    </Card>
  );
}