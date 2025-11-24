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

export default function NewMessageModal({ open, onClose, currentUser, theme = 'dark' }) {
  const [recipientEmail, setRecipientEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const queryClient = useQueryClient();

  const themeStyles = {
    dark: { bg: '#0a0a0a', card: '#1a1a1a', border: '#3f3f46', text: '#ffffff', textSecondary: '#a1a1aa' },
    medium: { bg: '#27272a', card: '#3f3f46', border: '#52525b', text: '#fafafa', textSecondary: '#d4d4d8' },
    light: { bg: '#f9fafb', card: '#ffffff', border: '#e5e7eb', text: '#111827', textSecondary: '#6b7280' }
  };
  const style = themeStyles[theme];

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
    setSubject("");
    setContent("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
        <DialogHeader>
          <DialogTitle style={{ color: style.text }}>New Message</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label style={{ color: style.text }}>To *</Label>
            <Select value={recipientEmail} onValueChange={setRecipientEmail}>
              <SelectTrigger className="mt-1" style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}>
                <SelectValue placeholder="Select recipient" />
              </SelectTrigger>
              <SelectContent>
                {availableUsers.map((user) => (
                  <SelectItem key={user.id} value={user.email}>
                    {user.full_name} ({user.role_type === 'teacher' ? 'Teacher' : 'Student'})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
              className="bg-indigo-600 hover:bg-indigo-700 text-white"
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