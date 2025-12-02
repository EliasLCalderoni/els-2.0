import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { User, TrendingUp, Award, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { getTheme, getStatusStyles } from "@/components/utils/theme";

export default function StudentProgressView({ user, theme = 'dark' }) {
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [gradeInput, setGradeInput] = useState("");
  const [feedbackInput, setFeedbackInput] = useState("");
  const queryClient = useQueryClient();

  const themeTokens = getTheme(theme);
  const style = {
    bg: themeTokens.bgPrimary,
    card: themeTokens.bgCard,
    border: themeTokens.borderPrimary,
    text: themeTokens.textPrimary,
    textSecondary: themeTokens.textSecondary,
    cardHover: themeTokens.bgCardHover
  };

  const { data: allUsers } = useQuery({
    queryKey: ['allUsers'],
    queryFn: async () => {
      const users = await base44.entities.User.list();
      return users.filter(u => 
        !user?.school_id || u.school_id === user.school_id
      );
    },
    initialData: [],
    enabled: !!user,
  });

  const { data: homework } = useQuery({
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

  const { data: progressRecords } = useQuery({
    queryKey: ['studentProgress'],
    queryFn: async () => {
      const allProgress = await base44.entities.StudentProgress.list('-created_date');
      return allProgress.filter(p => 
        !user?.school_id || p.school_id === user.school_id
      );
    },
    initialData: [],
    enabled: !!user,
  });

  const updateProgressMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.StudentProgress.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentProgress'] });
      toast.success("Progress updated!");
      setGradeInput("");
      setFeedbackInput("");
    },
  });

  const createProgressMutation = useMutation({
    mutationFn: (data) => base44.entities.StudentProgress.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentProgress'] });
      toast.success("Progress updated!");
    },
  });

  const students = allUsers.filter(u => 
    u.role_type === 'student' && 
    u.grade === user?.grade && 
    u.class_section === user?.class_section
  );

  const myHomework = homework.filter(hw => 
    hw.grade === user?.grade && hw.class_section === user?.class_section
  );

  const getStudentStats = (studentEmail) => {
    const studentProgress = progressRecords.filter(p => p.student_email === studentEmail);
    const completed = studentProgress.filter(p => p.status === 'completed').length;
    const total = myHomework.length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    const gradesArr = studentProgress.filter(p => p.grade != null).map(p => p.grade);
    const avgGrade = gradesArr.length > 0 
      ? Math.round(gradesArr.reduce((sum, g) => sum + g, 0) / gradesArr.length)
      : null;

    return { completed, total, completionRate, avgGrade };
  };

  const getStudentProgress = (studentEmail) => {
    return myHomework.map(hw => {
      const existingProgress = progressRecords.find(p => 
        p.student_email === studentEmail && p.homework_id === hw.id
      );

      return existingProgress || {
        homework_id: hw.id,
        homework_title: hw.title,
        student_email: studentEmail,
        status: 'not_started',
        grade: null,
        feedback: null
      };
    });
  };

  const handleStatusToggle = (progress, student) => {
    const newStatus = progress.status === 'completed' ? 'not_started' : 'completed';
    
    if (progress.id) {
      // Update existing record
      updateProgressMutation.mutate({
        id: progress.id,
        data: { status: newStatus }
      });
    } else {
      // Create new record
      createProgressMutation.mutate({
        student_email: student.email,
        student_name: student.full_name,
        homework_id: progress.homework_id,
        homework_title: progress.homework_title,
        status: newStatus,
        class_grade: user?.grade,
        class_section: user?.class_section,
        school_id: user?.school_id
      });
    }
  };

  const handleGradeSubmit = (progress, student) => {
    if (!gradeInput || isNaN(gradeInput) || gradeInput < 0 || gradeInput > 100) {
      toast.error("Please enter a valid grade (0-100)");
      return;
    }

    if (progress.id) {
      updateProgressMutation.mutate({
        id: progress.id,
        data: { grade: parseFloat(gradeInput), feedback: feedbackInput }
      });
    } else {
      createProgressMutation.mutate({
        student_email: student.email,
        student_name: student.full_name,
        homework_id: progress.homework_id,
        homework_title: progress.homework_title,
        status: 'completed',
        grade: parseFloat(gradeInput),
        feedback: feedbackInput,
        class_grade: user?.grade,
        class_section: user?.class_section,
        school_id: user?.school_id
      });
    }
  };

  return (
    <>
      <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
        <CardHeader>
          <CardTitle style={{ color: style.text }}>Student Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {students.map((student) => {
              const stats = getStudentStats(student.email);
              return (
                <button
                  key={student.id}
                  onClick={() => setSelectedStudent(student)}
                  className="p-4 rounded-lg border-2 border-transparent hover:border-indigo-600 transition-all text-left"
                  style={{ backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0">
                      <User className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold truncate" style={{ color: style.text }}>
                        {student.full_name}
                      </h3>
                      <p className="text-sm truncate" style={{ color: style.textSecondary }}>
                        {student.email}
                      </p>
                      <div className="flex items-center gap-3 mt-2">
                        <div className="flex items-center gap-1">
                          <TrendingUp className="w-4 h-4 text-indigo-400" />
                          <span className="text-sm font-medium" style={{ color: style.text }}>
                            {stats.completionRate}%
                          </span>
                        </div>
                        {stats.avgGrade && (
                          <div className="flex items-center gap-1">
                            <Award className="w-4 h-4 text-yellow-400" />
                            <span className="text-sm font-medium" style={{ color: style.text }}>
                              {stats.avgGrade}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {selectedStudent && (
        <Dialog open={!!selectedStudent} onOpenChange={() => setSelectedStudent(null)}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <DialogHeader>
              <DialogTitle style={{ color: style.text }}>
                {selectedStudent.full_name}'s Progress
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              {getStudentProgress(selectedStudent.email).map((progress, idx) => {
                const hw = myHomework.find(h => h.id === progress.homework_id);
                if (!hw) return null;

                return (
                  <Card key={idx} className="border" style={{ backgroundColor: theme === 'light' ? '#f9fafb' : style.bg, borderColor: style.border }}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h4 className="font-semibold" style={{ color: style.text }}>
                            {hw.title}
                          </h4>
                          <p className="text-sm" style={{ color: style.textSecondary }}>
                            {hw.class_name}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => handleStatusToggle(progress, selectedStudent)}
                          style={{
                            backgroundColor: progress.status === 'completed' 
                              ? themeTokens.success 
                              : themeTokens.bgTertiary,
                            color: progress.status === 'completed' 
                              ? '#ffffff' 
                              : style.text
                          }}
                        >
                          {progress.status === 'completed' ? (
                            <>
                              <CheckCircle2 className="w-4 h-4 mr-1" />
                              Completed
                            </>
                          ) : (
                            <>
                              <XCircle className="w-4 h-4 mr-1" />
                              Not Complete
                            </>
                          )}
                        </Button>
                      </div>

                      {progress.status === 'completed' && (
                        <div className="space-y-3 pt-3 border-t" style={{ borderColor: style.border }}>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <Label className="text-sm" style={{ color: style.text }}>Grade (0-100)</Label>
                              <Input
                                type="number"
                                min="0"
                                max="100"
                                value={gradeInput}
                                onChange={(e) => setGradeInput(e.target.value)}
                                placeholder={progress.grade || "Enter grade"}
                                className="mt-1"
                                style={{ backgroundColor: style.card, borderColor: style.border, color: style.text }}
                              />
                            </div>
                            <div className="flex items-end">
                              <Button
                                size="sm"
                                onClick={() => handleGradeSubmit(progress, selectedStudent)}
                                disabled={updateProgressMutation.isPending || createProgressMutation.isPending}
                                className="w-full"
                                style={{ backgroundColor: themeTokens.info, color: '#ffffff' }}
                              >
                                Save Grade
                              </Button>
                            </div>
                          </div>

                          <div>
                            <Label className="text-sm" style={{ color: style.text }}>Feedback</Label>
                            <Textarea
                              value={feedbackInput}
                              onChange={(e) => setFeedbackInput(e.target.value)}
                              placeholder={progress.feedback || "Add feedback..."}
                              className="mt-1 h-20"
                              style={{ backgroundColor: style.card, borderColor: style.border, color: style.text }}
                            />
                          </div>

                          {progress.grade && (
                            <div className="flex items-center gap-2 p-2 rounded" style={{ backgroundColor: style.card }}>
                              <Award className="w-4 h-4 text-yellow-400" />
                              <span className="text-sm font-medium" style={{ color: style.text }}>
                                Current Grade: {progress.grade}/100
                              </span>
                            </div>
                          )}

                          {progress.feedback && (
                            <div className="p-2 rounded border" style={{ backgroundColor: style.card, borderColor: style.border }}>
                              <p className="text-sm" style={{ color: style.textSecondary }}>
                                Previous Feedback: {progress.feedback}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}