
import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar, CheckCircle2, Upload, FileText, X } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

export default function HomeworkList({ homework, onStatusChange, isLoading, theme = 'dark' }) {
  const [uploadingId, setUploadingId] = useState(null);
  const queryClient = useQueryClient();

  const themeStyles = {
    dark: { bg: '#0a0a0a', card: '#1a1a1a', border: '#3f3f46', text: '#ffffff', textSecondary: '#a1a1aa' },
    medium: { bg: '#27272a', card: '#3f3f46', border: '#52525b', text: '#fafafa', textSecondary: '#d4d4d8' },
    light: { bg: '#f9fafb', card: '#ffffff', border: '#e5e7eb', text: '#111827', textSecondary: '#6b7280' }
  };
  const style = themeStyles[theme];

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Homework.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['homework'] });
      toast.success("File uploaded successfully!");
      setUploadingId(null);
    },
  });

  const handleFileUpload = async (e, hwId) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingId(hwId);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      updateMutation.mutate({ id: hwId, data: { file_url } });
    } catch (error) {
      toast.error("Failed to upload file");
      setUploadingId(null);
    }
  };

  const handleRemoveFile = (hwId) => {
    updateMutation.mutate({ id: hwId, data: { file_url: "" } });
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-900 text-red-100 border-red-800';
      case 'medium': return 'bg-yellow-900 text-yellow-100 border-yellow-800';
      case 'low': return 'bg-blue-900 text-blue-100 border-blue-800';
      default: return 'bg-zinc-800 text-zinc-300 border-zinc-700';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-900 text-green-100 border-green-800';
      case 'in_progress': return 'bg-blue-900 text-blue-100 border-blue-800';
      case 'pending': return 'bg-zinc-800 text-zinc-300 border-zinc-700';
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
          <p className="text-lg" style={{ color: style.textSecondary }}>
            No homework found. You're all caught up!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {homework.map((hw) => {
        const daysUntil = differenceInDays(new Date(hw.due_date), new Date());
        const isOverdue = daysUntil < 0 && hw.status !== 'completed';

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
                    <Badge className={getStatusColor(hw.status)}>
                      {hw.status.replace('_', ' ')}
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

              {/* File Upload Section */}
              {hw.status !== 'completed' && (
                <div className="mb-4 p-4 rounded-lg border" style={{ backgroundColor: theme === 'light' ? '#f3f4f6' : style.bg, borderColor: style.border }}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex-1">
                      {hw.file_url ? (
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-red-400" />
                          <a 
                            href={hw.file_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-red-400 hover:underline flex-1"
                          >
                            View uploaded file
                          </a>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveFile(hw.id)}
                            disabled={uploadingId === hw.id}
                            className="text-zinc-400 hover:text-white"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-3">
                          <Input
                            type="file"
                            onChange={(e) => handleFileUpload(e, hw.id)}
                            disabled={uploadingId === hw.id}
                            className="cursor-pointer"
                            style={{ backgroundColor: style.card, borderColor: style.border, color: style.textSecondary }}
                          />
                          <Upload className="w-5 h-5" style={{ color: style.textSecondary }} />
                        </div>
                      )}
                    </div>
                  </div>
                  {uploadingId === hw.id && (
                    <p className="text-sm mt-2" style={{ color: style.textSecondary }}>Uploading...</p>
                  )}
                </div>
              )}

              {hw.file_url && hw.status === 'completed' && (
                <div className="mb-4 p-4 rounded-lg border" style={{ backgroundColor: theme === 'light' ? '#f3f4f6' : style.bg, borderColor: style.border }}>
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-red-400" />
                    <a 
                      href={hw.file_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-red-400 hover:underline"
                    >
                      View submitted file
                    </a>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="w-4 h-4" style={{ color: style.textSecondary }} />
                  <span className={isOverdue ? 'text-red-400 font-medium' : ''} style={{ color: isOverdue ? undefined : style.textSecondary }}>
                    Due {format(new Date(hw.due_date), 'MMM d, yyyy')}
                    {isOverdue && ' (Overdue)'}
                    {daysUntil === 0 && ' (Today)'}
                    {daysUntil === 1 && ' (Tomorrow)'}
                  </span>
                </div>

                {hw.status !== 'completed' && (
                  <Button
                    size="sm"
                    onClick={() => onStatusChange(hw.id, 'completed')}
                    className="bg-green-700 hover:bg-green-600 text-white"
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Mark Complete
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
