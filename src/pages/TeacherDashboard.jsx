import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, User, Brain, MessageSquare, Calendar as CalendarIcon, Plus, BookOpen } from "lucide-react";
import StudentProgressView from "../components/teacher/StudentProgressView";
import QuizManager from "../components/teacher/QuizManager";
import AnnouncementManager from "../components/teacher/AnnouncementManager";
import ScheduleManager from "../components/teacher/ScheduleManager";
import { getTranslation } from "@/components/utils/translations";
import { getTheme } from "@/components/utils/theme";

export default function TeacherDashboard() {
  const [activeTab, setActiveTab] = useState("overview");

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
    retry: false,
    staleTime: 0,
  });

  const OWNER_EMAIL = "elias.l.calderoni@gmail.com";
  const isOwner = user?.email === OWNER_EMAIL;

  // STRICT DATA ISOLATION: Block query if user lacks school/grade/class (unless owner)
  const canQueryData = isOwner || (user?.school_id && user?.grade_id && user?.class_id);

  const { data: schedule } = useQuery({
    queryKey: ['schedule', user?.email, user?.school_id],
    queryFn: async () => {
      // Backend-scoped query - teacher's own schedule only
      const filtered = await base44.entities.Schedule.filter({
        teacher_email: user.email,
        school_id: user.school_id
      });
      return filtered;
    },
    initialData: [],
    enabled: canQueryData,
  });

  const { data: announcements } = useQuery({
    queryKey: ['announcements', user?.school_id],
    queryFn: async () => {
      // Backend-scoped query - school announcements only
      const filtered = await base44.entities.Announcement.filter({
        school_id: user.school_id
      });
      return filtered.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    },
    initialData: [],
    enabled: canQueryData,
  });

  const theme = user?.theme || 'dark';
  const backgroundImage = user?.background_image || '';
  const blurBackground = user?.blur_background || false;
  const lang = user?.language || 'en';
  const t = (key) => getTranslation(lang, key);

  const themeTokens = getTheme(theme);
  const style = {
    bg: themeTokens.bgPrimary,
    card: themeTokens.bgCard,
    border: themeTokens.borderPrimary,
    text: themeTokens.textPrimary,
    textSecondary: themeTokens.textSecondary,
    cardHover: themeTokens.bgCardHover
  };
  const accent = user?.accent_color || '#ef4444';

  // Helper function to calculate contrasting text color
  const getContrastColor = (hexColor) => {
    if (!hexColor) return '#ffffff';
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '#000000' : '#ffffff';
  };

  // HARD GATE: Wait for auth and onboarding to complete
  if (userLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: style.bg }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: accent }} />
      </div>
    );
  }

  // HARD GATE: Redirect if onboarding incomplete (skip for owner preview)
  if (!canQueryData && !isOwner) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: style.bg }}>
        <div className="text-center">
          <p style={{ color: style.text }}>{t('fillAllFields')}</p>
        </div>
      </div>
    );
  }

  const mySchedule = schedule.filter(s => s.teacher_email === user?.email);
  const myAnnouncements = announcements.filter(a => a.teacher_email === user?.email);

  // Group schedule by day
  const scheduleByDay = {
    Monday: mySchedule.filter(s => s.day_of_week === 'Monday').sort((a, b) => a.start_time.localeCompare(b.start_time)),
    Tuesday: mySchedule.filter(s => s.day_of_week === 'Tuesday').sort((a, b) => a.start_time.localeCompare(b.start_time)),
    Wednesday: mySchedule.filter(s => s.day_of_week === 'Wednesday').sort((a, b) => a.start_time.localeCompare(b.start_time)),
    Thursday: mySchedule.filter(s => s.day_of_week === 'Thursday').sort((a, b) => a.start_time.localeCompare(b.start_time)),
    Friday: mySchedule.filter(s => s.day_of_week === 'Friday').sort((a, b) => a.start_time.localeCompare(b.start_time))
  };

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const totalClasses = mySchedule.length;

  return (
    <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 relative overflow-hidden" style={{ backgroundColor: style.bg, maxWidth: '100vw' }}>
      {/* Background Image */}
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

      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6 md:space-y-8 relative z-10 w-full">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2" style={{ color: style.text }}>
            {t('teacherDashboard')}
          </h1>
          <p style={{ color: style.textSecondary }}>
            {t('manageAllClasses')}
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="shadow-xl border w-full sm:w-auto flex-wrap h-auto" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <TabsTrigger 
              value="overview" 
              style={{ 
                color: activeTab === 'overview' ? getContrastColor(accent) : style.textSecondary,
                backgroundColor: activeTab === 'overview' ? accent : 'transparent'
              }}
            >
              <CalendarIcon className="w-4 h-4 mr-2" />
              {t('overview')}
            </TabsTrigger>
            <TabsTrigger 
              value="schedule" 
              style={{ 
                color: activeTab === 'schedule' ? getContrastColor(accent) : style.textSecondary,
                backgroundColor: activeTab === 'schedule' ? accent : 'transparent'
              }}
            >
              <CalendarIcon className="w-4 h-4 mr-2" />
              {t('mySchedule')}
            </TabsTrigger>
            <TabsTrigger 
              value="progress" 
              style={{ 
                color: activeTab === 'progress' ? getContrastColor(accent) : style.textSecondary,
                backgroundColor: activeTab === 'progress' ? accent : 'transparent'
              }}
            >
              <User className="w-4 h-4 mr-2" />
              {t('studentProgress')}
            </TabsTrigger>
            <TabsTrigger 
              value="quizzes" 
              style={{ 
                color: activeTab === 'quizzes' ? getContrastColor(accent) : style.textSecondary,
                backgroundColor: activeTab === 'quizzes' ? accent : 'transparent'
              }}
            >
              <Brain className="w-4 h-4 mr-2" />
              {t('quizzes')}
            </TabsTrigger>
            <TabsTrigger 
              value="announcements" 
              style={{ 
                color: activeTab === 'announcements' ? getContrastColor(accent) : style.textSecondary,
                backgroundColor: activeTab === 'announcements' ? accent : 'transparent'
              }}
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              {t('announcements')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
                <CardContent className="p-6">
                  <div className="space-y-2">
                    <p className="text-sm font-medium" style={{ color: style.textSecondary }}>{t('classesThisWeek')}</p>
                    <p className="text-3xl font-semibold" style={{ color: style.text }}>{totalClasses}</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
                <CardContent className="p-6">
                  <div className="space-y-2">
                    <p className="text-sm font-medium" style={{ color: style.textSecondary }}>{t('todaysClasses')}</p>
                    <p className="text-3xl font-semibold text-indigo-400">
                      {scheduleByDay[daysOfWeek[new Date().getDay() - 1]]?.length || 0}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
                <CardContent className="p-6">
                  <div className="space-y-2">
                    <p className="text-sm font-medium" style={{ color: style.textSecondary }}>{t('announcements')}</p>
                    <p className="text-3xl font-semibold text-purple-400">{myAnnouncements.length}</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
                <CardHeader>
                  <CardTitle style={{ color: style.text }}>{t('thisWeeksSchedule')}</CardTitle>
                </CardHeader>
                <CardContent>
                  {totalClasses === 0 ? (
                    <p className="text-center py-8" style={{ color: style.textSecondary }}>{t('noClassesScheduled')}</p>
                  ) : (
                    <div className="space-y-4">
                      {daysOfWeek.slice(0, 3).map((day) => (
                        <div key={day}>
                          <h4 className="font-semibold mb-2" style={{ color: style.text }}>{t(day.toLowerCase())}</h4>
                          {scheduleByDay[day].length === 0 ? (
                            <p className="text-sm" style={{ color: style.textSecondary }}>{t('noClasses')}</p>
                          ) : (
                            <div className="space-y-2">
                              {scheduleByDay[day].map((cls, idx) => (
                                <div key={idx} className="p-3 rounded-lg border" style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}>
                                  <p className="font-medium" style={{ color: style.text }}>{cls.subject}</p>
                                  <p className="text-sm" style={{ color: style.textSecondary }}>
                                    {cls.start_time} - {cls.end_time} • {t('room')} {cls.room}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
                <CardHeader>
                  <CardTitle style={{ color: style.text }}>{t('recentAnnouncements')}</CardTitle>
                </CardHeader>
                <CardContent>
                  {myAnnouncements.length === 0 ? (
                    <p className="text-center py-8" style={{ color: style.textSecondary }}>{t('noAnnouncementsYet')}</p>
                  ) : (
                    <div className="space-y-3">
                      {myAnnouncements.slice(0, 5).map((announcement) => (
                        <div key={announcement.id} className="p-3 rounded-lg border" style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}>
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-medium flex-1" style={{ color: style.text }}>{announcement.title}</p>
                            {announcement.broadcast_type === 'school' && (
                              <span className="text-xs px-2 py-1 rounded bg-purple-900 text-purple-100">
                                {t('schoolWide')}
                              </span>
                            )}
                          </div>
                          <p className="text-sm line-clamp-2 mt-1" style={{ color: style.textSecondary }}>{announcement.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="schedule">
            <ScheduleManager user={user} theme={theme} />
          </TabsContent>

          <TabsContent value="progress">
            <StudentProgressView user={user} theme={theme} />
          </TabsContent>

          <TabsContent value="quizzes">
            <QuizManager user={user} theme={theme} />
          </TabsContent>

          <TabsContent value="announcements">
            <AnnouncementManager user={user} theme={theme} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}