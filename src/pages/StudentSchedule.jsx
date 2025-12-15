import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Clock, BookOpen, MapPin, Calendar as CalendarIcon, Loader2, Plus, Upload, Trash2, Settings, ArrowLeftRight } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { toast } from "sonner";
import { getTranslation } from "@/components/utils/translations";
import { getTheme } from "@/components/utils/theme";

export default function StudentSchedule() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showManageMode, setShowManageMode] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [reverseOrder, setReverseOrder] = useState(false);
  const [newClass, setNewClass] = useState({
    subject: "",
    day_of_week: "Monday",
    start_time: "08:00",
    end_time: "09:00",
    room: ""
  });

  const queryClient = useQueryClient();

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
    retry: false,
    staleTime: 0,
  });

  // STRICT DATA ISOLATION: Block query if user lacks school/grade/class
  const canQueryData = !!(user?.email && user?.school_id && user?.grade_id && user?.class_id);

  const { data: studentSchedule = [] } = useQuery({
    queryKey: ['studentSchedule', user?.email, user?.school_id, user?.grade_id, user?.class_id],
    queryFn: async () => {
      // Backend-scoped query - filter by all isolation fields
      const filtered = await base44.entities.StudentSchedule.filter({
        student_email: user.email,
        school_id: user.school_id,
        grade_id: user.grade_id,
        class_id: user.class_id
      });
      return filtered;
    },
    initialData: [],
    enabled: canQueryData,
  });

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

  const createClassMutation = useMutation({
    mutationFn: (data) => base44.entities.StudentSchedule.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentSchedule', user?.email] });
      toast.success(t('classAdded'));
      setShowAddModal(false);
      setNewClass({ subject: "", day_of_week: "Monday", start_time: "08:00", end_time: "09:00", room: "" });
    },
  });

  const deleteClassMutation = useMutation({
    mutationFn: (id) => base44.entities.StudentSchedule.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentSchedule', user?.email] });
      toast.success(t('classDeleted'));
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

  const handleUploadSchedule = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Analyze this school schedule image and extract ONLY the classes relevant to a student in Grade ${user?.grade}, Class ${user?.class_section}.

IMPORTANT INSTRUCTIONS:
- Look for split groups, class sections (like 10A, 10B, etc.), or tracks (Abitur, Realschulabschluss, etc.)
- ONLY extract classes that match Grade ${user?.grade} AND Class/Section ${user?.class_section}
- If the schedule shows multiple groups or tracks, filter to only the relevant one
- Include the day of the week (Monday through Sunday)
- Extract start time and end time in HH:MM format (24-hour format)
- Include room number if visible
- If a subject is split between groups, only include it if it's for Class ${user?.class_section}
- Be smart about German school systems - understand Abitur, Realschulabschluss, and class sections

Return ONLY classes for Grade ${user?.grade}, Section ${user?.class_section}. Do not include classes for other grades or sections.`,
        file_urls: [file_url],
        response_json_schema: {
          type: "object",
          properties: {
            classes: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  subject: { type: "string" },
                  day_of_week: { type: "string", enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] },
                  start_time: { type: "string" },
                  end_time: { type: "string" },
                  room: { type: "string" }
                }
              }
            }
          }
        }
      });

      if (result.classes && result.classes.length > 0) {
        for (const cls of result.classes) {
          await base44.entities.StudentSchedule.create({
            ...cls,
            student_email: user?.email,
            school_id: user?.school_id,
            grade_id: user?.grade_id,
            class_id: user?.class_id
          });
        }
        queryClient.invalidateQueries({ queryKey: ['studentSchedule', user?.email] });
        toast.success(t('scheduleUploaded'));
      }
      setShowUploadModal(false);
    } catch (error) {
      toast.error(t('uploadFailed'));
    } finally {
      setUploading(false);
    }
  };

  const handleAddClass = () => {
    if (!newClass.subject || !newClass.start_time || !newClass.end_time) {
      toast.error(t('fillAllFields'));
      return;
    }

    createClassMutation.mutate({
      ...newClass,
      student_email: user?.email,
      school_id: user?.school_id,
      grade_id: user?.grade_id,
      class_id: user?.class_id
    });
  };

  // HARD GATE: Wait for auth and onboarding to complete
  if (userLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: style.bg }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: accent }} />
      </div>
    );
  }

  // HARD GATE: Redirect if onboarding incomplete
  if (!canQueryData) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: style.bg }}>
        <div className="text-center">
          <p style={{ color: style.text }}>{t('fillAllFields')}</p>
        </div>
      </div>
    );
  }

  // Use student's own schedule
  const mySchedule = studentSchedule;

  // Group schedule by day
  const scheduleByDay = {
    Monday: mySchedule.filter(s => s.day_of_week === 'Monday').sort((a, b) => a.start_time.localeCompare(b.start_time)),
    Tuesday: mySchedule.filter(s => s.day_of_week === 'Tuesday').sort((a, b) => a.start_time.localeCompare(b.start_time)),
    Wednesday: mySchedule.filter(s => s.day_of_week === 'Wednesday').sort((a, b) => a.start_time.localeCompare(b.start_time)),
    Thursday: mySchedule.filter(s => s.day_of_week === 'Thursday').sort((a, b) => a.start_time.localeCompare(b.start_time)),
    Friday: mySchedule.filter(s => s.day_of_week === 'Friday').sort((a, b) => a.start_time.localeCompare(b.start_time)),
    Saturday: mySchedule.filter(s => s.day_of_week === 'Saturday').sort((a, b) => a.start_time.localeCompare(b.start_time)),
    Sunday: mySchedule.filter(s => s.day_of_week === 'Sunday').sort((a, b) => a.start_time.localeCompare(b.start_time))
  };

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  // Get upcoming assignments for a specific subject
  const getUpcomingAssignments = (subject) => {
    const now = new Date();
    const upcoming = homework.filter(hw => 
      hw.class_name === subject && 
      hw.status !== 'completed' &&
      new Date(hw.due_date) >= now
    ).slice(0, 2);
    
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
    if (urgency === 'urgent') return themeTokens.dangerText;
    if (urgency === 'soon') return themeTokens.warningText;
    return style.textSecondary;
  };

  // Get today's day name
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });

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
        <div className="mb-4 sm:mb-6 md:mb-8 flex flex-col gap-3 sm:gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-2" style={{ color: style.text }}>
              {t('mySchedule')}
            </h1>
            <p style={{ color: style.textSecondary }}>
              {t('grade')} {user?.grade}{user?.class_section} • {t('weekAtAGlance')}
            </p>
          </div>
          <div className="flex gap-2 flex-wrap w-full sm:w-auto">
            <Button
              onClick={() => setReverseOrder(!reverseOrder)}
              variant="outline"
              style={{ borderColor: style.border, color: style.text }}
            >
              <ArrowLeftRight className="w-4 h-4 mr-2" />
              {reverseOrder ? t('monday') + ' → ' + t('sunday') : t('sunday') + ' → ' + t('monday')}
            </Button>
            <Button
              onClick={() => setShowManageMode(!showManageMode)}
              variant="outline"
              style={{ borderColor: style.border, color: style.text }}
            >
              <Settings className="w-4 h-4 mr-2" />
              {t('manageSchedule')}
            </Button>
            <Button
              onClick={() => setShowUploadModal(true)}
              variant="outline"
              style={{ borderColor: style.border, color: style.text }}
            >
              <Upload className="w-4 h-4 mr-2" />
              {t('uploadSchedule')}
            </Button>
            <Button
              onClick={() => setShowAddModal(true)}
              style={{ backgroundColor: accent, color: getContrastColor(accent) }}
            >
              <Plus className="w-4 h-4 mr-2" />
              {t('addClass')}
            </Button>
          </div>
        </div>

        {mySchedule.length === 0 ? (
          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardContent className="p-12 text-center">
              <CalendarIcon className="w-16 h-16 mx-auto mb-4" style={{ color: style.textSecondary }} />
              <p className="text-lg mb-2" style={{ color: style.text }}>{t('noScheduleAvailable')}</p>
              <p className="mb-6" style={{ color: style.textSecondary }}>
                {t('teachersHaventSetUp')}
              </p>
              <div className="flex justify-center gap-3">
                <Button
                  onClick={() => setShowUploadModal(true)}
                  variant="outline"
                  style={{ borderColor: style.border, color: style.text }}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  {t('uploadSchedule')}
                </Button>
                <Button
                  onClick={() => setShowAddModal(true)}
                  style={{ backgroundColor: accent, color: getContrastColor(accent) }}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  {t('addClass')}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-7 gap-3 sm:gap-4 w-full">
            {(reverseOrder ? [...daysOfWeek].reverse() : daysOfWeek).map((day) => {
              const isToday = day === today;
              return (
                <Card 
                  key={day} 
                  className="border shadow-xl" 
                  style={{ 
                    backgroundColor: style.card, 
                    borderColor: isToday ? accent : style.border,
                    borderWidth: isToday ? '2px' : '1px'
                  }}
                >
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center justify-between" style={{ color: style.text }}>
                      {t(day.toLowerCase())}
                      {isToday && (
                        <Badge style={{ backgroundColor: accent, color: getContrastColor(accent) }}>
                          {t('today')}
                        </Badge>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {scheduleByDay[day].length === 0 ? (
                      <p className="text-sm text-center py-4" style={{ color: style.textSecondary }}>
                        {t('noClasses')}
                      </p>
                    ) : (
                      scheduleByDay[day].map((cls) => {
                        const assignments = getUpcomingAssignments(cls.subject);
                        return (
                          <div 
                            key={cls.id} 
                            className="p-3 rounded-lg border transition-all hover:shadow-md relative group" 
                            style={{ 
                              borderColor: style.border, 
                              backgroundColor: theme === 'light' ? '#f9fafb' : style.bg 
                            }}
                          >
                            {showManageMode && (
                              <button
                                onClick={() => deleteClassMutation.mutate(cls.id)}
                                className="absolute -top-2 -right-2 p-1 rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                            <div className="space-y-2">
                              <p className="font-semibold text-sm" style={{ color: style.text }}>
                                {cls.subject}
                              </p>
                              
                              <div className="flex items-center gap-1 text-xs" style={{ color: style.textSecondary }}>
                                <Clock className="w-3 h-3" />
                                <span>{cls.start_time} - {cls.end_time}</span>
                              </div>
                              
                              {cls.room && (
                                <div className="flex items-center gap-1 text-xs" style={{ color: style.textSecondary }}>
                                  <MapPin className="w-3 h-3" />
                                  <span>{t('room')} {cls.room}</span>
                                </div>
                              )}

                              {assignments.length > 0 && (
                                <div className="mt-3 pt-2 space-y-1" style={{ borderTop: `1px solid ${style.border}` }}>
                                  <div className="flex items-center gap-1 mb-1">
                                    <BookOpen className="w-3 h-3" style={{ color: accent }} />
                                    <span className="text-xs font-medium" style={{ color: style.text }}>
                                      {t('dueSoon')}:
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

      {/* Add Class Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent style={{ backgroundColor: style.card, borderColor: style.border }}>
          <DialogHeader>
            <DialogTitle style={{ color: style.text }}>{t('addClass')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label style={{ color: style.text }}>{t('subject')}</Label>
              <Input
                value={newClass.subject}
                onChange={(e) => setNewClass({ ...newClass, subject: e.target.value })}
                placeholder={t('subject')}
                style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
              />
            </div>
            <div className="space-y-2">
              <Label style={{ color: style.text }}>{t('dayOfWeek')}</Label>
              <Select value={newClass.day_of_week} onValueChange={(v) => setNewClass({ ...newClass, day_of_week: v })}>
                <SelectTrigger style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent style={{ backgroundColor: style.card, borderColor: style.border, color: style.text }}>
                  <SelectItem value="Monday">{t('monday')}</SelectItem>
                  <SelectItem value="Tuesday">{t('tuesday')}</SelectItem>
                  <SelectItem value="Wednesday">{t('wednesday')}</SelectItem>
                  <SelectItem value="Thursday">{t('thursday')}</SelectItem>
                  <SelectItem value="Friday">{t('friday')}</SelectItem>
                  <SelectItem value="Saturday">{t('saturday')}</SelectItem>
                  <SelectItem value="Sunday">{t('sunday')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label style={{ color: style.text }}>{t('startTime')}</Label>
                <Input
                  type="time"
                  value={newClass.start_time}
                  onChange={(e) => setNewClass({ ...newClass, start_time: e.target.value })}
                  style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
                />
              </div>
              <div className="space-y-2">
                <Label style={{ color: style.text }}>{t('endTime')}</Label>
                <Input
                  type="time"
                  value={newClass.end_time}
                  onChange={(e) => setNewClass({ ...newClass, end_time: e.target.value })}
                  style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label style={{ color: style.text }}>{t('room')}</Label>
              <Input
                value={newClass.room}
                onChange={(e) => setNewClass({ ...newClass, room: e.target.value })}
                placeholder={t('room')}
                style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddModal(false)}>{t('cancel')}</Button>
            <Button 
              onClick={handleAddClass}
              disabled={createClassMutation.isPending}
              style={{ backgroundColor: accent, color: getContrastColor(accent) }}
            >
              {createClassMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {t('add')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Upload Schedule Modal */}
      <Dialog open={showUploadModal} onOpenChange={setShowUploadModal}>
        <DialogContent style={{ backgroundColor: style.card, borderColor: style.border }}>
          <DialogHeader>
            <DialogTitle style={{ color: style.text }}>{t('uploadSchedule')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p style={{ color: style.textSecondary }}>{t('uploadScheduleImage')}</p>
            <div className="border-2 border-dashed rounded-lg p-8 text-center" style={{ borderColor: style.border }}>
              <Upload className="w-12 h-12 mx-auto mb-4" style={{ color: style.textSecondary }} />
              <Input
                type="file"
                accept="image/*"
                onChange={handleUploadSchedule}
                disabled={uploading}
                className="max-w-xs mx-auto"
                style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
              />
              {uploading && (
                <div className="mt-4 flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" style={{ color: accent }} />
                  <span style={{ color: style.textSecondary }}>{t('analyzing')}</span>
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}