import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronDown, ChevronUp, Calendar, CheckCircle2, TrendingUp } from "lucide-react";
import { format, differenceInDays, subWeeks, subMonths } from "date-fns";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { getTranslation } from "@/components/utils/translations";
import { getTheme, getPriorityStyles, getStatusStyles, getStreakStyles } from "@/components/utils/theme";

export default function Homework() {
  const [activeTab, setActiveTab] = useState("homework");
  const [expandedPending, setExpandedPending] = useState(false);
  const [expandedInProgress, setExpandedInProgress] = useState(false);
  const [expandedCompleted, setExpandedCompleted] = useState(false);
  const [pendingSort, setPendingSort] = useState("due_date");
  const [inProgressSort, setInProgressSort] = useState("due_date");
  const [completedSort, setCompletedSort] = useState("due_date");
  
  // Performance filters
  const [timeFrame, setTimeFrame] = useState("month");
  const [performanceScope, setPerformanceScope] = useState("overall");

  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
    retry: false,
    staleTime: 0,
  });

  // STRICT DATA ISOLATION: Block query if user lacks school/grade/class
  const canQueryData = !!(user?.school_id && user?.grade_id && user?.class_id);

  const { data: homework = [], isLoading } = useQuery({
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
    
    if (daysUntil < 0) return '#dc2626';
    if (daysUntil <= 2) return '#dc2626';
    if (daysUntil <= 5) return '#f97316';
    return null;
  };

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

  const handleStatusChange = (id, newStatus) => {
    updateMutation.mutate({ id, data: { status: newStatus } });
  };

  // Filter homework based on time frame
  const getFilteredHomework = () => {
    const now = new Date();
    let startDate;
    
    if (timeFrame === 'week') {
      startDate = subWeeks(now, 1);
    } else if (timeFrame === 'month') {
      startDate = subMonths(now, 1);
    } else {
      // School year - assuming September 1st
      const currentYear = now.getFullYear();
      const schoolYearStart = now.getMonth() >= 8 ? 
        new Date(currentYear, 8, 1) : 
        new Date(currentYear - 1, 8, 1);
      startDate = schoolYearStart;
    }

    let filtered = homework.filter(hw => new Date(hw.due_date) >= startDate);
    
    if (performanceScope !== 'overall') {
      filtered = filtered.filter(hw => hw.class_name === performanceScope);
    }
    
    return filtered;
  };

  // Calculate performance metrics
  const calculatePerformance = () => {
    const filtered = getFilteredHomework();
    const completed = filtered.filter(hw => hw.status === 'completed');
    
    const completedOnTime = completed.filter(hw => {
      const completedDate = new Date(hw.updated_date);
      const dueDate = new Date(hw.due_date);
      return completedDate <= dueDate;
    }).length;
    
    const completedLate = completed.filter(hw => {
      const completedDate = new Date(hw.updated_date);
      const dueDate = new Date(hw.due_date);
      return completedDate > dueDate;
    }).length;
    
    const notCompleted = filtered.filter(hw => {
      const dueDate = new Date(hw.due_date);
      const now = new Date();
      return hw.status !== 'completed' && dueDate < now;
    }).length;

    const total = completedOnTime + completedLate + notCompleted;
    
    return {
      completedOnTime,
      completedLate,
      notCompleted,
      total,
      completedOnTimePercent: total > 0 ? Math.round((completedOnTime / total) * 100) : 0,
      completedLatePercent: total > 0 ? Math.round((completedLate / total) * 100) : 0,
      notCompletedPercent: total > 0 ? Math.round((notCompleted / total) * 100) : 0
    };
  };

  // Calculate streak
  const calculateStreak = () => {
    const completedHomework = homework
      .filter(hw => hw.status === 'completed')
      .sort((a, b) => new Date(b.updated_date) - new Date(a.updated_date));
    
    let streak = 0;
    for (const hw of completedHomework) {
      const completedDate = new Date(hw.updated_date);
      const dueDate = new Date(hw.due_date);
      if (completedDate <= dueDate) {
        streak++;
      } else {
        break;
      }
    }
    
    return streak;
  };

  const getFlameEmoji = (streak) => {
    if (streak === 0) return '🔥';
    if (streak < 3) return '🔥';
    if (streak < 5) return '🔥🔥';
    if (streak < 10) return '🔥🔥🔥';
    if (streak < 20) return '🔥🔥🔥🔥';
    return '🔥🔥🔥🔥🔥';
  };

  const getFlameColor = (streak) => {
    return getStreakStyles(streak, theme).text;
  };

  const pendingAssignments = homework.filter(h => h.status === 'pending');
  const inProgressAssignments = homework.filter(h => h.status === 'in_progress');
  const completedAssignments = homework.filter(h => h.status === 'completed');

  const sortedPending = sortAssignments(pendingAssignments, pendingSort);
  const sortedInProgress = sortAssignments(inProgressAssignments, inProgressSort);
  const sortedCompleted = sortAssignments(completedAssignments, completedSort);

  const performance = calculatePerformance();
  const streak = calculateStreak();

  const pieData = [
    { name: t('completedOnTime'), value: performance.completedOnTime, color: '#22c55e' },
    { name: t('completedLate'), value: performance.completedLate, color: '#f97316' },
    { name: t('notCompleted'), value: performance.notCompleted, color: '#dc2626' }
  ].filter(item => item.value > 0);

  const uniqueClasses = [...new Set(homework.map(hw => hw.class_name))];

  const renderAssignmentCard = (hw, showAction = true, actionType = 'start') => {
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
            {showAction && actionType === 'start' && (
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
                Start
              </Button>
            )}
            {showAction && actionType === 'complete' && (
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
                Complete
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
        {hw.status === 'completed' && (
          <div className="flex items-center gap-1 mt-2 text-xs text-green-500">
            <CheckCircle2 className="w-3 h-3" />
            {t('completed')}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 relative overflow-hidden" style={{ backgroundColor: style.bg, maxWidth: '100vw' }}>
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

      <div className="max-w-7xl mx-auto relative z-10 w-full">
        <div className="mb-4 sm:mb-6 md:mb-8">
          <h1 className="text-3xl font-bold mb-2" style={{ color: style.text }}>
            {t('homeworkAndPerformance')}
          </h1>
          <p style={{ color: style.textSecondary }}>
            {t('trackYourAssignments')}
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="shadow-xl border mb-4 sm:mb-6 w-full sm:w-auto" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <TabsTrigger 
              value="homework" 
              style={{ 
                color: activeTab === 'homework' ? getContrastColor(accent) : style.textSecondary,
                backgroundColor: activeTab === 'homework' ? accent : 'transparent'
              }}
            >
              {t('homework')}
            </TabsTrigger>
            <TabsTrigger 
              value="performance" 
              style={{ 
                color: activeTab === 'performance' ? getContrastColor(accent) : style.textSecondary,
                backgroundColor: activeTab === 'performance' ? accent : 'transparent'
              }}
            >
              {t('performance')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="homework" className="space-y-4">
            {/* Pending Assignments */}
            <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
              <CardContent className="p-0">
                <button
                  onClick={() => setExpandedPending(!expandedPending)}
                  className="w-full p-6 flex items-center justify-between hover:opacity-80 transition-opacity"
                >
                  <div className="text-left">
                    <h2 className="text-xl font-bold mb-1" style={{ color: style.text }}>{t('assignments')}</h2>
                    <p className="text-sm" style={{ color: style.textSecondary }}>
                      {pendingAssignments.length} {t('pending')}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {expandedPending && (
                      <Select value={pendingSort} onValueChange={setPendingSort}>
                        <SelectTrigger 
                          className="w-32 sm:w-40" 
                          style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="due_date">Sort by Due Date</SelectItem>
                          <SelectItem value="priority">Sort by Priority</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                    {expandedPending ? (
                      <ChevronUp className="w-6 h-6" style={{ color: style.textSecondary }} />
                    ) : (
                      <ChevronDown className="w-6 h-6" style={{ color: style.textSecondary }} />
                    )}
                  </div>
                </button>

                {expandedPending && (
                  <div className="px-6 pb-6 space-y-2 max-h-[500px] overflow-y-auto">
                    {pendingAssignments.length === 0 ? (
                      <div className="py-12 text-center">
                        <p style={{ color: style.textSecondary }}>No pending assignments! 🎉</p>
                      </div>
                    ) : (
                      sortedPending.map(hw => renderAssignmentCard(hw, true, 'start'))
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* In Progress Assignments */}
            <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
              <CardContent className="p-0">
                <button
                  onClick={() => setExpandedInProgress(!expandedInProgress)}
                  className="w-full p-6 flex items-center justify-between hover:opacity-80 transition-opacity"
                >
                  <div className="text-left">
                    <h2 className="text-xl font-bold mb-1" style={{ color: style.text }}>{t('inProgress')}</h2>
                    <p className="text-sm" style={{ color: style.textSecondary }}>
                      {inProgressAssignments.length} {t('active')}
                    </p>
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
                          <SelectItem value="due_date">Sort by Due Date</SelectItem>
                          <SelectItem value="priority">Sort by Priority</SelectItem>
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
                        <p style={{ color: style.textSecondary }}>No assignments in progress</p>
                      </div>
                    ) : (
                      sortedInProgress.map(hw => renderAssignmentCard(hw, true, 'complete'))
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Completed Assignments */}
            <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
              <CardContent className="p-0">
                <button
                  onClick={() => setExpandedCompleted(!expandedCompleted)}
                  className="w-full p-6 flex items-center justify-between hover:opacity-80 transition-opacity"
                >
                  <div className="text-left">
                    <h2 className="text-xl font-bold mb-1" style={{ color: style.text }}>{t('completed')}</h2>
                    <p className="text-sm" style={{ color: style.textSecondary }}>
                      {completedAssignments.length} {t('finished')}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {expandedCompleted && (
                      <Select value={completedSort} onValueChange={setCompletedSort}>
                        <SelectTrigger 
                          className="w-32 sm:w-40" 
                          style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="due_date">Sort by Due Date</SelectItem>
                          <SelectItem value="priority">Sort by Priority</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                    {expandedCompleted ? (
                      <ChevronUp className="w-6 h-6" style={{ color: style.textSecondary }} />
                    ) : (
                      <ChevronDown className="w-6 h-6" style={{ color: style.textSecondary }} />
                    )}
                  </div>
                </button>

                {expandedCompleted && (
                  <div className="px-6 pb-6 space-y-2 max-h-[500px] overflow-y-auto">
                    {completedAssignments.length === 0 ? (
                      <div className="py-12 text-center">
                        <p style={{ color: style.textSecondary }}>No completed assignments yet</p>
                      </div>
                    ) : (
                      sortedCompleted.map(hw => renderAssignmentCard(hw, false))
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance" className="space-y-6">
            {/* Filters */}
            <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
              <CardContent className="p-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block" style={{ color: style.text }}>
                      {t('timeFrame')}
                    </label>
                    <Select value={timeFrame} onValueChange={setTimeFrame}>
                      <SelectTrigger style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent style={{ backgroundColor: style.card, borderColor: style.border, color: style.text }}>
                        <SelectItem value="week">{t('pastWeek')}</SelectItem>
                        <SelectItem value="month">{t('pastMonth')}</SelectItem>
                        <SelectItem value="year">{t('schoolYear')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block" style={{ color: style.text }}>
                      {t('scope')}
                    </label>
                    <Select value={performanceScope} onValueChange={setPerformanceScope}>
                      <SelectTrigger style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent style={{ backgroundColor: style.card, borderColor: style.border, color: style.text }}>
                        <SelectItem value="overall">{t('overall')}</SelectItem>
                        {uniqueClasses.map(className => (
                          <SelectItem key={className} value={className}>{className}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Streak Card */}
            <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
              <CardContent className="p-8 text-center">
                <div className="mb-4">
                  <div className="text-6xl mb-2">{getFlameEmoji(streak)}</div>
                  <div className="text-5xl font-bold mb-2" style={{ color: getFlameColor(streak) }}>
                    {streak}
                  </div>
                  <p className="text-lg font-semibold" style={{ color: style.text }}>
                    {t('assignmentStreak')}
                  </p>
                  <p className="text-sm mt-1" style={{ color: style.textSecondary }}>
                    {t('consecutiveAssignments')}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Performance Chart */}
            <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
              <CardContent className="p-6">
                <h2 className="text-xl font-bold mb-6" style={{ color: style.text }}>
                  {t('completionAnalysis')}
                </h2>

                {performance.total === 0 ? (
                  <div className="py-12 text-center">
                    <TrendingUp className="w-16 h-16 mx-auto mb-4" style={{ color: style.textSecondary }} />
                    <p className="text-lg" style={{ color: style.text }}>{t('noDataAvailable')}</p>
                    <p className="text-sm mt-2" style={{ color: style.textSecondary }}>
                      {t('completeSomeAssignments')}
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="h-64 sm:h-80 w-full overflow-hidden">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                            outerRadius={100}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {pieData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: style.card, 
                              borderColor: style.border,
                              color: style.text 
                            }} 
                          />
                          <Legend 
                            wrapperStyle={{ color: style.text }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mt-6 sm:mt-8">
                      <div className="text-center p-4 rounded-lg" style={{ backgroundColor: getStatusStyles('completed', theme).bg }}>
                        <div className="text-3xl font-bold mb-1" style={{ color: getStatusStyles('completed', theme).text }}>
                          {performance.completedOnTimePercent}%
                        </div>
                        <p className="text-sm" style={{ color: style.textSecondary }}>
                          {t('onTime')}
                        </p>
                        <p className="text-xs mt-1" style={{ color: style.textSecondary }}>
                          {performance.completedOnTime} {t('assignments_lower')}
                        </p>
                      </div>

                      <div className="text-center p-4 rounded-lg" style={{ backgroundColor: themeTokens.warningBg }}>
                        <div className="text-3xl font-bold mb-1" style={{ color: themeTokens.warningText }}>
                          {performance.completedLatePercent}%
                        </div>
                        <p className="text-sm" style={{ color: style.textSecondary }}>
                          {t('late')}
                        </p>
                        <p className="text-xs mt-1" style={{ color: style.textSecondary }}>
                          {performance.completedLate} {t('assignments_lower')}
                        </p>
                      </div>

                      <div className="text-center p-4 rounded-lg" style={{ backgroundColor: themeTokens.dangerBg }}>
                        <div className="text-3xl font-bold mb-1" style={{ color: themeTokens.dangerText }}>
                          {performance.notCompletedPercent}%
                        </div>
                        <p className="text-sm" style={{ color: style.textSecondary }}>
                          {t('notCompleted')}
                        </p>
                        <p className="text-xs mt-1" style={{ color: style.textSecondary }}>
                          {performance.notCompleted} {t('assignments_lower')}
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}