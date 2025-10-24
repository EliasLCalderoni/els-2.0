import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Clock, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function TodaySchedule({ schedules }) {
  if (!schedules || schedules.length === 0) {
    return (
      <Card className="border-none shadow-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-[var(--primary)]" />
            Today's Schedule
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-[var(--text-secondary)] text-center py-8">
            No classes scheduled for today. Enjoy your free time!
          </p>
        </CardContent>
      </Card>
    );
  }

  const sortedSchedules = [...schedules].sort((a, b) => {
    return a.start_time.localeCompare(b.start_time);
  });

  return (
    <Card className="border-none shadow-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-[var(--primary)]" />
          Today's Schedule
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {sortedSchedules.map((schedule, index) => (
            <div
              key={index}
              className="flex items-start gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors duration-200"
              style={{ borderLeft: `4px solid ${schedule.color || '#4F46E5'}` }}
            >
              <div className="text-center min-w-[80px]">
                <div className="text-sm font-semibold text-[var(--text-primary)]">
                  {schedule.start_time}
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {schedule.end_time}
                </div>
              </div>
              
              <div className="flex-1">
                <h3 className="font-semibold text-[var(--text-primary)] mb-1">
                  {schedule.class_name}
                </h3>
                {schedule.teacher && (
                  <p className="text-sm text-[var(--text-secondary)] mb-2">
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
          ))}
        </div>
      </CardContent>
    </Card>
  );
}