import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Users, ClipboardList, Brain, MessageSquare, Plus } from "lucide-react";
import StudentProgressView from "../components/teacher/StudentProgressView";
import QuizManager from "../components/teacher/QuizManager";
import AnnouncementManager from "../components/teacher/AnnouncementManager";

export default function TeacherDashboard() {
  const [activeTab, setActiveTab] = useState("overview");

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: homework } = useQuery({
    queryKey: ['homework'],
    queryFn: () => base44.entities.Homework.list('-due_date'),
    initialData: [],
    enabled: !!user,
  });

  const { data: quizzes } = useQuery({
    queryKey: ['quizzes'],
    queryFn: () => base44.entities.Quiz.list('-created_date'),
    initialData: [],
    enabled: !!user,
  });

  const { data: announcements } = useQuery({
    queryKey: ['announcements'],
    queryFn: () => base44.entities.Announcement.list('-created_date'),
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

  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: style.bg }}>
        <Loader2 className="w-8 h-8 animate-spin text-red-500" />
      </div>
    );
  }

  const myHomework = homework.filter(hw => hw.grade === user?.grade && hw.class_section === user?.class_section);
  const myQuizzes = quizzes.filter(q => q.grade === user?.grade && q.class_section === user?.class_section);
  const myAnnouncements = announcements.filter(a => a.grade === user?.grade && a.class_section === user?.class_section);

  return (
    <div className="min-h-screen p-6 md:p-8 relative overflow-hidden" style={{ backgroundColor: style.bg }}>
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

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        <div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: style.text }}>
            Teacher Dashboard
          </h1>
          <p style={{ color: style.textSecondary }}>
            Grade {user?.grade}, Class {user?.class_section}
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="shadow-xl border" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <TabsTrigger value="overview" className="data-[state=active]:bg-red-900 data-[state=active]:text-white" style={{ color: style.textSecondary }}>
              <ClipboardList className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="progress" className="data-[state=active]:bg-red-900 data-[state=active]:text-white" style={{ color: style.textSecondary }}>
              <Users className="w-4 h-4 mr-2" />
              Student Progress
            </TabsTrigger>
            <TabsTrigger value="quizzes" className="data-[state=active]:bg-red-900 data-[state=active]:text-white" style={{ color: style.textSecondary }}>
              <Brain className="w-4 h-4 mr-2" />
              Quizzes
            </TabsTrigger>
            <TabsTrigger value="announcements" className="data-[state=active]:bg-red-900 data-[state=active]:text-white" style={{ color: style.textSecondary }}>
              <MessageSquare className="w-4 h-4 mr-2" />
              Announcements
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
                <CardContent className="p-6">
                  <div className="space-y-2">
                    <p className="text-sm font-medium" style={{ color: style.textSecondary }}>Active Assignments</p>
                    <p className="text-3xl font-semibold" style={{ color: style.text }}>{myHomework.length}</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
                <CardContent className="p-6">
                  <div className="space-y-2">
                    <p className="text-sm font-medium" style={{ color: style.textSecondary }}>Active Quizzes</p>
                    <p className="text-3xl font-semibold text-indigo-400">{myQuizzes.filter(q => q.status === 'published').length}</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
                <CardContent className="p-6">
                  <div className="space-y-2">
                    <p className="text-sm font-medium" style={{ color: style.textSecondary }}>Announcements</p>
                    <p className="text-3xl font-semibold text-purple-400">{myAnnouncements.length}</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
                <CardHeader>
                  <CardTitle style={{ color: style.text }}>Recent Assignments</CardTitle>
                </CardHeader>
                <CardContent>
                  {myHomework.length === 0 ? (
                    <p className="text-center py-8" style={{ color: style.textSecondary }}>No assignments yet</p>
                  ) : (
                    <div className="space-y-3">
                      {myHomework.slice(0, 5).map((hw) => (
                        <div key={hw.id} className="p-3 rounded-lg border" style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}>
                          <p className="font-medium" style={{ color: style.text }}>{hw.title}</p>
                          <p className="text-sm" style={{ color: style.textSecondary }}>{hw.class_name}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
                <CardHeader>
                  <CardTitle style={{ color: style.text }}>Recent Announcements</CardTitle>
                </CardHeader>
                <CardContent>
                  {myAnnouncements.length === 0 ? (
                    <p className="text-center py-8" style={{ color: style.textSecondary }}>No announcements yet</p>
                  ) : (
                    <div className="space-y-3">
                      {myAnnouncements.slice(0, 5).map((announcement) => (
                        <div key={announcement.id} className="p-3 rounded-lg border" style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}>
                          <p className="font-medium" style={{ color: style.text }}>{announcement.title}</p>
                          <p className="text-sm line-clamp-2" style={{ color: style.textSecondary }}>{announcement.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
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