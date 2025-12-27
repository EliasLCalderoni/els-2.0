import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import WelcomeCard from "../components/dashboard/WelcomeCard";
import { format, differenceInDays } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, ChevronDown, ChevronUp, Calendar, BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getTranslation } from "@/components/utils/translations";
import { getTheme, getPriorityStyles } from "@/components/utils/theme";

export default function Dashboard() {
  const [expandedAssignments, setExpandedAssignments] = useState(false);
  const [expandedInProgress, setExpandedInProgress] = useState(false);
  const [assignmentSort, setAssignmentSort] = useState("due_date");
  const [inProgressSort, setInProgressSort] = useState("due_date");

  const queryClient = useQueryClient();

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
    retry: false,
    staleTime: 0,
  });

  // Check if owner (bypass onboarding for preview)
  const OWNER_EMAIL = "elias.l.calderoni@gmail.com";
  const isOwner = user?.email === OWNER_EMAIL;

  // STRICT DATA ISOLATION: Block query if user lacks school/grade/class (unless owner)
  const canQueryData = isOwner || !!(user?.school_id && user?.grade_id && user?.class_id);

  const { data: homework = [] } = useQuery({
    queryKey: ['homework', user?.school_id, user?.grade_id, user?.class_id],
    queryFn: async () => {
      // Backend-scoped query - only returns data for this specific school/grade/class
      const filtered = await base44.entities.Homework.filter({
        school_id: user.school_id,
        grade_id: user.grade_id,
        class_id: user.class_id
      });
      return filtered.sort((a, b) => new Date(a.due_date) - new Date(b.due_date));
    },
    initialData: [],
    enabled: canQueryData,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Homework.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['homework'] });
    },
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

  const getContrastColor = (hexColor) => {
    if (!hexColor) return '#ffffff';
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '#000000' : '#ffffff';
  };

  const getDueDateColor = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);
    const daysUntil = differenceInDays(due, today);
    
    if (daysUntil < 0) return '#dc2626'; // Past due - red
    if (daysUntil <= 2) return '#dc2626'; // Very close - red
    if (daysUntil <= 5) return '#f97316'; // Somewhat close - orange
    return null; // Not close - no special color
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

  const allAssignments = homework.filter(h => h.status !== 'completed');
  const inProgressAssignments = homework.filter(h => h.status === 'in_progress');
  const completedHomework = homework.filter(h => h.status === 'completed');
  const totalHomework = homework.length;
  const completionRate = totalHomework > 0 ? Math.round((completedHomework.length / totalHomework) * 100) : 0;

  const sortAssignments = (assignments, sortBy) => {
    const sorted = [...assignments];
    if (sortBy === 'due_date') {
      sorted.sort((a, b) => new Date(a.due_date) - new Date(b.due_date));
    } else if (sortBy === 'priority') {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      sorted.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    }
    return sorted;
  };

  const sortedAllAssignments = sortAssignments(allAssignments, assignmentSort);
  const sortedInProgress = sortAssignments(inProgressAssignments, inProgressSort);

  const handleStatusChange = (id, newStatus) => {
    updateMutation.mutate({ id, data: { status: newStatus } });
  };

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

      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6 relative z-10 w-full">
        <WelcomeCard user={user} />

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 items-start w-full">
          {/* All Assignments Section */}
          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardContent className="p-0">
              <button
                onClick={() => setExpandedAssignments(!expandedAssignments)}
                className="w-full p-6 flex items-center justify-between hover:opacity-80 transition-opacity"
              >
                <div className="flex items-center gap-3">
                  <BookOpen className="w-6 h-6" style={{ color: accent }} />
                  <div className="text-left">
                    <h2 className="text-xl font-bold" style={{ color: style.text }}>{t('assignments')}</h2>
                    <p className="text-sm" style={{ color: style.textSecondary }}>
                      {allAssignments.length} {t('pending')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {expandedAssignments && (
                    <Select value={assignmentSort} onValueChange={setAssignmentSort}>
                      <SelectTrigger 
                        className="w-32 sm:w-40" 
                        style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="due_date">{t('sortByDueDate')}</SelectItem>
                        <SelectItem value="priority">{t('sortByPriority')}</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                  {expandedAssignments ? (
                    <ChevronUp className="w-6 h-6" style={{ color: style.textSecondary }} />
                  ) : (
                    <ChevronDown className="w-6 h-6" style={{ color: style.textSecondary }} />
                  )}
                </div>
              </button>

              {expandedAssignments && (
                <div className="px-6 pb-6 space-y-2 max-h-[500px] overflow-y-auto">
                  {allAssignments.length === 0 ? (
                    <div className="py-12 text-center">
                      <p style={{ color: style.textSecondary }}>{t('noPendingAssignments')}</p>
                    </div>
                  ) : (
                    sortedAllAssignments.map((hw) => {
                      const dueDateColor = getDueDateColor(hw.due_date);
                      return (
                        <div
                          key={hw.id}
                          className="p-4 rounded-lg border transition-all hover:shadow-md"
                          style={{ 
                            borderColor: dueDateColor || style.border,
                            borderWidth: dueDateColor ? '2px' : '1px',
                            backgroundColor: theme === 'light' ? '#f9fafb' : style.bg
                          }}
                        >
                          <div className="flex items-start justify-between gap-3 mb-2">
                            <div className="flex-1">
                              <h3 className="font-semibold text-base mb-1" style={{ color: style.text }}>
                                {hw.title}
                              </h3>
                              <p className="text-xs" style={{ color: style.textSecondary }}>
                                {hw.class_name}
                              </p>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              <div className="flex items-center gap-1 text-sm" style={{ color: dueDateColor || style.textSecondary }}>
                                <Calendar className="w-4 h-4" />
                                {format(new Date(hw.due_date), 'MMM d')}
                              </div>
                              {hw.status === 'pending' && (
                                <Button
                                  size="sm"
                                  onClick={() => handleStatusChange(hw.id, 'in_progress')}
                                  style={{ 
                                    backgroundColor: accent, 
                                    color: getContrastColor(accent),
                                    fontSize: '0.75rem',
                                    height: '28px',
                                    padding: '0 12px'
                                    }}
                                    >
                                    {t('start')}
                                    </Button>
                              )}
                            </div>
                          </div>
                          {hw.priority === 'high' && (
                            <Badge 
                              className="text-xs mt-1" 
                              style={{ 
                                backgroundColor: getPriorityStyles('high', theme).bg, 
                                color: getPriorityStyles('high', theme).text,
                                borderColor: getPriorityStyles('high', theme).border,
                                borderWidth: '1px'
                              }}
                            >
                              {t('highPriority')}
                            </Badge>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* In Progress Section */}
          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardContent className="p-0">
              <button
                onClick={() => setExpandedInProgress(!expandedInProgress)}
                className="w-full p-6 flex items-center justify-between hover:opacity-80 transition-opacity"
              >
                <div className="flex items-center gap-3">
                  <div 
                    className="w-6 h-6 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: accent }}
                  >
                    <div className="w-3 h-3 rounded-full bg-white"></div>
                  </div>
                  <div className="text-left">
                    <h2 className="text-xl font-bold" style={{ color: style.text }}>{t('inProgress')}</h2>
                    <p className="text-sm" style={{ color: style.textSecondary }}>
                      {inProgressAssignments.length} {t('active')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {expandedInProgress && (
                    <Select value={inProgressSort} onValueChange={setInProgressSort}>
                      <SelectTrigger 
                        className="w-32 sm:w-40" 
                        style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="due_date">{t('sortByDueDate')}</SelectItem>
                        <SelectItem value="priority">{t('sortByPriority')}</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                  {expandedInProgress ? (
                    <ChevronUp className="w-6 h-6" style={{ color: style.textSecondary }} />
                  ) : (
                    <ChevronDown className="w-6 h-6" style={{ color: style.textSecondary }} />
                  )}
                </div>
              </button>

              {expandedInProgress && (
                <div className="px-6 pb-6 space-y-2 max-h-[500px] overflow-y-auto">
                  {inProgressAssignments.length === 0 ? (
                    <div className="py-12 text-center">
                      <p style={{ color: style.textSecondary }}>{t('noAssignmentsInProgress')}</p>
                      <p className="text-sm mt-2" style={{ color: style.textSecondary }}>
                        {t('clickStartToBegin')}
                      </p>
                    </div>
                  ) : (
                    sortedInProgress.map((hw) => {
                      const dueDateColor = getDueDateColor(hw.due_date);
                      return (
                        <div
                          key={hw.id}
                          className="p-4 rounded-lg border transition-all hover:shadow-md"
                          style={{ 
                            borderColor: dueDateColor || style.border,
                            borderWidth: dueDateColor ? '2px' : '1px',
                            backgroundColor: theme === 'light' ? '#f9fafb' : style.bg
                          }}
                        >
                          <div className="flex items-start justify-between gap-3 mb-2">
                            <div className="flex-1">
                              <h3 className="font-semibold text-base mb-1" style={{ color: style.text }}>
                                {hw.title}
                              </h3>
                              <p className="text-xs" style={{ color: style.textSecondary }}>
                                {hw.class_name}
                              </p>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              <div className="flex items-center gap-1 text-sm" style={{ color: dueDateColor || style.textSecondary }}>
                                <Calendar className="w-4 h-4" />
                                {format(new Date(hw.due_date), 'MMM d')}
                              </div>
                              <Button
                                size="sm"
                                onClick={() => handleStatusChange(hw.id, 'completed')}
                                className="bg-green-600 hover:bg-green-700 text-white"
                                style={{
                                  fontSize: '0.75rem',
                                  height: '28px',
                                  padding: '0 12px'
                                  }}
                                  >
                                  {t('complete')}
                                  </Button>
                            </div>
                          </div>
                          {hw.priority === 'high' && (
                            <Badge 
                              className="text-xs mt-1" 
                              style={{ 
                                backgroundColor: getPriorityStyles('high', theme).bg, 
                                color: getPriorityStyles('high', theme).text,
                                borderColor: getPriorityStyles('high', theme).border,
                                borderWidth: '1px'
                              }}
                            >
                              {t('highPriority')}
                            </Badge>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}