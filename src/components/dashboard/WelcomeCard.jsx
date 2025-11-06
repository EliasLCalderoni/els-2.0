import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Pencil } from "lucide-react";
import CustomizeModal from "./CustomizeModal";

export default function WelcomeCard({ user }) {
  const [showCustomize, setShowCustomize] = useState(false);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const hasBanner = user?.banner_image;

  return (
    <>
      <Card className="border border-gray-200 bg-white shadow-sm overflow-hidden relative">
        {hasBanner && (
          <>
            <div className="absolute inset-0 overflow-hidden">
              <img
                src={user.banner_image}
                alt="Dashboard banner"
                className="w-full h-full object-cover"
              />
            </div>
            {/* Crosshair-style text background for maximum contrast */}
            <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-black/50 to-black/70" />
          </>
        )}
        
        <div className="relative p-8 md:p-10">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowCustomize(true)}
            className={`absolute top-4 right-4 backdrop-blur-sm ${
              hasBanner 
                ? 'bg-black/40 hover:bg-black/60 text-white' 
                : 'bg-white/80 hover:bg-white/90'
            }`}
          >
            <Pencil className="w-4 h-4" />
          </Button>

          <div className="space-y-2">
            {hasBanner ? (
              <>
                <p className="text-sm font-medium uppercase tracking-wide text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                  {format(new Date(), 'EEEE, MMMM d, yyyy')}
                </p>
                <h1 className="text-3xl md:text-4xl font-semibold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                  {greeting()}, {user?.full_name?.split(' ')[0] || 'Student'}
                </h1>
                <p className="text-lg text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                  Here's your academic overview for today
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-medium uppercase tracking-wide text-gray-500">
                  {format(new Date(), 'EEEE, MMMM d, yyyy')}
                </p>
                <h1 className="text-3xl md:text-4xl font-semibold text-gray-900">
                  {greeting()}, {user?.full_name?.split(' ')[0] || 'Student'}
                </h1>
                <p className="text-lg text-gray-600">
                  Here's your academic overview for today
                </p>
              </>
            )}
          </div>
        </div>
      </Card>

      <CustomizeModal
        open={showCustomize}
        onClose={() => setShowCustomize(false)}
        currentBanner={user?.banner_image}
      />
    </>
  );
}