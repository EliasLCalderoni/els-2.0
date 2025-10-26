import React from "react";
import { Card } from "@/components/ui/card";
import { Sparkles } from "lucide-react";
import { format } from "date-fns";

export default function WelcomeCard({ user }) {
  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const hasBanner = user?.banner_image;

  return (
    <Card className="relative overflow-hidden border-0 shadow-2xl">
      {hasBanner ? (
        <>
          <div className="relative h-48 md:h-56">
            <img 
              src={user.banner_image} 
              alt="Dashboard banner" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/30 to-transparent" />
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-8 md:p-10 text-white">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-white/90" />
              <span className="text-sm font-medium text-white/90">
                {format(new Date(), 'EEEE, MMMM d, yyyy')}
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-3 drop-shadow-lg">
              {greeting()}, {user?.full_name?.split(' ')[0] || 'Student'}!
            </h1>
            <p className="text-white/90 text-lg md:text-xl font-medium">
              Ready to make today productive?
            </p>
          </div>
        </>
      ) : (
        <div className="bg-gradient-to-br from-[var(--primary)] via-[var(--primary-light)] to-[var(--accent)]">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-48 translate-x-48 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full translate-y-32 -translate-x-32 blur-3xl" />
          
          <div className="relative p-8 md:p-10">
            <div className="flex items-start justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-white/90" />
                  <span className="text-sm font-medium text-white/90">
                    {format(new Date(), 'EEEE, MMMM d, yyyy')}
                  </span>
                </div>
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-3 drop-shadow-lg">
                  {greeting()}, {user?.full_name?.split(' ')[0] || 'Student'}!
                </h1>
                <p className="text-white/90 text-lg md:text-xl font-medium">
                  Ready to make today productive?
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}