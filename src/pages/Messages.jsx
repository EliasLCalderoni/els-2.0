import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, MessageSquare, Plus } from "lucide-react";
import ConversationList from "../components/messaging/ConversationList";
import MessageThread from "../components/messaging/MessageThread";
import NewMessageModal from "../components/messaging/NewMessageModal";
import { getTranslation } from "@/components/utils/translations";

export default function Messages() {
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [showNewMessage, setShowNewMessage] = useState(false);
  const [currentMode, setCurrentMode] = useState(() => {
    return localStorage.getItem('userMode') || 'student';
  });

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: messages, isLoading: messagesLoading } = useQuery({
    queryKey: ['messages'],
    queryFn: () => base44.entities.Message.list('-created_date'),
    initialData: [],
    enabled: !!user,
  });

  const theme = user?.theme || 'dark';
  const backgroundImage = user?.background_image || '';
  const blurBackground = user?.blur_background || false;

  const themeStyles = {
    dark: { bg: '#0a0a0a', card: '#1a1a1a', border: '#3f3f46', text: '#ffffff', textSecondary: '#a1a1aa' },
    medium: { bg: '#27272a', card: '#3f3f46', border: '#52525b', text: '#fafafa', textSecondary: '#d4d4d8' },
    light: { bg: '#f9fafb', card: '#ffffff', border: '#e5e7eb', text: '#111827', textSecondary: '#6b7280' }
  };
  const style = themeStyles[theme];
  const accent = user?.accent_color || '#ef4444';
  const lang = user?.language || 'en';
  const t = (key) => getTranslation(lang, key);

  const getContrastColor = (hexColor) => {
    if (!hexColor) return '#ffffff';
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '#000000' : '#ffffff';
  };

  if (userLoading || messagesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: style.bg }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: accent }} />
      </div>
    );
  }

  // Filter messages for current user
  const myMessages = messages.filter(m => 
    m.from_email === user?.email || m.to_email === user?.email
  );

  // Group messages by conversation_id
  const conversations = {};
  myMessages.forEach(msg => {
    const convId = msg.conversation_id || msg.id;
    if (!conversations[convId]) {
      conversations[convId] = [];
    }
    conversations[convId].push(msg);
  });

  // Convert to array and sort by most recent message
  const conversationList = Object.entries(conversations).map(([id, msgs]) => {
    const sortedMsgs = msgs.sort((a, b) => 
      new Date(b.created_date) - new Date(a.created_date)
    );
    const latestMsg = sortedMsgs[0];
    const otherPartyEmail = latestMsg.from_email === user?.email 
      ? latestMsg.to_email 
      : latestMsg.from_email;
    const otherPartyName = latestMsg.from_email === user?.email 
      ? latestMsg.to_name 
      : latestMsg.from_name;
    const unreadCount = sortedMsgs.filter(m => 
      !m.is_read && m.to_email === user?.email
    ).length;

    return {
      id,
      messages: sortedMsgs,
      latestMessage: latestMsg,
      otherPartyEmail,
      otherPartyName,
      unreadCount
    };
  }).sort((a, b) => 
    new Date(b.latestMessage.created_date) - new Date(a.latestMessage.created_date)
  );

  const totalUnread = conversationList.reduce((sum, conv) => sum + conv.unreadCount, 0);

  return (
    <div className="min-h-screen p-6 md:p-8 relative overflow-hidden" style={{ backgroundColor: style.bg }}>
      {/* Background Image */}
      {backgroundImage && (
        <>
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ 
              backgroundImage: `url(${backgroundImage})`,
              filter: blurBackground ? 'blur(8px)' : 'none',
              transform: blurBackground ? 'scale(1.1)' : 'none'
            }}
          />
          <div className="absolute inset-0 bg-black/60" />
        </>
      )}

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2" style={{ color: style.text }}>{t('messages')}</h1>
            <p style={{ color: style.textSecondary }}>
              {totalUnread > 0 ? `${totalUnread} ${t('unreadMessages')}` : t('allCaughtUp')}
            </p>
          </div>
          <Button
            onClick={() => setShowNewMessage(true)}
            style={{ backgroundColor: accent, color: getContrastColor(accent) }}
          >
            <Plus className="w-5 h-5 mr-2" />
            {t('newMessage')}
          </Button>
        </div>

        {conversationList.length === 0 ? (
          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardContent className="p-12 text-center">
              <MessageSquare className="w-16 h-16 mx-auto mb-4" style={{ color: style.textSecondary }} />
              <p className="text-lg mb-2" style={{ color: style.text }}>{t('noMessages')}</p>
              <p style={{ color: style.textSecondary }}>
                {t('startConversation')}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Conversations List */}
            <div className="lg:col-span-1">
              <ConversationList
                conversations={conversationList}
                selectedConversation={selectedConversation}
                onSelectConversation={setSelectedConversation}
                currentUserEmail={user?.email}
                theme={theme}
              />
            </div>

            {/* Message Thread */}
            <div className="lg:col-span-2">
              {selectedConversation ? (
                <MessageThread
                  conversation={selectedConversation}
                  currentUser={user}
                  theme={theme}
                />
              ) : (
                <Card className="border shadow-xl h-full" style={{ backgroundColor: style.card, borderColor: style.border }}>
                  <CardContent className="p-12 text-center flex items-center justify-center h-full">
                    <div>
                      <MessageSquare className="w-16 h-16 mx-auto mb-4" style={{ color: style.textSecondary }} />
                      <p className="text-lg" style={{ color: style.text }}>{t('selectConversation')}</p>
                      <p style={{ color: style.textSecondary }}>{t('chooseConversation')}</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}

        <NewMessageModal
          open={showNewMessage}
          onClose={() => setShowNewMessage(false)}
          currentUser={user}
          theme={theme}
        />
      </div>
    </div>
  );
}