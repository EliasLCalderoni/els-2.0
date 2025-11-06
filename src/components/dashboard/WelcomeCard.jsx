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
      <Card className="border border-gray-200 bg-white shadow-sm overflow-hidden">
        {hasBanner && (
          <div className="relative h-40 overflow-hidden">
            <img
              src={user.banner_image}
              alt="Dashboard banner"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-black/60" />
          </div>
        )}
        <div className="relative p-8 md:p-10">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowCustomize(true)}
            className="absolute top-4 right-4 hover:bg-white/90 bg-white/80 backdrop-blur-sm"
          >
            <Pencil className="w-4 h-4" />
          </Button>

          <div className="space-y-2">
            <p className={`text-sm font-medium uppercase tracking-wide ${hasBanner ? 'text-white/90' : 'text-gray-500'}`}>
              {format(new Date(), 'EEEE, MMMM d, yyyy')}
            </p>
            <h1 className={`text-3xl md:text-4xl font-semibold ${hasBanner ? 'text-white' : 'text-gray-900'}`}>
              {greeting()}, {user?.full_name?.split(' ')[0] || 'Student'}
            </h1>
            <p className={`text-lg ${hasBanner ? 'text-white/90' : 'text-gray-600'}`}>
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