import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, BookOpen, MapPin, Calendar as CalendarIcon, Loader2 } from "lucide-react";
import { format, differenceInDays } from "date-fns";

export default function StudentSchedule() {
  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: schedule = [] } = useQuery({
    queryKey: ['schedule'],
    queryFn: async () => {
      const allSchedule = await base44.entities.Schedule.list();
      return allSchedule.filter(s => 
        !user?.school_id || s.school_id === user.school_id
      );
    },
    initialData: [],
    enabled: !!user,
  });

  const { data: homework = [] } = useQuery({
    queryKey: ['homework'],
    queryFn: async () => {
      const allHomework = await base44.entities.Homework.list('-due_date');
      return allHomework.filter(hw => 
        !user?.school_id || hw.school_id === user.school_id
      );
    },
    initialData: [],
    enabled: !!user,
  });

  const theme = user?.theme || 'dark';
  const backgroundImage = user?.background_image || '';
  const blurBackground = user?.blur_background || false;

  const themeStyles = {
    dark: { bg: '#0a0a0a', card: '#1a1a1a', border: '#3f3f46', text: '#ffffff', textSecondary: '#a1a1aa' },
    medium: { bg: '#27272a', card: '#3f3f46', border: '#52525b', text: '#fafafa', textSecondary: '#d4d4d8' },
    light: { bg: '#f9fafb', card: '#ffffff', border: '#e5e7eb', text: '#111827', textSecondary: '#6b7280' }
  };
  const style = themeStyles[theme];
  const accent = user?.accent_color || '#ef4444';

  const getContrastColor = (hexColor) => {
    if (!hexColor) return '#ffffff';
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '#000000' : '#ffffff';
  };

  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: style.bg }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: accent }} />
      </div>
    );
  }

  // Filter schedule for student's grade and section
  const mySchedule = schedule.filter(s => 
    s.grade === user?.grade && s.class_section === user?.class_section
  );

  // Group schedule by day
  const scheduleByDay = {
    Monday: mySchedule.filter(s => s.day_of_week === 'Monday').sort((a, b) => a.start_time.localeCompare(b.start_time)),
    Tuesday: mySchedule.filter(s => s.day_of_week === 'Tuesday').sort((a, b) => a.start_time.localeCompare(b.start_time)),
    Wednesday: mySchedule.filter(s => s.day_of_week === 'Wednesday').sort((a, b) => a.start_time.localeCompare(b.start_time)),
    Thursday: mySchedule.filter(s => s.day_of_week === 'Thursday').sort((a, b) => a.start_time.localeCompare(b.start_time)),
    Friday: mySchedule.filter(s => s.day_of_week === 'Friday').sort((a, b) => a.start_time.localeCompare(b.start_time))
  };

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  // Get upcoming assignments for a specific subject
  const getUpcomingAssignments = (subject) => {
    const now = new Date();
    const upcoming = homework.filter(hw => 
      hw.class_name === subject && 
      hw.status !== 'completed' &&
      new Date(hw.due_date) >= now
    ).slice(0, 2); // Show max 2 upcoming assignments per class
    
    return upcoming;
  };

  const getDueDateUrgency = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);
    const daysUntil = differenceInDays(due, today);
    
    if (daysUntil <= 2) return 'urgent';
    if (daysUntil <= 5) return 'soon';
    return 'normal';
  };

  const getUrgencyColor = (urgency) => {
    if (urgency === 'urgent') return '#dc2626';
    if (urgency === 'soon') return '#f97316';
    return style.textSecondary;
  };

  // Get today's day name
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  return (
    <div className="min-h-screen p-4 md:p-8 relative overflow-hidden" style={{ backgroundColor: style.bg }}>
      {backgroundImage && (
        <>
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ 
              backgroundImage: `url(${backgroundImage})`,
              filter: blurBackground ? 'blur(8px)' : 'none',
              transform: blurBackground ? 'scale(1.1)' : 'none'
            }}
          />
          <div className="absolute inset-0 bg-black/60" />
        </>
      )}

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2" style={{ color: style.text }}>
            My Schedule
          </h1>
          <p style={{ color: style.textSecondary }}>
            Grade {user?.grade}{user?.class_section} • Week at a glance
          </p>
        </div>

        {mySchedule.length === 0 ? (
          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardContent className="p-12 text-center">
              <CalendarIcon className="w-16 h-16 mx-auto mb-4" style={{ color: style.textSecondary }} />
              <p className="text-lg mb-2" style={{ color: style.text }}>No schedule available</p>
              <p style={{ color: style.textSecondary }}>
                Your teachers haven't set up the class schedule yet
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-5 gap-4">
            {daysOfWeek.map((day) => {
              const isToday = day === today;
              return (
                <Card 
                  key={day} 
                  className="border shadow-xl" 
                  style={{ 
                    backgroundColor: isToday ? style.card : style.card, 
                    borderColor: isToday ? accent : style.border,
                    borderWidth: isToday ? '2px' : '1px'
                  }}
                >
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center justify-between" style={{ color: style.text }}>
                      {day}
                      {isToday && (
                        <Badge style={{ backgroundColor: accent, color: getContrastColor(accent) }}>
                          Today
                        </Badge>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {scheduleByDay[day].length === 0 ? (
                      <p className="text-sm text-center py-4" style={{ color: style.textSecondary }}>
                        No classes
                      </p>
                    ) : (
                      scheduleByDay[day].map((cls) => {
                        const assignments = getUpcomingAssignments(cls.subject);
                        return (
                          <div 
                            key={cls.id} 
                            className="p-3 rounded-lg border transition-all hover:shadow-md" 
                            style={{ 
                              borderColor: style.border, 
                              backgroundColor: theme === 'light' ? '#f9fafb' : style.bg 
                            }}
                          >
                            <div className="space-y-2">
                              <p className="font-semibold text-sm" style={{ color: style.text }}>
                                {cls.subject}
                              </p>
                              
                              <div className="flex items-center gap-1 text-xs" style={{ color: style.textSecondary }}>
                                <Clock className="w-3 h-3" />
                                <span>{cls.start_time} - {cls.end_time}</span>
                              </div>
                              
                              <div className="flex items-center gap-1 text-xs" style={{ color: style.textSecondary }}>
                                <MapPin className="w-3 h-3" />
                                <span>Room {cls.room}</span>
                              </div>

                              {assignments.length > 0 && (
                                <div className="mt-3 pt-2 space-y-1" style={{ borderTop: `1px solid ${style.border}` }}>
                                  <div className="flex items-center gap-1 mb-1">
                                    <BookOpen className="w-3 h-3" style={{ color: accent }} />
                                    <span className="text-xs font-medium" style={{ color: style.text }}>
                                      Due Soon:
                                    </span>
                                  </div>
                                  {assignments.map((hw) => {
                                    const urgency = getDueDateUrgency(hw.due_date);
                                    return (
                                      <div 
                                        key={hw.id} 
                                        className="text-xs p-2 rounded" 
                                        style={{ 
                                          backgroundColor: theme === 'light' ? '#ffffff' : '#00000040',
                                          borderLeft: `2px solid ${getUrgencyColor(urgency)}`
                                        }}
                                      >
                                        <p className="font-medium mb-1" style={{ color: style.text }}>
                                          {hw.title}
                                        </p>
                                        <div className="flex items-center gap-1" style={{ color: getUrgencyColor(urgency) }}>
                                          <CalendarIcon className="w-3 h-3" />
                                          <span>{format(new Date(hw.due_date), 'MMM d')}</span>
                                          {urgency === 'urgent' && <span className="ml-1">⚠️</span>}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}