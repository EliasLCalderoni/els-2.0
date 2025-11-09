import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { User } from "lucide-react";

export default function ConversationList({ 
  conversations, 
  selectedConversation, 
  onSelectConversation,
  currentUserEmail,
  theme = 'dark' 
}) {
  const themeStyles = {
    dark: { bg: '#0a0a0a', card: '#1a1a1a', border: '#3f3f46', text: '#ffffff', textSecondary: '#a1a1aa' },
    medium: { bg: '#27272a', card: '#3f3f46', border: '#52525b', text: '#fafafa', textSecondary: '#d4d4d8' },
    light: { bg: '#f9fafb', card: '#ffffff', border: '#e5e7eb', text: '#111827', textSecondary: '#6b7280' }
  };
  const style = themeStyles[theme];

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
                className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                  isSelected
                    ? 'border-indigo-600'
                    : 'border-transparent hover:opacity-80'
                }`}
                style={{
                  backgroundColor: isSelected 
                    ? theme === 'light' 
                      ? '#eef2ff'
                      : '#312e81'
                    : theme === 'light' 
                      ? '#f9fafb' 
                      : style.bg
                }}
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 
                        className={`font-semibold truncate ${isUnread ? 'font-bold' : ''}`}
                        style={{ color: isSelected && theme === 'light' ? '#312e81' : style.text }}
                      >
                        {conv.otherPartyName}
                      </h3>
                      {isUnread && (
                        <Badge className="bg-red-600 text-white text-xs ml-2">
                          {conv.unreadCount}
                        </Badge>
                      )}
                    </div>
                    <p 
                      className={`text-sm truncate ${isUnread ? 'font-medium' : ''}`}
                      style={{ color: isSelected && theme === 'light' ? '#4338ca' : style.textSecondary }}
                    >
                      {conv.latestMessage.content}
                    </p>
                    <p className="text-xs mt-1" style={{ color: isSelected && theme === 'light' ? '#6366f1' : style.textSecondary }}>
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