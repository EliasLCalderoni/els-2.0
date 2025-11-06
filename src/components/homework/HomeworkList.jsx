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

export default function HomeworkList({ homework, onStatusChange, isLoading }) {
  const [uploadingId, setUploadingId] = useState(null);
  const queryClient = useQueryClient();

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
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'pending': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="border-none shadow-md">
            <CardContent className="p-6">
              <Skeleton className="h-6 w-3/4 mb-4" />
              <Skeleton className="h-4 w-1/2 mb-2" />
              <Skeleton className="h-4 w-1/3" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (homework.length === 0) {
    return (
      <Card className="border-none shadow-md">
        <CardContent className="p-12 text-center">
          <p className="text-gray-500 text-lg">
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
          <Card key={hw.id} className="border-none shadow-md hover:shadow-lg transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-semibold text-gray-900">
                      {hw.title}
                    </h3>
                    <Badge className={getPriorityColor(hw.priority)}>
                      {hw.priority}
                    </Badge>
                    <Badge className={getStatusColor(hw.status)}>
                      {hw.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{hw.class_name}</p>
                  {hw.description && (
                    <p className="text-gray-600 mb-3">{hw.description}</p>
                  )}
                  {hw.content_text && (
                    <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">{hw.content_text}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* File Upload Section */}
              {hw.status !== 'completed' && (
                <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex-1">
                      {hw.file_url ? (
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-indigo-600" />
                          <a 
                            href={hw.file_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-indigo-600 hover:underline flex-1"
                          >
                            View uploaded file
                          </a>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveFile(hw.id)}
                            disabled={uploadingId === hw.id}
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
                          />
                          <Upload className="w-5 h-5 text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>
                  {uploadingId === hw.id && (
                    <p className="text-sm text-gray-500 mt-2">Uploading...</p>
                  )}
                </div>
              )}

              {hw.file_url && hw.status === 'completed' && (
                <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-indigo-600" />
                    <a 
                      href={hw.file_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-indigo-600 hover:underline"
                    >
                      View submitted file
                    </a>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  <span className={isOverdue ? 'text-red-600 font-medium' : 'text-gray-600'}>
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
                    className="bg-green-600 hover:bg-green-700"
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