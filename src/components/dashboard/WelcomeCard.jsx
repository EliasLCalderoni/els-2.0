import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Pencil } from "lucide-react";
import CustomizeModal from "./CustomizeModal";
import { getTheme } from "@/components/utils/theme";
import { getTranslation } from "@/components/utils/translations";

export default function WelcomeCard({ user }) {
  const [showCustomize, setShowCustomize] = useState(false);

  const theme = user?.theme || 'dark';
  const lang = user?.language || 'en';
  const t = (key) => getTranslation(lang, key);
  const themeTokens = getTheme(theme);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('goodMorning');
    if (hour < 18) return t('goodAfternoon');
    return t('goodEvening');
  };

  const hasBanner = user?.banner_image;

  return (
    <>
      <Card 
        className="border shadow-xl overflow-hidden relative"
        style={{ 
          backgroundColor: themeTokens.bgCard, 
          borderColor: themeTokens.borderPrimary 
        }}
      >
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
            className="absolute top-4 right-4 backdrop-blur-sm"
            style={{
              backgroundColor: hasBanner ? 'rgba(0,0,0,0.4)' : themeTokens.bgTertiary,
              color: hasBanner ? '#ffffff' : themeTokens.textSecondary
            }}
          >
            <Pencil className="w-4 h-4" />
          </Button>

          <div className="space-y-2">
            <p 
              className="text-sm font-medium uppercase tracking-wide drop-shadow-lg"
              style={{ color: hasBanner ? '#a1a1aa' : themeTokens.textSecondary }}
            >
              {format(new Date(), 'EEEE, MMMM d, yyyy')}
            </p>
            <h1 
              className="text-3xl md:text-4xl font-semibold drop-shadow-lg"
              style={{ color: hasBanner ? '#ffffff' : themeTokens.textPrimary }}
            >
              {greeting()}, {user?.full_name?.split(' ')[0] || t('student')}
            </h1>
            <p 
              className="text-lg drop-shadow-lg"
              style={{ color: hasBanner ? '#d4d4d8' : themeTokens.textSecondary }}
            >
              {t('trackYourAssignments')}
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