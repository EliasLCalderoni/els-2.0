import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Plus, Trash2, Calendar as CalendarIcon, Brain, Edit } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export default function QuizManager({ user, theme = 'dark' }) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subject, setSubject] = useState("");
  const [dueDate, setDueDate] = useState(null);
  const [timeLimit, setTimeLimit] = useState(30);
  const [questions, setQuestions] = useState([]);
  const queryClient = useQueryClient();

  const themeStyles = {
    dark: { bg: '#0a0a0a', card: '#1a1a1a', border: '#3f3f46', text: '#ffffff', textSecondary: '#a1a1aa' },
    medium: { bg: '#27272a', card: '#3f3f46', border: '#52525b', text: '#fafafa', textSecondary: '#d4d4d8' },
    light: { bg: '#f9fafb', card: '#ffffff', border: '#e5e7eb', text: '#111827', textSecondary: '#6b7280' }
  };
  const style = themeStyles[theme];

  const { data: quizzes } = useQuery({
    queryKey: ['quizzes'],
    queryFn: async () => {
      const allQuizzes = await base44.entities.Quiz.list('-created_date');
      return allQuizzes.filter(q => 
        !user?.school_id || q.school_id === user.school_id
      );
    },
    initialData: [],
    enabled: !!user,
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Quiz.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quizzes'] });
      toast.success("Quiz created successfully!");
      handleCloseModal();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Quiz.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quizzes'] });
      toast.success("Quiz updated successfully!");
      handleCloseModal();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Quiz.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quizzes'] });
      toast.success("Quiz deleted!");
    },
  });

  const myQuizzes = quizzes.filter(q => q.grade === user?.grade && q.class_section === user?.class_section);

  const addQuestion = () => {
    setQuestions([...questions, {
      id: `q${Date.now()}`,
      question: "",
      type: "multiple_choice",
      options: ["", "", "", ""],
      correct_answer: "",
      points: 1
    }]);
  };

  const updateQuestion = (index, field, value) => {
    const updated = [...questions];
    updated[index][field] = value;
    setQuestions(updated);
  };

  const updateQuestionOption = (qIndex, optIndex, value) => {
    const updated = [...questions];
    updated[qIndex].options[optIndex] = value;
    setQuestions(updated);
  };

  const removeQuestion = (index) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (!title || !subject || !dueDate || questions.length === 0) {
      toast.error("Please fill in all required fields and add at least one question");
      return;
    }

    const totalPoints = questions.reduce((sum, q) => sum + (q.points || 1), 0);
    const quizData = {
      title,
      description,
      subject,
      grade: user?.grade,
      class_section: user?.class_section,
      questions,
      total_points: totalPoints,
      time_limit: timeLimit,
      due_date: format(dueDate, 'yyyy-MM-dd'),
      status: 'draft',
      school_id: user?.school_id
    };

    if (editingQuiz) {
      updateMutation.mutate({ id: editingQuiz.id, data: quizData });
    } else {
      createMutation.mutate(quizData);
    }
  };

  const handlePublish = (quizId) => {
    updateMutation.mutate({ id: quizId, data: { status: 'published' } });
  };

  const handleCloseModal = () => {
    setShowCreateModal(false);
    setEditingQuiz(null);
    setTitle("");
    setDescription("");
    setSubject("");
    setDueDate(null);
    setTimeLimit(30);
    setQuestions([]);
  };

  const handleEdit = (quiz) => {
    setEditingQuiz(quiz);
    setTitle(quiz.title);
    setDescription(quiz.description || "");
    setSubject(quiz.subject);
    setDueDate(new Date(quiz.due_date));
    setTimeLimit(quiz.time_limit || 30);
    setQuestions(quiz.questions || []);
    setShowCreateModal(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold" style={{ color: style.text }}>Quiz Management</h2>
        <Button
          onClick={() => setShowCreateModal(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white"
        >
          <Plus className="w-5 h-5 mr-2" />
          Create Quiz
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {myQuizzes.map((quiz) => (
          <Card key={quiz.id} className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-1" style={{ color: style.text }}>{quiz.title}</h3>
                  <p className="text-sm mb-2" style={{ color: style.textSecondary }}>{quiz.subject}</p>
                  <div className="flex flex-wrap gap-2">
                    <Badge className={
                      quiz.status === 'published' ? 'bg-green-700 text-green-100 border-green-600' :
                      quiz.status === 'closed' ? 'bg-red-800 text-red-100 border-red-700' :
                      'bg-yellow-700 text-yellow-100 border-yellow-600'
                    }>
                      {quiz.status}
                    </Badge>
                    <Badge variant="outline" className="text-white border-zinc-600">
                      {quiz.questions?.length || 0} questions
                    </Badge>
                    <Badge variant="outline" className="text-white border-zinc-600">
                      {quiz.total_points} pts
                    </Badge>
                  </div>
                </div>
              </div>

              {quiz.description && (
                <p className="text-sm mb-3 line-clamp-2" style={{ color: style.textSecondary }}>{quiz.description}</p>
              )}

              <div className="flex items-center gap-2 text-sm mb-4" style={{ color: style.textSecondary }}>
                <CalendarIcon className="w-4 h-4" />
                Due {format(new Date(quiz.due_date), 'MMM d, yyyy')}
              </div>

              <div className="flex gap-2">
                {quiz.status === 'draft' && (
                  <Button
                    size="sm"
                    onClick={() => handlePublish(quiz.id)}
                    className="bg-green-700 hover:bg-green-600 text-white"
                  >
                    Publish
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleEdit(quiz)}
                  className="border-zinc-600 text-white hover:bg-zinc-700"
                >
                  <Edit className="w-4 h-4 mr-1" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => {
                    if (confirm(`Delete "${quiz.title}"?`)) {
                      deleteMutation.mutate(quiz.id);
                    }
                  }}
                  className="bg-red-900 hover:bg-red-800 text-white"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {myQuizzes.length === 0 && (
          <Card className="border shadow-xl md:col-span-2" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardContent className="p-12 text-center">
              <Brain className="w-16 h-16 mx-auto mb-4" style={{ color: style.textSecondary }} />
              <p className="text-lg" style={{ color: style.text }}>No quizzes created yet</p>
              <p style={{ color: style.textSecondary }}>Create your first quiz to assess student knowledge</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Create/Edit Quiz Modal */}
      <Dialog open={showCreateModal} onOpenChange={handleCloseModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <DialogHeader>
            <DialogTitle style={{ color: style.text }}>
              {editingQuiz ? 'Edit Quiz' : 'Create New Quiz'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label style={{ color: style.text }}>Quiz Title *</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Chapter 5 Quiz"
                  className="mt-1"
                  style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
                />
              </div>
              <div>
                <Label style={{ color: style.text }}>Subject *</Label>
                <Input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Mathematics"
                  className="mt-1"
                  style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
                />
              </div>
            </div>

            <div>
              <Label style={{ color: style.text }}>Description</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description of the quiz"
                className="mt-1"
                style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label style={{ color: style.text }}>Time Limit (minutes)</Label>
                <Input
                  type="number"
                  value={timeLimit}
                  onChange={(e) => setTimeLimit(parseInt(e.target.value))}
                  className="mt-1"
                  style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
                />
              </div>
              <div>
                <Label style={{ color: style.text }}>Due Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full mt-1 justify-start"
                      style={{ backgroundColor: style.bg, borderColor: style.border, color: dueDate ? style.text : style.textSecondary }}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dueDate ? format(dueDate, 'PPP') : 'Select date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent>
                    <Calendar mode="single" selected={dueDate} onSelect={setDueDate} />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <Label className="text-lg font-semibold" style={{ color: style.text }}>Questions</Label>
                <Button
                  size="sm"
                  onClick={addQuestion}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Question
                </Button>
              </div>

              <div className="space-y-4">
                {questions.map((q, qIndex) => (
                  <div key={q.id} className="p-4 rounded-lg border" style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}>
                    <div className="flex items-start justify-between mb-3">
                      <Label style={{ color: style.text }}>Question {qIndex + 1}</Label>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeQuestion(qIndex)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>

                    <Input
                      value={q.question}
                      onChange={(e) => updateQuestion(qIndex, 'question', e.target.value)}
                      placeholder="Enter your question"
                      className="mb-3"
                      style={{ backgroundColor: style.card, borderColor: style.border, color: style.text }}
                    />

                    <div className="grid md:grid-cols-2 gap-3 mb-3">
                      <div>
                        <Label className="text-sm" style={{ color: style.textSecondary }}>Type</Label>
                        <Select
                          value={q.type}
                          onValueChange={(value) => updateQuestion(qIndex, 'type', value)}
                        >
                          <SelectTrigger style={{ backgroundColor: style.card, borderColor: style.border, color: style.text }}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                            <SelectItem value="true_false">True/False</SelectItem>
                            <SelectItem value="short_answer">Short Answer</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-sm" style={{ color: style.textSecondary }}>Points</Label>
                        <Input
                          type="number"
                          value={q.points}
                          onChange={(e) => updateQuestion(qIndex, 'points', parseInt(e.target.value))}
                          style={{ backgroundColor: style.card, borderColor: style.border, color: style.text }}
                        />
                      </div>
                    </div>

                    {q.type === 'multiple_choice' && (
                      <div className="space-y-2">
                        <Label className="text-sm" style={{ color: style.textSecondary }}>Options</Label>
                        {q.options.map((opt, optIndex) => (
                          <Input
                            key={optIndex}
                            value={opt}
                            onChange={(e) => updateQuestionOption(qIndex, optIndex, e.target.value)}
                            placeholder={`Option ${optIndex + 1}`}
                            style={{ backgroundColor: style.card, borderColor: style.border, color: style.text }}
                          />
                        ))}
                      </div>
                    )}

                    <div className="mt-3">
                      <Label className="text-sm" style={{ color: style.textSecondary }}>Correct Answer</Label>
                      <Input
                        value={q.correct_answer}
                        onChange={(e) => updateQuestion(qIndex, 'correct_answer', e.target.value)}
                        placeholder="Enter correct answer"
                        className="mt-1"
                        style={{ backgroundColor: style.card, borderColor: style.border, color: style.text }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t" style={{ borderColor: style.border }}>
              <Button variant="outline" onClick={handleCloseModal}>
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={createMutation.isPending || updateMutation.isPending}
                className="bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                {editingQuiz ? 'Update Quiz' : 'Create Quiz'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}