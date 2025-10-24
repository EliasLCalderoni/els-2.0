import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Pencil, Trash2, CheckCircle2, Clock } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

export default function HomeworkList({ homework, onEdit, onDelete, onStatusChange, isLoading }) {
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
          <p className="text-[var(--text-secondary)] text-lg">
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
                    <h3 className="text-xl font-semibold text-[var(--text-primary)]">
                      {hw.title}
                    </h3>
                    <Badge className={getPriorityColor(hw.priority)}>
                      {hw.priority}
                    </Badge>
                    <Badge className={getStatusColor(hw.status)}>
                      {hw.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] mb-2">{hw.class_name}</p>
                  {hw.description && (
                    <p className="text-[var(--text-secondary)] mb-3">{hw.description}</p>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={() => onEdit(hw)}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => onDelete(hw.id)}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="w-4 h-4 text-[var(--text-secondary)]" />
                  <span className={isOverdue ? 'text-red-600 font-medium' : 'text-[var(--text-secondary)]'}>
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
                    className="bg-[var(--success)] hover:bg-[var(--success)]/90"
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