import React from "react";
import { Calendar, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format, differenceInDays } from "date-fns";

export default function UpcomingHomework({ homework }) {
  const upcoming = homework?.slice(0, 5) || [];

  const getDaysUntilDue = (dueDate) => {
    return differenceInDays(new Date(dueDate), new Date());
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (upcoming.length === 0) {
    return (
      <p className="text-[var(--text-secondary)] text-center py-8">
        No pending homework. Great job!
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {upcoming.map((hw) => {
        const daysUntil = getDaysUntilDue(hw.due_date);
        return (
          <div
            key={hw.id}
            className="p-3 rounded-lg border border-[var(--border)] hover:shadow-sm transition-all duration-200"
          >
            <div className="flex items-start justify-between mb-1">
              <h3 className="font-semibold text-[var(--text-primary)]">
                {hw.title}
              </h3>
              <Badge className={getPriorityColor(hw.priority)}>
                {hw.priority}
              </Badge>
            </div>
            
            <p className="text-sm text-[var(--text-secondary)] mb-2">
              {hw.class_name}
            </p>
            
            <div className="flex items-center gap-2 text-xs">
              <Calendar className="w-3 h-3 text-[var(--text-secondary)]" />
              <span className="text-[var(--text-secondary)]">
                Due {format(new Date(hw.due_date), 'MMM d')}
              </span>
              {daysUntil <= 2 && (
                <Badge variant="outline" className="ml-auto bg-[var(--accent)]/10 text-[var(--accent)] border-[var(--accent)]/20 text-xs">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  Due soon
                </Badge>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}