import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { User, TrendingUp, Award, MessageSquare } from "lucide-react";
import { toast } from "sonner";

export default function StudentProgressView({ user, theme = 'dark' }) {
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [gradeValue, setGradeValue] = useState("");
  const [feedback, setFeedback] = useState("");
  const queryClient = useQueryClient();

  const themeStyles = {
    dark: { bg: '#0a0a0a', card: '#1a1a1a', border: '#3f3f46', text: '#ffffff', textSecondary: '#a1a1aa' },
    medium: { bg: '#27272a', card: '#3f3f46', border: '#52525b', text: '#fafafa', textSecondary: '#d4d4d8' },
    light: { bg: '#f9fafb', card: '#ffffff', border: '#e5e7eb', text: '#111827', textSecondary: '#6b7280' }
  };
  const style = themeStyles[theme];

  const { data: allUsers } = useQuery({
    queryKey: ['allUsers'],
    queryFn: () => base44.entities.User.list(),
    initialData: [],
  });

  const { data: homework } = useQuery({
    queryKey: ['homework'],
    queryFn: () => base44.entities.Homework.list(),
    initialData: [],
  });

  const { data: progressRecords } = useQuery({
    queryKey: ['studentProgress'],
    queryFn: () => base44.entities.StudentProgress.list(),
    initialData: [],
  });

  const updateProgressMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.StudentProgress.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentProgress'] });
      toast.success("Grade and feedback saved!");
      setSelectedStudent(null);
      setGradeValue("");
      setFeedback("");
    },
  });

  const students = allUsers.filter(u => 
    u.role_type === 'student' && 
    u.grade === user?.grade && 
    u.class_section === user?.class_section
  );

  const myHomework = homework.filter(hw => 
    hw.grade === user?.grade && 
    hw.class_section === user?.class_section
  );

  const getStudentProgress = (studentEmail) => {
    const studentRecords = progressRecords.filter(pr => pr.student_email === studentEmail);
    const completed = studentRecords.filter(pr => pr.status === 'completed').length;
    const total = myHomework.length;
    const avgGrade = studentRecords.length > 0
      ? studentRecords.reduce((sum, pr) => sum + (pr.grade || 0), 0) / studentRecords.length
      : 0;
    
    return {
      completed,
      total,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      avgGrade: Math.round(avgGrade)
    };
  };

  const handleGradeSubmit = (progressRecord) => {
    if (!gradeValue) {
      toast.error("Please enter a grade");
      return;
    }

    updateProgressMutation.mutate({
      id: progressRecord.id,
      data: {
        grade: parseFloat(gradeValue),
        feedback: feedback
      }
    });
  };

  return (
    <div className="space-y-6">
      <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2" style={{ color: style.text }}>
            <Users className="w-5 h-5" />
            Student Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          {students.length === 0 ? (
            <p className="text-center py-8" style={{ color: style.textSecondary }}>
              No students enrolled in your class yet
            </p>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {students.map((student) => {
                const progress = getStudentProgress(student.email);
                return (
                  <div
                    key={student.id}
                    className="p-4 rounded-lg border cursor-pointer hover:opacity-80 transition-all"
                    style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}
                    onClick={() => setSelectedStudent(student)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center">
                          <User className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold" style={{ color: style.text }}>{student.full_name}</h3>
                          <p className="text-sm" style={{ color: style.textSecondary }}>{student.email}</p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-2 rounded" style={{ backgroundColor: style.card }}>
                        <p className="text-xs" style={{ color: style.textSecondary }}>Completion</p>
                        <p className="text-lg font-semibold" style={{ color: style.text }}>{progress.completionRate}%</p>
                      </div>
                      <div className="p-2 rounded" style={{ backgroundColor: style.card }}>
                        <p className="text-xs" style={{ color: style.textSecondary }}>Avg Grade</p>
                        <p className="text-lg font-semibold text-indigo-400">{progress.avgGrade}%</p>
                      </div>
                    </div>

                    {student.learning_style && (
                      <div className="mt-3">
                        <Badge variant="outline" style={{ borderColor: style.border, color: style.textSecondary }}>
                          {student.learning_style.replace('_', ' ')}
                        </Badge>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Student Detail Modal */}
      {selectedStudent && (
        <Dialog open={!!selectedStudent} onOpenChange={() => setSelectedStudent(null)}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <DialogHeader>
              <DialogTitle style={{ color: style.text }}>
                {selectedStudent.full_name}'s Progress
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-lg border" style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}>
                  <TrendingUp className="w-6 h-6 text-indigo-400 mb-2" />
                  <p className="text-sm" style={{ color: style.textSecondary }}>Completion Rate</p>
                  <p className="text-2xl font-semibold" style={{ color: style.text }}>
                    {getStudentProgress(selectedStudent.email).completionRate}%
                  </p>
                </div>
                <div className="p-4 rounded-lg border" style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}>
                  <Award className="w-6 h-6 text-yellow-400 mb-2" />
                  <p className="text-sm" style={{ color: style.textSecondary }}>Average Grade</p>
                  <p className="text-2xl font-semibold" style={{ color: style.text }}>
                    {getStudentProgress(selectedStudent.email).avgGrade}%
                  </p>
                </div>
                <div className="p-4 rounded-lg border" style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}>
                  <MessageSquare className="w-6 h-6 text-green-400 mb-2" />
                  <p className="text-sm" style={{ color: style.textSecondary }}>Assignments</p>
                  <p className="text-2xl font-semibold" style={{ color: style.text }}>
                    {getStudentProgress(selectedStudent.email).completed}/{getStudentProgress(selectedStudent.email).total}
                  </p>
                </div>
              </div>

              {selectedStudent.learning_style && (
                <div className="p-4 rounded-lg border" style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}>
                  <p className="text-sm font-medium mb-2" style={{ color: style.textSecondary }}>Learning Style</p>
                  <p className="capitalize" style={{ color: style.text }}>{selectedStudent.learning_style.replace('_', ' ')} Learner</p>
                </div>
              )}

              {selectedStudent.subjects_of_interest && selectedStudent.subjects_of_interest.length > 0 && (
                <div className="p-4 rounded-lg border" style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}>
                  <p className="text-sm font-medium mb-2" style={{ color: style.textSecondary }}>Subjects of Interest</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedStudent.subjects_of_interest.map((subject, idx) => (
                      <Badge key={idx} style={{ backgroundColor: '#4f46e5', color: 'white' }}>
                        {subject}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="font-semibold mb-3" style={{ color: style.text }}>Assignment History</h3>
                <div className="space-y-3">
                  {progressRecords
                    .filter(pr => pr.student_email === selectedStudent.email)
                    .map((record) => (
                      <div key={record.id} className="p-4 rounded-lg border" style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}>
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h4 className="font-medium" style={{ color: style.text }}>{record.homework_title}</h4>
                            <Badge className={
                              record.status === 'completed' ? 'bg-green-900 text-green-100' :
                              record.status === 'in_progress' ? 'bg-blue-900 text-blue-100' :
                              record.status === 'late' ? 'bg-red-900 text-red-100' :
                              'bg-gray-700 text-gray-300'
                            }>
                              {record.status.replace('_', ' ')}
                            </Badge>
                          </div>
                          {record.grade !== undefined && record.grade !== null && (
                            <div className="text-right">
                              <p className="text-2xl font-semibold text-indigo-400">{record.grade}%</p>
                            </div>
                          )}
                        </div>
                        
                        {record.status === 'completed' && (record.grade === undefined || record.grade === null) && (
                          <div className="mt-3 space-y-3 pt-3 border-t" style={{ borderColor: style.border }}>
                            <div>
                              <Label htmlFor={`grade-${record.id}`} style={{ color: style.text }}>Grade (0-100)</Label>
                              <Input
                                id={`grade-${record.id}`}
                                type="number"
                                min="0"
                                max="100"
                                value={gradeValue}
                                onChange={(e) => setGradeValue(e.target.value)}
                                placeholder="Enter grade"
                                className="mt-1"
                                style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
                              />
                            </div>
                            <div>
                              <Label htmlFor={`feedback-${record.id}`} style={{ color: style.text }}>Feedback (Optional)</Label>
                              <Textarea
                                id={`feedback-${record.id}`}
                                value={feedback}
                                onChange={(e) => setFeedback(e.target.value)}
                                placeholder="Provide feedback for the student"
                                className="mt-1"
                                style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
                              />
                            </div>
                            <Button
                              onClick={() => handleGradeSubmit(record)}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white"
                            >
                              Submit Grade
                            </Button>
                          </div>
                        )}

                        {record.feedback && (
                          <div className="mt-3 p-3 rounded" style={{ backgroundColor: style.card }}>
                            <p className="text-sm font-medium mb-1" style={{ color: style.textSecondary }}>Your Feedback:</p>
                            <p className="text-sm" style={{ color: style.text }}>{record.feedback}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  {progressRecords.filter(pr => pr.student_email === selectedStudent.email).length === 0 && (
                    <p className="text-center py-4" style={{ color: style.textSecondary }}>No assignment history yet</p>
                  )}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}