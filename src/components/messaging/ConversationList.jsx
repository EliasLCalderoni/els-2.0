import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { User } from "lucide-react";
import { getTheme } from "@/components/utils/theme";

export default function ConversationList({ 
  conversations, 
  selectedConversation, 
  onSelectConversation,
  currentUserEmail,
  theme = 'dark' 
}) {
  const themeTokens = getTheme(theme);
  const style = {
    bg: themeTokens.bgPrimary,
    card: themeTokens.bgCard,
    border: themeTokens.borderPrimary,
    text: themeTokens.textPrimary,
    textSecondary: themeTokens.textSecondary,
    cardHover: themeTokens.bgCardHover
  };

  return (
    <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
      <CardContent className="p-4">
        <div className="space-y-2">
          {conversations.map((conv) => {
            const isSelected = selectedConversation?.id === conv.id;
            const isUnread = conv.unreadCount > 0;

            return (
              <button
                key={conv.id}
                onClick={() => onSelectConversation(conv)}
                className="w-full p-4 rounded-lg border-2 transition-all text-left"
                style={{
                  borderColor: isSelected ? themeTokens.info : 'transparent',
                  backgroundColor: isSelected 
                    ? themeTokens.infoBg
                    : themeTokens.bgSecondary
                }}
              >
                <div className="flex items-start gap-3">
                  <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: themeTokens.info }}
                  >
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 
                        className={`font-semibold truncate ${isUnread ? 'font-bold' : ''}`}
                        style={{ color: isSelected ? themeTokens.infoText : style.text }}
                      >
                        {conv.otherPartyName}
                      </h3>
                      {isUnread && (
                        <Badge 
                          className="text-xs ml-2"
                          style={{ backgroundColor: themeTokens.danger, color: '#ffffff' }}
                        >
                          {conv.unreadCount}
                        </Badge>
                      )}
                    </div>
                    <p 
                      className={`text-sm truncate ${isUnread ? 'font-medium' : ''}`}
                      style={{ color: style.textSecondary }}
                    >
                      {conv.latestMessage.content}
                    </p>
                    <p className="text-xs mt-1" style={{ color: style.textSecondary }}>
                      {format(new Date(conv.latestMessage.created_date), 'MMM d, h:mm a')}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}