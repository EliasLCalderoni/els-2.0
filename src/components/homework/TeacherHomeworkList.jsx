import React from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, FileText, Trash2, Users } from "lucide-react";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

export default function TeacherHomeworkList({ homework, isLoading, theme = 'dark' }) {
  const queryClient = useQueryClient();

  const themeStyles = {
    dark: { bg: '#0a0a0a', card: '#1a1a1a', border: '#3f3f46', text: '#ffffff', textSecondary: '#a1a1aa' },
    medium: { bg: '#27272a', card: '#3f3f46', border: '#52525b', text: '#fafafa', textSecondary: '#d4d4d8' },
    light: { bg: '#f9fafb', card: '#ffffff', border: '#e5e7eb', text: '#111827', textSecondary: '#6b7280' }
  };
  const style = themeStyles[theme];

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Homework.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['homework'] });
      toast.success("Homework deleted successfully!");
    },
  });

  const handleDelete = (id, title) => {
    if (confirm(`Are you sure you want to delete "${title}"?`)) {
      deleteMutation.mutate(id);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-900 text-red-100 border-red-800';
      case 'medium': return 'bg-yellow-900 text-yellow-100 border-yellow-800';
      case 'low': return 'bg-blue-900 text-blue-100 border-blue-800';
      default: return 'bg-zinc-800 text-zinc-300 border-zinc-700';
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="border-none shadow-xl" style={{ backgroundColor: style.card }}>
            <CardContent className="p-6">
              <Skeleton className="h-6 w-3/4 mb-4" style={{ backgroundColor: style.border }} />
              <Skeleton className="h-4 w-1/2 mb-2" style={{ backgroundColor: style.border }} />
              <Skeleton className="h-4 w-1/3" style={{ backgroundColor: style.border }} />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (homework.length === 0) {
    return (
      <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
        <CardContent className="p-12 text-center">
          <Users className="w-16 h-16 mx-auto mb-4" style={{ color: style.textSecondary }} />
          <p className="text-lg mb-2" style={{ color: style.text }}>No homework assigned yet</p>
          <p style={{ color: style.textSecondary }}>
            Click "Assign Homework" to create your first assignment
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {homework.map((hw) => {
        return (
          <Card key={hw.id} className="border shadow-xl hover:shadow-2xl transition-all duration-300" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-semibold" style={{ color: style.text }}>
                      {hw.title}
                    </h3>
                    <Badge className={getPriorityColor(hw.priority)}>
                      {hw.priority}
                    </Badge>
                  </div>
                  <p className="text-sm mb-2" style={{ color: style.textSecondary }}>{hw.class_name}</p>
                  {hw.description && (
                    <p className="mb-3" style={{ color: style.text }}>{hw.description}</p>
                  )}
                  {hw.content_text && (
                    <div className="mt-3 p-3 rounded-lg border" style={{ backgroundColor: theme === 'light' ? '#f3f4f6' : style.bg, borderColor: style.border }}>
                      <p className="text-sm whitespace-pre-wrap" style={{ color: style.text }}>{hw.content_text}</p>
                    </div>
                  )}
                </div>
              </div>

              {hw.file_url && (
                <div className="mb-4 p-3 rounded-lg border" style={{ backgroundColor: theme === 'light' ? '#f3f4f6' : style.bg, borderColor: style.border }}>
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-red-400" />
                    <a 
                      href={hw.file_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-red-400 hover:underline"
                    >
                      View attached file
                    </a>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="w-4 h-4" style={{ color: style.textSecondary }} />
                  <span style={{ color: style.textSecondary }}>
                    Due {format(new Date(hw.due_date), 'MMM d, yyyy')}
                  </span>
                </div>

                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDelete(hw.id, hw.title)}
                  className="bg-red-900 hover:bg-red-800 text-red-100"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}