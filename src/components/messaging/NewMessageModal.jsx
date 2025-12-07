import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { getTheme } from "@/components/utils/theme";

export default function NewMessageModal({ open, onClose, currentUser, theme = 'dark' }) {
  const [recipientEmail, setRecipientEmail] = useState("");
  const [recipientSearch, setRecipientSearch] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const queryClient = useQueryClient();

  const themeTokens = getTheme(theme);
  const style = {
    bg: themeTokens.bgPrimary,
    card: themeTokens.bgCard,
    border: themeTokens.borderPrimary,
    text: themeTokens.textPrimary,
    textSecondary: themeTokens.textSecondary,
    cardHover: themeTokens.bgCardHover
  };

  const { data: allUsers } = useQuery({
    queryKey: ['allUsers'],
    queryFn: async () => {
      const users = await base44.entities.User.list();
      return users.filter(u => 
        !currentUser?.school_id || u.school_id === currentUser.school_id
      );
    },
    initialData: [],
    enabled: !!currentUser,
  });

  // Filter users based on role
  const availableUsers = allUsers.filter(u => {
    if (u.email === currentUser?.email) return false; // Exclude self
    
    // Owner/Principal can message anyone
    if (currentUser?.role_type === 'owner' || currentUser?.role_type === 'principal') {
      return true;
    }
    
    if (currentUser?.role_type === 'teacher') {
      // Teachers can message students in their class
      return u.role_type === 'student' && 
             u.grade === currentUser.grade && 
             u.class_section === currentUser.class_section;
    } else {
      // Students can message teachers in their class or other students
      return (u.role_type === 'teacher' && 
              u.grade === currentUser.grade && 
              u.class_section === currentUser.class_section) ||
             (u.role_type === 'student' && 
              u.grade === currentUser.grade && 
              u.class_section === currentUser.class_section);
    }
  });

  // Filter users based on search query
  const filteredUsers = availableUsers.filter(u => {
    if (!recipientSearch.trim()) return false;
    const search = recipientSearch.toLowerCase();
    return u.full_name?.toLowerCase().includes(search) || 
           u.email.toLowerCase().includes(search);
  }).slice(0, 10); // Limit to 10 results

  const sendMessageMutation = useMutation({
    mutationFn: (data) => base44.entities.Message.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      toast.success("Message sent!");
      handleClose();
    },
  });

  const handleSend = () => {
    if (!recipientEmail || !subject || !content) {
      toast.error("Please fill in all fields");
      return;
    }

    const recipient = availableUsers.find(u => u.email === recipientEmail);
    if (!recipient) {
      toast.error("Invalid recipient");
      return;
    }

    const conversationId = `conv_${Date.now()}`;

    sendMessageMutation.mutate({
      from_email: currentUser.email,
      from_name: currentUser.full_name,
      to_email: recipient.email,
      to_name: recipient.full_name,
      subject,
      content,
      is_read: false,
      conversation_id: conversationId,
      school_id: currentUser?.school_id
    });
  };

  const handleClose = () => {
    setRecipientEmail("");
    setRecipientSearch("");
    setShowResults(false);
    setSubject("");
    setContent("");
    onClose();
  };

  const handleSelectRecipient = (user) => {
    setRecipientEmail(user.email);
    setRecipientSearch(user.full_name);
    setShowResults(false);
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setRecipientSearch(value);
    setShowResults(value.trim().length > 0);
    if (!value.trim()) {
      setRecipientEmail("");
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
        <DialogHeader>
          <DialogTitle style={{ color: style.text }}>New Message</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="relative">
            <Label style={{ color: style.text }}>To *</Label>
            <Input
              value={recipientSearch}
              onChange={handleSearchChange}
              onFocus={() => recipientSearch.trim() && setShowResults(true)}
              placeholder="Type name or email to search..."
              className="mt-1"
              style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
            />
            {showResults && filteredUsers.length > 0 && (
              <div 
                className="absolute z-50 w-full mt-1 rounded-lg border shadow-lg max-h-60 overflow-y-auto"
                style={{ backgroundColor: style.card, borderColor: style.border }}
              >
                {filteredUsers.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => handleSelectRecipient(user)}
                    className="w-full text-left px-4 py-3 hover:bg-opacity-80 transition-colors border-b"
                    style={{ 
                      color: style.text,
                      backgroundColor: 'transparent',
                      borderColor: style.border
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = style.cardHover}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <div className="font-medium">{user.full_name}</div>
                    <div className="text-sm" style={{ color: style.textSecondary }}>
                      {user.email} • {user.role_type === 'teacher' ? 'Teacher' : 'Student'}
                    </div>
                  </button>
                ))}
              </div>
            )}
            {showResults && filteredUsers.length === 0 && recipientSearch.trim() && (
              <div 
                className="absolute z-50 w-full mt-1 rounded-lg border shadow-lg px-4 py-3"
                style={{ backgroundColor: style.card, borderColor: style.border, color: style.textSecondary }}
              >
                No users found matching "{recipientSearch}"
              </div>
            )}
          </div>

          <div>
            <Label style={{ color: style.text }}>Subject *</Label>
            <Input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Message subject"
              className="mt-1"
              style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
            />
          </div>

          <div>
            <Label style={{ color: style.text }}>Message *</Label>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Type your message..."
              className="mt-1 h-32"
              style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t" style={{ borderColor: style.border }}>
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              onClick={handleSend}
              disabled={sendMessageMutation.isPending}
              style={{ backgroundColor: themeTokens.info, color: '#ffffff' }}
            >
              {sendMessageMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Send Message
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}