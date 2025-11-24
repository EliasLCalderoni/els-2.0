import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { User, Send } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export default function MessageThread({ conversation, currentUser, theme = 'dark' }) {
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef(null);
  const queryClient = useQueryClient();

  const themeStyles = {
    dark: { bg: '#0a0a0a', card: '#1a1a1a', border: '#3f3f46', text: '#ffffff', textSecondary: '#a1a1aa' },
    medium: { bg: '#27272a', card: '#3f3f46', border: '#52525b', text: '#fafafa', textSecondary: '#d4d4d8' },
    light: { bg: '#f9fafb', card: '#ffffff', border: '#e5e7eb', text: '#111827', textSecondary: '#6b7280' }
  };
  const style = themeStyles[theme];

  // Mark unread messages as read when conversation is opened
  useEffect(() => {
    const markAsRead = async () => {
      const unreadMessages = conversation.messages.filter(
        m => !m.is_read && m.to_email === currentUser?.email
      );
      
      for (const msg of unreadMessages) {
        await base44.entities.Message.update(msg.id, { is_read: true });
      }
      
      if (unreadMessages.length > 0) {
        queryClient.invalidateQueries({ queryKey: ['messages'] });
      }
    };

    markAsRead();
  }, [conversation.id, currentUser?.email]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation.messages]);

  const sendMessageMutation = useMutation({
    mutationFn: (data) => base44.entities.Message.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      setNewMessage("");
      toast.success("Message sent!");
    },
  });

  const handleSendMessage = () => {
    if (!newMessage.trim()) {
      toast.error("Please enter a message");
      return;
    }

    sendMessageMutation.mutate({
      from_email: currentUser.email,
      from_name: currentUser.full_name,
      to_email: conversation.otherPartyEmail,
      to_name: conversation.otherPartyName,
      subject: conversation.latestMessage.subject,
      content: newMessage,
      is_read: false,
      conversation_id: conversation.id,
      school_id: currentUser?.school_id
    });
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <Card className="border shadow-xl flex flex-col h-[600px]" style={{ backgroundColor: style.card, borderColor: style.border }}>
      <CardHeader className="border-b" style={{ borderColor: style.border }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center">
            <User className="w-5 h-5 text-white" />
          </div>
          <div>
            <CardTitle style={{ color: style.text }}>
              {conversation.otherPartyName}
            </CardTitle>
            <p className="text-sm" style={{ color: style.textSecondary }}>
              {conversation.otherPartyEmail}
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 overflow-y-auto p-6 space-y-4">
        {conversation.messages
          .sort((a, b) => new Date(a.created_date) - new Date(b.created_date))
          .map((msg) => {
            const isCurrentUser = msg.from_email === currentUser?.email;
            
            return (
              <div
                key={msg.id}
                className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[70%] rounded-lg p-4 ${
                    isCurrentUser
                      ? 'bg-indigo-600'
                      : theme === 'light'
                        ? 'bg-gray-200 border border-gray-300'
                        : 'bg-zinc-800 border border-zinc-700'
                  }`}
                >
                  <p className={`text-sm mb-2 whitespace-pre-wrap ${isCurrentUser ? 'text-white' : ''}`} style={{ color: isCurrentUser ? '#ffffff' : style.text }}>
                    {msg.content}
                  </p>
                  <p className={`text-xs ${isCurrentUser ? 'text-indigo-100' : ''}`} style={{ color: isCurrentUser ? '#c7d2fe' : style.textSecondary }}>
                    {format(new Date(msg.created_date), 'MMM d, h:mm a')}
                  </p>
                </div>
              </div>
            );
          })}
        <div ref={messagesEndRef} />
      </CardContent>

      <div className="p-4 border-t" style={{ borderColor: style.border }}>
        <div className="flex gap-2">
          <Textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message... (Press Enter to send)"
            className="resize-none"
            rows={3}
            style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
          />
          <Button
            onClick={handleSendMessage}
            disabled={sendMessageMutation.isPending || !newMessage.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white self-end"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </Card>
  );
}