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
      <Card className="border border-zinc-800 bg-[#1a1a1a] shadow-xl overflow-hidden relative">
        {hasBanner && (
          <>
            <div className="absolute inset-0 overflow-hidden">
              <img
                src={user.banner_image}
                alt="Dashboard banner"
                className="w-full h-full object-cover"
              />
            </div>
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
                : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
            }`}
          >
            <Pencil className="w-4 h-4" />
          </Button>

          <div className="space-y-2">
            <p className="text-sm font-medium uppercase tracking-wide text-zinc-400 drop-shadow-lg">
              {format(new Date(), 'EEEE, MMMM d, yyyy')}
            </p>
            <h1 className="text-3xl md:text-4xl font-semibold text-white drop-shadow-lg">
              {greeting()}, {user?.full_name?.split(' ')[0] || 'Student'}
            </h1>
            <p className="text-lg text-zinc-300 drop-shadow-lg">
              Here's your academic overview for today
            </p>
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