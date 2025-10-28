import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Users, 
  BookOpen, 
  FileText, 
  Award, 
  TrendingUp,
  Edit,
  Save,
  X,
  CheckCircle,
  Clock
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export default function StudentProgress() {
  const [activeTab, setActiveTab] = useState("homework");
  const [selectedStudent, setSelectedStudent] = useState("all");
  const [gradingItem, setGradingItem] = useState(null);
  const [gradeValue, setGradeValue] = useState("");
  const [totalPoints, setTotalPoints] = useState("");
  
  const queryClient = useQueryClient();

  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list(),
    initialData: [],
  });

  const { data: homework } = useQuery({
    queryKey: ['homework'],
    queryFn: () => base44.entities.Homework.list('-updated_date'),
    initialData: [],
  });

  const { data: tests } = useQuery({
    queryKey: ['tests'],
    queryFn: () => base44.entities.Test.list('-updated_date'),
    initialData: [],
  });

  const { data: attempts } = useQuery({
    queryKey: ['attempts'],
    queryFn: () => base44.entities.ActivityAttempt.list('-completed_at'),
    initialData: [],
  });

  const updateTestMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Test.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tests'] });
      setGradingItem(null);
      setGradeValue("");
      setTotalPoints("");
      toast.success("Grade saved successfully!");
    },
  });

  const updateHomeworkMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Homework.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['homework'] });
      setGradingItem(null);
      toast.success("Homework updated!");
    },
  });

  const students = users.filter(u => u.role !== 'admin');

  const getStudentHomework = () => {
    if (selectedStudent === "all") return homework;
    return homework.filter(h => !h.assigned_to || h.assigned_to === selectedStudent);
  };

  const getStudentTests = () => {
    if (selectedStudent === "all") return tests;
    return tests.filter(t => !t.assigned_to || t.assigned_to === selectedStudent);
  };

  const getStudentAttempts = () => {
    if (selectedStudent === "all") return attempts;
    return attempts.filter(a => a.created_by === selectedStudent);
  };

  const handleGrade = (item, type) => {
    setGradingItem({ ...item, type });
    setGradeValue(item.grade || "");
    setTotalPoints(item.total_points || "");
  };

  const handleSaveGrade = () => {
    if (!gradingItem) return;

    const grade = parseFloat(gradeValue);
    const total = parseFloat(totalPoints);

    if (isNaN(grade) || isNaN(total)) {
      toast.error("Please enter valid numbers");
      return;
    }

    if (gradingItem.type === "test") {
      updateTestMutation.mutate({
        id: gradingItem.id,
        data: {
          grade: grade,
          total_points: total,
          status: "completed"
        }
      });
    }
  };

  const getGermanGrade = (percentage) => {
    if (percentage >= 95) return "1+";
    if (percentage >= 90) return "1";
    if (percentage >= 85) return "1-";
    if (percentage >= 80) return "2+";
    if (percentage >= 75) return "2";
    if (percentage >= 70) return "2-";
    if (percentage >= 65) return "3+";
    if (percentage >= 60) return "3";
    if (percentage >= 55) return "3-";
    if (percentage >= 50) return "4+";
    if (percentage >= 45) return "4";
    if (percentage >= 40) return "4-";
    if (percentage >= 35) return "5+";
    if (percentage >= 30) return "5";
    if (percentage >= 25) return "5-";
    return "6";
  };

  const getGradeColor = (percentage) => {
    if (percentage >= 80) return "text-green-600 bg-green-50 border-green-200";
    if (percentage >= 60) return "text-blue-600 bg-blue-50 border-blue-200";
    if (percentage >= 50) return "text-yellow-600 bg-yellow-50 border-yellow-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  return (
    <div className="min-h-screen bg-[var(--background)] p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Users className="w-8 h-8 text-[var(--primary)]" />
              <h1 className="text-3xl font-bold text-[var(--text-primary)]">
                Student Progress & Grading
              </h1>
            </div>
            <p className="text-[var(--text-secondary)]">
              Monitor and grade student work
            </p>
          </div>

          <Select value={selectedStudent} onValueChange={setSelectedStudent}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="Filter by student" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Students</SelectItem>
              {students.map(student => (
                <SelectItem key={student.email} value={student.email}>
                  {student.full_name || student.email}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-white shadow-sm mb-6">
            <TabsTrigger value="homework">
              <BookOpen className="w-4 h-4 mr-2" />
              Homework
            </TabsTrigger>
            <TabsTrigger value="tests">
              <FileText className="w-4 h-4 mr-2" />
              Tests
            </TabsTrigger>
            <TabsTrigger value="activities">
              <Award className="w-4 h-4 mr-2" />
              Activities
            </TabsTrigger>
            <TabsTrigger value="overview">
              <TrendingUp className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
          </TabsList>

          {/* HOMEWORK TAB */}
          <TabsContent value="homework">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Homework Submissions</CardTitle>
              </CardHeader>
              <CardContent>
                {getStudentHomework().length === 0 ? (
                  <p className="text-center text-[var(--text-secondary)] py-8">
                    No homework assignments found
                  </p>
                ) : (
                  <div className="space-y-3">
                    {getStudentHomework().map(hw => (
                      <div key={hw.id} className="p-4 rounded-xl border border-[var(--border)] hover:shadow-md transition-all">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-[var(--text-primary)] mb-1">
                              {hw.title}
                            </h3>
                            <p className="text-sm text-[var(--text-secondary)] mb-2">
                              {hw.class_name} • Due: {format(new Date(hw.due_date), 'MMM d, yyyy')}
                            </p>
                            {hw.assigned_to && (
                              <p className="text-xs text-[var(--text-secondary)]">
                                Assigned to: {users.find(u => u.email === hw.assigned_to)?.full_name || hw.assigned_to}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={
                              hw.status === 'completed' ? 'bg-green-100 text-green-800' :
                              hw.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                              'bg-gray-100 text-gray-800'
                            }>
                              {hw.status.replace('_', ' ')}
                            </Badge>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateHomeworkMutation.mutate({ 
                                id: hw.id, 
                                data: { status: hw.status === 'completed' ? 'pending' : 'completed' }
                              })}
                            >
                              {hw.status === 'completed' ? (
                                <><X className="w-4 h-4 mr-1" /> Unmark</>
                              ) : (
                                <><CheckCircle className="w-4 h-4 mr-1" /> Complete</>
                              )}
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TESTS TAB */}
          <TabsContent value="tests">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Test Grading</CardTitle>
              </CardHeader>
              <CardContent>
                {getStudentTests().length === 0 ? (
                  <p className="text-center text-[var(--text-secondary)] py-8">
                    No tests found
                  </p>
                ) : (
                  <div className="space-y-3">
                    {getStudentTests().map(test => {
                      const percentage = test.grade && test.total_points ? 
                        (test.grade / test.total_points) * 100 : null;
                      const isGrading = gradingItem?.id === test.id;

                      return (
                        <div key={test.id} className="p-4 rounded-xl border border-[var(--border)] hover:shadow-md transition-all">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <h3 className="font-semibold text-[var(--text-primary)] mb-1">
                                {test.title}
                              </h3>
                              <p className="text-sm text-[var(--text-secondary)] mb-2">
                                {test.class_name} • {format(new Date(test.date), 'MMM d, yyyy')} • {test.type}
                              </p>
                              {test.assigned_to && (
                                <p className="text-xs text-[var(--text-secondary)]">
                                  Student: {users.find(u => u.email === test.assigned_to)?.full_name || test.assigned_to}
                                </p>
                              )}
                            </div>
                            <Badge className={
                              test.status === 'completed' ? 'bg-green-100 text-green-800' :
                              'bg-yellow-100 text-yellow-800'
                            }>
                              {test.status}
                            </Badge>
                          </div>

                          {isGrading ? (
                            <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <Label>Points Earned</Label>
                                  <Input
                                    type="number"
                                    value={gradeValue}
                                    onChange={(e) => setGradeValue(e.target.value)}
                                    placeholder="85"
                                  />
                                </div>
                                <div>
                                  <Label>Total Points</Label>
                                  <Input
                                    type="number"
                                    value={totalPoints}
                                    onChange={(e) => setTotalPoints(e.target.value)}
                                    placeholder="100"
                                  />
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button 
                                  onClick={handleSaveGrade}
                                  className="bg-[var(--success)] hover:bg-[var(--success)]/90"
                                  disabled={updateTestMutation.isPending}
                                >
                                  <Save className="w-4 h-4 mr-2" />
                                  Save Grade
                                </Button>
                                <Button 
                                  variant="outline"
                                  onClick={() => setGradingItem(null)}
                                >
                                  <X className="w-4 h-4 mr-2" />
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between">
                              {percentage !== null ? (
                                <div className="flex items-center gap-3">
                                  <Badge className={getGradeColor(percentage)}>
                                    Grade: {getGermanGrade(percentage)}
                                  </Badge>
                                  <span className="text-sm font-semibold text-[var(--text-primary)]">
                                    {test.grade}/{test.total_points} ({percentage.toFixed(1)}%)
                                  </span>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                                  <Clock className="w-4 h-4" />
                                  <span className="text-sm">Not graded yet</span>
                                </div>
                              )}
                              <Button
                                size="sm"
                                onClick={() => handleGrade(test, 'test')}
                              >
                                <Edit className="w-4 h-4 mr-2" />
                                {percentage !== null ? 'Edit Grade' : 'Add Grade'}
                              </Button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ACTIVITIES TAB */}
          <TabsContent value="activities">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Activity Attempts</CardTitle>
              </CardHeader>
              <CardContent>
                {getStudentAttempts().length === 0 ? (
                  <p className="text-center text-[var(--text-secondary)] py-8">
                    No activity attempts found
                  </p>
                ) : (
                  <div className="space-y-3">
                    {getStudentAttempts().map(attempt => {
                      const percentage = (attempt.score / attempt.max_score) * 100;
                      return (
                        <div key={attempt.id} className="p-4 rounded-xl border border-[var(--border)]">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <h3 className="font-semibold text-[var(--text-primary)] mb-1">
                                {attempt.activity_title}
                              </h3>
                              <p className="text-sm text-[var(--text-secondary)] mb-2">
                                {attempt.student_name} • {format(new Date(attempt.completed_at), 'MMM d, yyyy h:mm a')}
                              </p>
                              {attempt.time_taken && (
                                <p className="text-xs text-[var(--text-secondary)]">
                                  Time: {Math.floor(attempt.time_taken / 60)}m {attempt.time_taken % 60}s
                                </p>
                              )}
                            </div>
                            <Badge className={getGradeColor(percentage)}>
                              {getGermanGrade(percentage)}
                            </Badge>
                          </div>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-[var(--text-secondary)]">Score:</span>
                              <span className="font-semibold text-[var(--text-primary)]">
                                {attempt.score}/{attempt.max_score} ({percentage.toFixed(1)}%)
                              </span>
                            </div>
                            <Progress value={percentage} className="h-2" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* OVERVIEW TAB */}
          <TabsContent value="overview">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {students.map(student => {
                const studentTests = tests.filter(t => 
                  t.status === 'completed' && 
                  t.grade !== undefined &&
                  (!t.assigned_to || t.assigned_to === student.email)
                );
                
                const studentHomework = homework.filter(h => 
                  !h.assigned_to || h.assigned_to === student.email
                );
                
                const completedHomework = studentHomework.filter(h => h.status === 'completed').length;
                const totalHomework = studentHomework.length;
                
                const avgGrade = studentTests.length > 0 ?
                  studentTests.reduce((sum, t) => sum + (t.grade / t.total_points) * 100, 0) / studentTests.length : 0;

                return (
                  <Card key={student.email} className="border-0 shadow-lg hover:shadow-xl transition-all">
                    <CardContent className="p-6">
                      <h3 className="font-bold text-lg text-[var(--text-primary)] mb-4">
                        {student.full_name || student.email}
                      </h3>
                      
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-[var(--text-secondary)]">Homework Progress</span>
                            <span className="font-semibold">{completedHomework}/{totalHomework}</span>
                          </div>
                          <Progress value={totalHomework > 0 ? (completedHomework / totalHomework) * 100 : 0} className="h-2" />
                        </div>

                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-[var(--text-secondary)]">Average Grade</span>
                            <Badge className={getGradeColor(avgGrade)}>
                              {studentTests.length > 0 ? getGermanGrade(avgGrade) : 'N/A'}
                            </Badge>
                          </div>
                          {studentTests.length > 0 && (
                            <Progress value={avgGrade} className="h-2" />
                          )}
                        </div>

                        <div className="pt-3 border-t border-[var(--border)]">
                          <div className="grid grid-cols-2 gap-3 text-center">
                            <div>
                              <div className="text-2xl font-bold text-[var(--primary)]">{studentTests.length}</div>
                              <div className="text-xs text-[var(--text-secondary)]">Tests</div>
                            </div>
                            <div>
                              <div className="text-2xl font-bold text-[var(--accent)]">{totalHomework}</div>
                              <div className="text-xs text-[var(--text-secondary)]">Homework</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}