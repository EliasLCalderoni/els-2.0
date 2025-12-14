import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, BookOpen, Calendar, Users, Clock, FileText } from "lucide-react";
import { format } from "date-fns";
import CreateHomeworkModal from "./CreateHomeworkModal";
import { getTranslation } from "@/components/utils/translations";
import { getTheme } from "@/components/utils/theme";

export default function HomeworkTracking({ user, theme }) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedHomework, setSelectedHomework] = useState(null);

  const lang = user?.language || 'en';
  const t = (key) => getTranslation(lang, key);

  const { data: homework = [] } = useQuery({
    queryKey: ['teacher-homework', user?.school_id, user?.id],
    queryFn: async () => {
      if (!user?.school_id || !user?.id) return [];
      const allHomework = await base44.entities.Homework.filter({
        school_id: user.school_id,
        created_by_teacher_id: user.id
      });
      return allHomework.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    },
    initialData: [],
    enabled: !!user?.school_id && !!user?.id,
  });

  const { data: allStudents = [] } = useQuery({
    queryKey: ['students', user?.school_id],
    queryFn: async () => {
      if (!user?.school_id) return [];
      const users = await base44.entities.User.list();
      return users.filter(u => u.school_id === user.school_id && u.role_type === 'student');
    },
    initialData: [],
    enabled: !!user?.school_id,
  });

  const { data: studentProgress = [] } = useQuery({
    queryKey: ['student-progress', user?.school_id],
    queryFn: async () => {
      if (!user?.school_id) return [];
      return await base44.entities.StudentProgress.filter({
        school_id: user.school_id
      });
    },
    initialData: [],
    enabled: !!user?.school_id,
  });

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

  const getContrastColor = (hexColor) => {
    if (!hexColor) return '#ffffff';
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '#000000' : '#ffffff';
  };

  const getHomeworkStats = (homeworkId, gradeId, classId) => {
    const relevantStudents = allStudents.filter(s => 
      s.grade_id === gradeId && s.class_id === classId
    );
    const totalStudents = relevantStudents.length;
    
    const progress = studentProgress.filter(p => p.homework_id === homeworkId);
    const submitted = progress.filter(p => p.status === 'completed').length;
    const late = progress.filter(p => p.status === 'late').length;
    const notStarted = totalStudents - submitted - late;

    return { totalStudents, submitted, late, notStarted };
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return '#22c55e';
      case 'late':
        return '#f97316';
      default:
        return '#6b7280';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: style.text }}>
            {t('homework')}
          </h2>
          <p style={{ color: style.textSecondary }}>
            Manage and track homework assignments
          </p>
        </div>
        <Button
          onClick={() => setShowCreateModal(true)}
          style={{ backgroundColor: accent, color: getContrastColor(accent) }}
        >
          <Plus className="w-5 h-5 mr-2" />
          {t('createHomework')}
        </Button>
      </div>

      {homework.length === 0 ? (
        <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <CardContent className="p-12 text-center">
            <BookOpen className="w-16 h-16 mx-auto mb-4" style={{ color: style.textSecondary }} />
            <p className="text-lg mb-2" style={{ color: style.text }}>No homework assignments yet</p>
            <p style={{ color: style.textSecondary }}>
              Create your first homework assignment to get started
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {homework.map((hw) => {
            const stats = getHomeworkStats(hw.id, hw.grade_id, hw.class_id);
            const isOverdue = new Date(hw.due_date) < new Date();
            
            return (
              <Card 
                key={hw.id} 
                className="border shadow-xl hover:shadow-2xl transition-shadow cursor-pointer"
                style={{ backgroundColor: style.card, borderColor: style.border }}
                onClick={() => setSelectedHomework(hw)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-3">
                      <div>
                        <h3 className="text-xl font-bold mb-1" style={{ color: style.text }}>
                          {hw.title}
                        </h3>
                        <div className="flex items-center gap-3 flex-wrap">
                          <Badge style={{ backgroundColor: `${accent}20`, color: accent, borderColor: accent, borderWidth: '1px' }}>
                            {hw.class_name}
                          </Badge>
                          <span className="text-sm flex items-center gap-1" style={{ color: style.textSecondary }}>
                            <Calendar className="w-4 h-4" />
                            Due: {format(new Date(hw.due_date), 'MMM d, yyyy h:mm a')}
                          </span>
                          {isOverdue && (
                            <Badge className="bg-red-100 text-red-800">Overdue</Badge>
                          )}
                        </div>
                      </div>

                      {hw.description && (
                        <p className="text-sm line-clamp-2" style={{ color: style.textSecondary }}>
                          {hw.description}
                        </p>
                      )}

                      <div className="flex items-center gap-6 pt-2">
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4" style={{ color: style.textSecondary }} />
                          <span className="text-sm font-medium" style={{ color: style.text }}>
                            {stats.totalStudents} students
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#22c55e' }}></div>
                            <span className="text-sm" style={{ color: style.text }}>{stats.submitted}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#f97316' }}></div>
                            <span className="text-sm" style={{ color: style.text }}>{stats.late}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#6b7280' }}></div>
                            <span className="text-sm" style={{ color: style.text }}>{stats.notStarted}</span>
                          </div>
                        </div>

                        {hw.estimated_time && (
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" style={{ color: style.textSecondary }} />
                            <span className="text-sm" style={{ color: style.textSecondary }}>
                              {hw.estimated_time} min
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {hw.file_url && (
                      <FileText className="w-6 h-6 flex-shrink-0" style={{ color: accent }} />
                    )}
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-4 pt-4 border-t" style={{ borderColor: style.border }}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium" style={{ color: style.text }}>
                        Completion Progress
                      </span>
                      <span className="text-sm" style={{ color: style.textSecondary }}>
                        {stats.totalStudents > 0 ? Math.round((stats.submitted / stats.totalStudents) * 100) : 0}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: style.border }}>
                      <div 
                        className="h-full transition-all duration-300"
                        style={{ 
                          width: `${stats.totalStudents > 0 ? (stats.submitted / stats.totalStudents) * 100 : 0}%`,
                          backgroundColor: accent
                        }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <CreateHomeworkModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        user={user}
        theme={theme}
        onSuccess={(newHomework) => {
          // Homework created successfully and will be visible to students immediately
          setSelectedHomework(newHomework);
        }}
      />
    </div>
  );
}