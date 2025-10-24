import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, MapPin } from "lucide-react";

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export default function Schedule() {
  const { data: schedules, isLoading } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => base44.entities.Schedule.list(),
    initialData: [],
  });

  const getScheduleForDay = (day) => {
    return schedules
      .filter(s => s.day_of_week === day)
      .sort((a, b) => a.start_time.localeCompare(b.start_time));
  };

  return (
    <div className="min-h-screen bg-[var(--background)] p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">
            Weekly Schedule
          </h1>
          <p className="text-[var(--text-secondary)]">
            Your class timetable for the week
          </p>
        </div>

        <div className="grid gap-6">
          {DAYS.map(day => {
            const daySchedule = getScheduleForDay(day);
            const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
            const isToday = day === today;

            return (
              <Card 
                key={day} 
                className={`border-none shadow-md ${isToday ? 'ring-2 ring-[var(--primary)]' : ''}`}
              >
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <h2 className={`text-xl font-bold ${isToday ? 'text-[var(--primary)]' : 'text-[var(--text-primary)]'}`}>
                      {day}
                    </h2>
                    {isToday && (
                      <span className="px-3 py-1 bg-[var(--primary)]/10 text-[var(--primary)] text-xs font-semibold rounded-full">
                        Today
                      </span>
                    )}
                  </div>

                  {daySchedule.length === 0 ? (
                    <p className="text-[var(--text-secondary)] py-4">No classes scheduled</p>
                  ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {daySchedule.map((schedule, idx) => (
                        <div
                          key={idx}
                          className="p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors duration-200"
                          style={{ borderLeft: `4px solid ${schedule.color || '#4F46E5'}` }}
                        >
                          <h3 className="font-semibold text-[var(--text-primary)] mb-2">
                            {schedule.class_name}
                          </h3>
                          
                          <div className="space-y-2 text-sm text-[var(--text-secondary)]">
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4" />
                              <span>{schedule.start_time} - {schedule.end_time}</span>
                            </div>
                            
                            {schedule.room && (
                              <div className="flex items-center gap-2">
                                <MapPin className="w-4 h-4" />
                                <span>{schedule.room}</span>
                              </div>
                            )}
                            
                            {schedule.teacher && (
                              <div className="text-xs mt-2 font-medium">
                                {schedule.teacher}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}