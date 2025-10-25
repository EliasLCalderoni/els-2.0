import React from "react";
import { Clock, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function TodaySchedule({ schedules }) {
  if (!schedules || schedules.length === 0) {
    return (
      <p className="text-[var(--text-secondary)] text-center py-8">
        No classes scheduled for today
      </p>
    );
  }

  const sortedSchedules = [...schedules].sort((a, b) => {
    return a.start_time.localeCompare(b.start_time);
  });

  return (
    <div className="space-y-2">
      {sortedSchedules.map((schedule, index) => (
        <div
          key={index}
          className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200"
          style={{ borderLeft: `3px solid ${schedule.color || '#4F46E5'}` }}
        >
          <div className="text-center min-w-[60px]">
            <div className="text-sm font-semibold text-[var(--text-primary)]">
              {schedule.start_time}
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              {schedule.end_time}
            </div>
          </div>
          
          <div className="flex-1">
            <h3 className="font-semibold text-[var(--text-primary)]">
              {schedule.class_name}
            </h3>
            <div className="flex items-center gap-3 mt-1">
              {schedule.teacher && (
                <p className="text-xs text-[var(--text-secondary)]">
                  {schedule.teacher}
                </p>
              )}
              {schedule.room && (
                <Badge variant="outline" className="text-xs">
                  <MapPin className="w-3 h-3 mr-1" />
                  {schedule.room}
                </Badge>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}