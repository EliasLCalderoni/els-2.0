import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, MapPin } from "lucide-react";

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const TIME_SLOTS = [
  '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00'
];

export default function Schedule() {
  const { data: schedules, isLoading } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => base44.entities.Schedule.list(),
    initialData: [],
  });

  const getScheduleForSlot = (day, time) => {
    return schedules.find(s => {
      if (s.day_of_week !== day) return false;
      const startHour = parseInt(s.start_time.split(':')[0]);
      const slotHour = parseInt(time.split(':')[0]);
      return startHour === slotHour;
    });
  };

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  return (
    <div className="min-h-screen bg-[var(--background)] p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">
            Weekly Schedule
          </h1>
          <p className="text-[var(--text-secondary)]">
            Your class timetable (8:00 AM - 3:00 PM)
          </p>
        </div>

        <Card className="border-none shadow-lg overflow-x-auto">
          <CardContent className="p-6">
            <div className="min-w-[800px]">
              <div className="grid grid-cols-6 gap-2 mb-2">
                <div className="font-semibold text-[var(--text-primary)] text-sm">Time</div>
                {DAYS.map(day => (
                  <div 
                    key={day} 
                    className={`font-semibold text-center text-sm ${
                      day === today ? 'text-[var(--primary)]' : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {day}
                  </div>
                ))}
              </div>

              {TIME_SLOTS.map(time => (
                <div key={time} className="grid grid-cols-6 gap-2 mb-2">
                  <div className="flex items-center text-sm text-[var(--text-secondary)] font-medium">
                    {time}
                  </div>
                  {DAYS.map(day => {
                    const schedule = getScheduleForSlot(day, time);
                    return (
                      <div key={`${day}-${time}`}>
                        {schedule ? (
                          <div
                            className="p-2 rounded-lg text-xs h-full"
                            style={{
                              backgroundColor: `${schedule.color}20`,
                              borderLeft: `3px solid ${schedule.color}`
                            }}
                          >
                            <div className="font-semibold text-[var(--text-primary)] mb-1">
                              {schedule.class_name}
                            </div>
                            <div className="text-[var(--text-secondary)] text-xs">
                              {schedule.start_time}-{schedule.end_time}
                            </div>
                            {schedule.room && (
                              <div className="text-[var(--text-secondary)] text-xs mt-1">
                                {schedule.room}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="h-full bg-gray-50 rounded-lg" />
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}