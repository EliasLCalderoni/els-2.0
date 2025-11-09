
import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Pin, PinOff, Megaphone } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export default function AnnouncementManager({ user, theme = 'dark' }) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState("medium");
  const queryClient = useQueryClient();

  const themeStyles = {
    dark: { bg: '#0a0a0a', card: '#1a1a1a', border: '#3f3f46', text: '#ffffff', textSecondary: '#a1a1aa' },
    medium: { bg: '#27272a', card: '#3f3f46', border: '#52525b', text: '#fafafa', textSecondary: '#d4d4d8' },
    light: { bg: '#f9fafb', card: '#ffffff', border: '#e5e7eb', text: '#111827', textSecondary: '#6b7280' }
  };
  const style = themeStyles[theme];

  const { data: announcements } = useQuery({
    queryKey: ['announcements'],
    queryFn: () => base44.entities.Announcement.list('-created_date'),
    initialData: [],
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Announcement.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
      toast.success("Announcement posted!");
      handleCloseModal();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Announcement.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
      toast.success("Announcement updated!");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Announcement.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
      toast.success("Announcement deleted!");
    },
  });

  const myAnnouncements = announcements.filter(a =>
    a.grade === user?.grade &&
    a.class_section === user?.class_section
  );

  const handleSubmit = () => {
    if (!title || !message) {
      toast.error("Please fill in all fields");
      return;
    }

    createMutation.mutate({
      title,
      message,
      teacher_name: user?.full_name,
      teacher_email: user?.email,
      grade: user?.grade,
      class_section: user?.class_section,
      priority,
      is_pinned: false
    });
  };

  const handleTogglePin = (announcement) => {
    updateMutation.mutate({
      id: announcement.id,
      data: { is_pinned: !announcement.is_pinned }
    });
  };

  const handleCloseModal = () => {
    setShowCreateModal(false);
    setTitle("");
    setMessage("");
    setPriority("medium");
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'bg-red-800 text-red-100 border-red-700';
      case 'high': return 'bg-orange-800 text-orange-100 border-orange-700';
      case 'medium': return 'bg-blue-800 text-blue-100 border-blue-700';
      case 'low': return 'bg-gray-700 text-gray-200 border-gray-600';
      default: return 'bg-gray-700 text-gray-200 border-gray-600';
    }
  };

  const sortedAnnouncements = [...myAnnouncements].sort((a, b) => {
    if (a.is_pinned && !b.is_pinned) return -1;
    if (!a.is_pinned && b.is_pinned) return 1;
    return 0;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold" style={{ color: style.text }}>Class Announcements</h2>
        <Button
          onClick={() => setShowCreateModal(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white"
        >
          <Plus className="w-5 h-5 mr-2" />
          New Announcement
        </Button>
      </div>

      <div className="space-y-4">
        {sortedAnnouncements.map((announcement) => (
          <Card key={announcement.id} className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {announcement.is_pinned && (
                      <Pin className="w-4 h-4 text-purple-400" />
                    )}
                    <h3 className="text-xl font-semibold" style={{ color: style.text }}>{announcement.title}</h3>
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge className={getPriorityColor(announcement.priority)}>
                      {announcement.priority}
                    </Badge>
                    <span className="text-sm" style={{ color: style.textSecondary }}>
                      Posted {format(new Date(announcement.created_date), 'MMM d, yyyy')}
                    </span>
                  </div>
                  <p className="whitespace-pre-wrap" style={{ color: style.text }}>{announcement.message}</p>
                </div>
              </div>

              <div className="flex gap-2 pt-3 border-t" style={{ borderColor: style.border }}>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleTogglePin(announcement)}
                  className="border-zinc-600 text-white hover:bg-zinc-700"
                >
                  {announcement.is_pinned ? (
                    <>
                      <PinOff className="w-4 h-4 mr-1" />
                      Unpin
                    </>
                  ) : (
                    <>
                      <Pin className="w-4 h-4 mr-1" />
                      Pin
                    </>
                  )}
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => {
                    if (confirm(`Delete "${announcement.title}"?`)) {
                      deleteMutation.mutate(announcement.id);
                    }
                  }}
                  className="bg-red-900 hover:bg-red-800 text-white"
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {myAnnouncements.length === 0 && (
          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardContent className="p-12 text-center">
              <Megaphone className="w-16 h-16 mx-auto mb-4" style={{ color: style.textSecondary }} />
              <p className="text-lg mb-2" style={{ color: style.text }}>No announcements yet</p>
              <p style={{ color: style.textSecondary }}>Create your first announcement to communicate with your class</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Create Announcement Modal */}
      <Dialog open={showCreateModal} onOpenChange={handleCloseModal}>
        <DialogContent className="max-w-2xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <DialogHeader>
            <DialogTitle style={{ color: style.text }}>New Announcement</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label style={{ color: style.text }}>Title *</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Announcement title"
                className="mt-1"
                style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
              />
            </div>

            <div>
              <Label style={{ color: style.text }}>Message *</Label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Your announcement message..."
                className="mt-1 h-32"
                style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
              />
            </div>

            <div>
              <Label style={{ color: style.text }}>Priority</Label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger className="mt-1" style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t" style={{ borderColor: style.border }}>
              <Button variant="outline" onClick={handleCloseModal}>
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={createMutation.isPending}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                Post Announcement
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
