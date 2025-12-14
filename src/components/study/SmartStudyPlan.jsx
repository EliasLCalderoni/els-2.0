import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, Calendar, Clock, BookOpen, Sparkles } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { toast } from "sonner";
import { getTheme } from "@/components/utils/theme";

export default function SmartStudyPlan({ user, theme, onBack }) {
  const [generating, setGenerating] = useState(false);
  const [studyPlan, setStudyPlan] = useState(null);

  const { data: homework = [] } = useQuery({
    queryKey: ['homework', user?.school_id, user?.grade_id, user?.class_id],
    queryFn: async () => {
      if (!user?.school_id || !user?.grade_id || !user?.class_id) return [];
      return await base44.entities.Homework.filter({
        school_id: user.school_id,
        grade_id: user.grade_id,
        class_id: user.class_id,
        status: { $ne: 'completed' }
      });
    },
    initialData: [],
    enabled: !!user?.school_id,
  });

  const { data: schedule = [] } = useQuery({
    queryKey: ['student-schedule', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      return await base44.entities.StudentSchedule.filter({
        student_email: user.email
      });
    },
    initialData: [],
    enabled: !!user?.email,
  });

  const themeTokens = getTheme(theme);
  const style = {
    bg: themeTokens.bgPrimary,
    card: themeTokens.bgCard,
    border: themeTokens.borderPrimary,
    text: themeTokens.textPrimary,
    textSecondary: themeTokens.textSecondary,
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

  const generateStudyPlan = async () => {
    if (homework.length === 0) {
      toast.error("No pending homework to plan for");
      return;
    }

    setGenerating(true);
    try {
      const homeworkSummary = homework.map(hw => ({
        title: hw.title,
        subject: hw.class_name,
        dueDate: hw.due_date,
        priority: hw.priority,
        estimatedTime: hw.estimated_time || 30
      }));

      const scheduleSummary = schedule.map(s => ({
        day: s.day_of_week,
        subject: s.subject,
        startTime: s.start_time,
        endTime: s.end_time
      }));

      const prompt = `You are a study planning assistant. Based on the student's homework and class schedule, create a smart study plan.

Homework to complete:
${JSON.stringify(homeworkSummary, null, 2)}

Weekly class schedule:
${JSON.stringify(scheduleSummary, null, 2)}

Create a study plan with specific recommendations for:
1. When to study each assignment (day and time slots)
2. How long to spend on each assignment
3. Tips for managing time effectively
4. Breaks and rest periods

Return your plan as a JSON object with a 'recommendations' array. Each recommendation should have: day, timeSlot, assignment, duration, and tip.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            recommendations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  day: { type: "string" },
                  timeSlot: { type: "string" },
                  assignment: { type: "string" },
                  duration: { type: "string" },
                  tip: { type: "string" }
                }
              }
            }
          }
        }
      });

      setStudyPlan(result);
      toast.success("Study plan generated!");
    } catch (error) {
      toast.error("Failed to generate study plan");
    } finally {
      setGenerating(false);
    }
  };

  if (generating) {
    return (
      <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
        <CardContent className="p-12 text-center">
          <Loader2 className="w-16 h-16 mx-auto mb-4 animate-spin" style={{ color: accent }} />
          <p className="text-lg" style={{ color: style.text }}>Creating your study plan...</p>
          <p className="text-sm mt-2" style={{ color: style.textSecondary }}>
            AI is analyzing your schedule and homework
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={onBack} style={{ color: style.textSecondary }}>
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Study Partner
      </Button>

      {!studyPlan ? (
        <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-3" style={{ color: style.text }}>
              <Calendar className="w-6 h-6" style={{ color: accent }} />
              Smart Study Plan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p style={{ color: style.textSecondary }}>
              Let AI analyze your homework deadlines and class schedule to create a personalized study plan.
            </p>

            <div className="space-y-3">
              <div className="flex items-center gap-3 p-4 rounded-lg border" style={{ borderColor: style.border, backgroundColor: style.bg }}>
                <BookOpen className="w-5 h-5" style={{ color: accent }} />
                <div>
                  <p className="font-medium" style={{ color: style.text }}>
                    {homework.length} Pending Assignment{homework.length !== 1 ? 's' : ''}
                  </p>
                  <p className="text-sm" style={{ color: style.textSecondary }}>
                    We'll help you schedule time for each one
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 rounded-lg border" style={{ borderColor: style.border, backgroundColor: style.bg }}>
                <Calendar className="w-5 h-5" style={{ color: accent }} />
                <div>
                  <p className="font-medium" style={{ color: style.text }}>
                    {schedule.length} Class{schedule.length !== 1 ? 'es' : ''} This Week
                  </p>
                  <p className="text-sm" style={{ color: style.textSecondary }}>
                    We'll work around your class schedule
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg" style={{ backgroundColor: `${accent}10`, borderLeft: `4px solid ${accent}` }}>
              <p className="text-sm" style={{ color: style.text }}>
                <strong>Note:</strong> This is a suggestion only. You can adjust or ignore any recommendations. 
                Your homework and schedule data will not be modified.
              </p>
            </div>

            <Button
              onClick={generateStudyPlan}
              disabled={homework.length === 0}
              className="w-full"
              style={{ backgroundColor: accent, color: getContrastColor(accent) }}
            >
              <Sparkles className="w-5 h-5 mr-2" />
              Generate Study Plan
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardHeader className="border-b" style={{ borderColor: style.border }}>
              <div className="flex items-center justify-between">
                <CardTitle style={{ color: style.text }}>Your Study Plan</CardTitle>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setStudyPlan(null)}
                >
                  Generate New Plan
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              {studyPlan.recommendations?.map((rec, index) => (
                <div 
                  key={index}
                  className="p-4 rounded-lg border"
                  style={{ borderColor: style.border, backgroundColor: style.bg }}
                >
                  <div className="flex items-start gap-4">
                    <div 
                      className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: `${accent}20` }}
                    >
                      <Clock className="w-6 h-6" style={{ color: accent }} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-medium" style={{ color: style.text }}>
                          {rec.day}
                        </span>
                        <span className="text-sm px-2 py-1 rounded" style={{ backgroundColor: `${accent}20`, color: accent }}>
                          {rec.timeSlot}
                        </span>
                      </div>
                      <p className="font-semibold mb-1" style={{ color: style.text }}>
                        {rec.assignment}
                      </p>
                      <p className="text-sm mb-2" style={{ color: style.textSecondary }}>
                        Suggested duration: {rec.duration}
                      </p>
                      {rec.tip && (
                        <p className="text-sm p-3 rounded-lg" style={{ backgroundColor: style.card, color: style.textSecondary }}>
                          💡 {rec.tip}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardContent className="p-6">
              <p className="text-sm" style={{ color: style.textSecondary }}>
                Remember: This is just a suggestion to help you stay organized. Feel free to adjust times 
                and durations based on what works best for you. Your actual homework and schedule remain unchanged.
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}