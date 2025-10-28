import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  BookOpen, 
  FileText, 
  Gamepad2, 
  Calendar,
  Upload, 
  Plus,
  Trash2,
  Sparkles,
  Scan,
  FileUp,
  Loader2,
  Paperclip
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

export default function TeacherDashboard() {
  const [activeTab, setActiveTab] = useState("homework");
  const [uploadingFile, setUploadingFile] = useState(false);
  const [extractingFile, setExtractingFile] = useState(false);
  const queryClient = useQueryClient();

  // Fetch all data
  const { data: homework } = useQuery({
    queryKey: ['homework'],
    queryFn: () => base44.entities.Homework.list('-due_date'),
    initialData: [],
  });

  const { data: tests } = useQuery({
    queryKey: ['tests'],
    queryFn: () => base44.entities.Test.list('-date'),
    initialData: [],
  });

  const { data: activities } = useQuery({
    queryKey: ['activities'],
    queryFn: () => base44.entities.Activity.list(),
    initialData: [],
  });

  const { data: schedules } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => base44.entities.Schedule.list(),
    initialData: [],
  });

  // Form states
  const [homeworkForm, setHomeworkForm] = useState({
    title: "", description: "", content_text: "", class_name: "",
    due_date: "", priority: "medium", assigned_to: "", file_url: ""
  });

  const [testForm, setTestForm] = useState({
    title: "", class_name: "", date: "", type: "test",
    topics: "", total_points: "", assigned_to: "", file_url: ""
  });

  const [scheduleForm, setScheduleForm] = useState({
    class_name: "", day_of_week: "Monday", start_time: "",
    end_time: "", room: "", teacher: "", color: "#4F46E5"
  });

  // Mutations
  const createHomeworkMutation = useMutation({
    mutationFn: (data) => base44.entities.Homework.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['homework'] });
      setHomeworkForm({ title: "", description: "", content_text: "", class_name: "", due_date: "", priority: "medium", assigned_to: "", file_url: "" });
      toast.success("Homework created successfully!");
    },
  });

  const deleteHomeworkMutation = useMutation({
    mutationFn: (id) => base44.entities.Homework.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['homework'] });
      toast.success("Homework deleted");
    },
  });

  const createTestMutation = useMutation({
    mutationFn: (data) => base44.entities.Test.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tests'] });
      setTestForm({ title: "", class_name: "", date: "", type: "test", topics: "", total_points: "", assigned_to: "", file_url: "" });
      toast.success("Test created successfully!");
    },
  });

  const deleteTestMutation = useMutation({
    mutationFn: (id) => base44.entities.Test.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tests'] });
      toast.success("Test deleted");
    },
  });

  const createScheduleMutation = useMutation({
    mutationFn: (data) => base44.entities.Schedule.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
      setScheduleForm({ class_name: "", day_of_week: "Monday", start_time: "", end_time: "", room: "", teacher: "", color: "#4F46E5" });
      toast.success("Schedule entry created!");
    },
  });

  const deleteScheduleMutation = useMutation({
    mutationFn: (id) => base44.entities.Schedule.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
      toast.success("Schedule entry deleted");
    },
  });

  const generateActivityMutation = useMutation({
    mutationFn: async (homeworkId) => {
      const hw = homework.find(h => h.id === homeworkId);
      if (!hw?.content_text) throw new Error("No content available");

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `Generate 5 multiple choice questions from this content:

${hw.content_text}

Subject: ${hw.class_name}
Difficulty: medium

Return JSON: {"questions": [{"question": "...", "options": ["..."], "correct_answer": 0, "points": 10}]}`,
        response_json_schema: {
          type: "object",
          properties: {
            questions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  question: { type: "string" },
                  options: { type: "array", items: { type: "string" } },
                  correct_answer: { type: "number" },
                  points: { type: "number" }
                }
              }
            }
          }
        }
      });

      return await base44.entities.Activity.create({
        title: `${hw.title} Practice`,
        description: `Practice questions for ${hw.title}`,
        subject: hw.class_name,
        difficulty: "medium",
        homework_id: hw.id,
        questions: response.questions,
        time_limit: 150
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      toast.success("Activity generated!");
    },
  });

  const deleteActivityMutation = useMutation({
    mutationFn: (id) => base44.entities.Activity.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      toast.success("Activity deleted");
    },
  });

  // Simple file upload (just attach to form)
  const handleSimpleFileUpload = async (e, formType) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingFile(true);
    try {
      toast.info("Uploading file...");
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      
      if (formType === "homework") {
        setHomeworkForm({...homeworkForm, file_url: file_url});
      } else if (formType === "test") {
        setTestForm({...testForm, file_url: file_url});
      }
      
      toast.success("File uploaded!");
    } catch (error) {
      toast.error("Failed to upload file");
    } finally {
      setUploadingFile(false);
      e.target.value = '';
    }
  };

  // AI extraction (creates multiple records)
  const handleAIExtraction = async (e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setExtractingFile(true);
    try {
      toast.info("Uploading file...");
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      
      toast.info("Extracting data with AI...");
      
      let schema;
      if (type === "homework") {
        schema = {
          type: "array",
          items: {
            type: "object",
            properties: {
              title: { type: "string" },
              description: { type: "string" },
              content_text: { type: "string" },
              class_name: { type: "string" },
              due_date: { type: "string" },
              priority: { type: "string" }
            }
          }
        };
      } else if (type === "test") {
        schema = {
          type: "array",
          items: {
            type: "object",
            properties: {
              title: { type: "string" },
              class_name: { type: "string" },
              date: { type: "string" },
              type: { type: "string" },
              topics: { type: "string" },
              total_points: { type: "number" }
            }
          }
        };
      } else if (type === "schedule") {
        schema = {
          type: "array",
          items: {
            type: "object",
            properties: {
              class_name: { type: "string", description: "Subject or class name in any language" },
              day_of_week: { type: "string", description: "Day in English: Monday, Tuesday, Wednesday, Thursday, Friday" },
              start_time: { type: "string", description: "Start time in HH:MM format (24-hour)" },
              end_time: { type: "string", description: "End time in HH:MM format (24-hour)" },
              room: { type: "string", description: "Room number or location, use 'Unknown' if not provided" },
              teacher: { type: "string", description: "Teacher name, use 'Unknown' if not provided" }
            },
            required: ["class_name", "day_of_week", "start_time", "end_time"]
          }
        };
      }

      const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url,
        json_schema: schema
      });

      if (result.status === "error") {
        throw new Error(result.details || "Failed to extract data");
      }

      if (result.status === "success" && result.output) {
        const items = Array.isArray(result.output) ? result.output : [result.output];
        
        // Clean up schedule data if needed
        if (type === "schedule") {
          items.forEach(item => {
            if (!item.room || item.room === '') item.room = 'Unknown';
            if (!item.teacher || item.teacher === '') item.teacher = 'Unknown';
            if (!item.color) item.color = '#4F46E5';
            
            // Convert German days to English if needed
            const dayMap = {
              'montag': 'Monday',
              'dienstag': 'Tuesday',
              'mittwoch': 'Wednesday',
              'donnerstag': 'Thursday',
              'freitag': 'Friday',
              'monday': 'Monday',
              'tuesday': 'Tuesday',
              'wednesday': 'Wednesday',
              'thursday': 'Thursday',
              'friday': 'Friday'
            };
            
            if (item.day_of_week) {
              const normalizedDay = String(item.day_of_week).toLowerCase().trim();
              item.day_of_week = dayMap[normalizedDay] || item.day_of_week;
            }
            
            // Ensure time format is correct (HH:MM)
            if (item.start_time && String(item.start_time).length === 4 && !String(item.start_time).includes(':')) {
              item.start_time = String(item.start_time).substring(0, 2) + ':' + String(item.start_time).substring(2);
            }
            if (item.end_time && String(item.end_time).length === 4 && !String(item.end_time).includes(':')) {
              item.end_time = String(item.end_time).substring(0, 2) + ':' + String(item.end_time).substring(2);
            }
          });
        }
        
        if (type === "homework") {
          await base44.entities.Homework.bulkCreate(items);
          queryClient.invalidateQueries({ queryKey: ['homework'] });
        } else if (type === "test") {
          await base44.entities.Test.bulkCreate(items);
          queryClient.invalidateQueries({ queryKey: ['tests'] });
        } else if (type === "schedule") {
          await base44.entities.Schedule.bulkCreate(items);
          queryClient.invalidateQueries({ queryKey: ['schedules'] });
        }
        
        toast.success(`${items.length} ${type}(s) imported successfully!`);
      } else {
        toast.error("Failed to extract data from file");
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Error: " + (error.message || "Failed to process file. Try manual entry instead."));
    } finally {
      setExtractingFile(false);
      e.target.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Teacher Control Panel
          </h1>
          <p className="text-gray-600 text-lg">
            Manage all course content from one place
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-white shadow-lg rounded-xl p-1">
            <TabsTrigger value="homework" className="data-[state=active]:bg-[var(--primary)] data-[state=active]:text-white">
              <BookOpen className="w-4 h-4 mr-2" />
              Homework
            </TabsTrigger>
            <TabsTrigger value="tests" className="data-[state=active]:bg-[var(--primary)] data-[state=active]:text-white">
              <FileText className="w-4 h-4 mr-2" />
              Tests
            </TabsTrigger>
            <TabsTrigger value="activities" className="data-[state=active]:bg-[var(--primary)] data-[state=active]:text-white">
              <Gamepad2 className="w-4 h-4 mr-2" />
              Activities
            </TabsTrigger>
            <TabsTrigger value="schedule" className="data-[state=active]:bg-[var(--primary)] data-[state=active]:text-white">
              <Calendar className="w-4 h-4 mr-2" />
              Schedule
            </TabsTrigger>
          </TabsList>

          {/* HOMEWORK TAB */}
          <TabsContent value="homework" className="space-y-6">
            <Card className="border-0 shadow-xl">
              <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-indigo-50">
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Create New Homework
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="space-y-2">
                  <Label>Title *</Label>
                  <Input
                    value={homeworkForm.title}
                    onChange={(e) => setHomeworkForm({...homeworkForm, title: e.target.value})}
                    placeholder="Chapter 5: Cell Biology"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Class *</Label>
                  <Input
                    value={homeworkForm.class_name}
                    onChange={(e) => setHomeworkForm({...homeworkForm, class_name: e.target.value})}
                    placeholder="Biology"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={homeworkForm.description}
                    onChange={(e) => setHomeworkForm({...homeworkForm, description: e.target.value})}
                    placeholder="Brief overview..."
                    rows={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Content / Reading Material</Label>
                  <Textarea
                    value={homeworkForm.content_text}
                    onChange={(e) => setHomeworkForm({...homeworkForm, content_text: e.target.value})}
                    placeholder="Paste full text here for AI activity generation..."
                    rows={4}
                    className="font-mono text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Attach PDF/Document</Label>
                  <div className="flex items-center gap-3">
                    <Input
                      type="file"
                      accept=".pdf,.doc,.docx,.jpg,.png"
                      onChange={(e) => handleSimpleFileUpload(e, "homework")}
                      disabled={uploadingFile}
                      className="cursor-pointer"
                    />
                    {uploadingFile && <Loader2 className="w-4 h-4 animate-spin text-[var(--primary)]" />}
                  </div>
                  {homeworkForm.file_url && (
                    <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 p-2 rounded">
                      <Paperclip className="w-4 h-4" />
                      <span>File attached successfully</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setHomeworkForm({...homeworkForm, file_url: ""})}
                      >
                        Remove
                      </Button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Due Date *</Label>
                    <Input
                      type="date"
                      value={homeworkForm.due_date}
                      onChange={(e) => setHomeworkForm({...homeworkForm, due_date: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Priority</Label>
                    <Select
                      value={homeworkForm.priority}
                      onValueChange={(v) => setHomeworkForm({...homeworkForm, priority: v})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Assign to Student (Optional)</Label>
                  <Input
                    value={homeworkForm.assigned_to}
                    onChange={(e) => setHomeworkForm({...homeworkForm, assigned_to: e.target.value})}
                    placeholder="student@email.com"
                  />
                </div>

                <Button
                  onClick={() => createHomeworkMutation.mutate(homeworkForm)}
                  disabled={!homeworkForm.title || !homeworkForm.class_name || !homeworkForm.due_date || createHomeworkMutation.isPending}
                  className="w-full bg-[var(--primary)] hover:bg-[var(--primary-light)]"
                >
                  {createHomeworkMutation.isPending ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating...</>
                  ) : (
                    <><Plus className="w-4 h-4 mr-2" /> Create Homework</>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* AI Extraction Option */}
            <Card className="border-0 shadow-xl">
              <CardHeader className="border-b bg-gradient-to-r from-purple-50 to-pink-50">
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  AI Bulk Import (Advanced)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <p className="text-sm text-gray-600 mb-4">
                  Upload a document and AI will automatically extract multiple homework assignments
                </p>
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-[var(--primary)] transition-colors">
                  <Scan className="w-10 h-10 mx-auto mb-3 text-gray-400" />
                  <Input
                    type="file"
                    accept=".pdf,.csv,.png,.jpg,.jpeg"
                    onChange={(e) => handleAIExtraction(e, "homework")}
                    disabled={extractingFile}
                    className="max-w-xs mx-auto cursor-pointer"
                  />
                  {extractingFile && (
                    <div className="mt-4 flex items-center justify-center gap-2 text-[var(--primary)]">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Processing file...</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* List */}
            <Card className="border-0 shadow-xl">
              <CardHeader>
                <CardTitle>All Homework ({homework.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {homework.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No homework created yet</p>
                ) : (
                  <div className="space-y-3">
                    {homework.map((hw) => (
                      <div key={hw.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-gray-900">{hw.title}</h3>
                            {hw.file_url && (
                              <a href={hw.file_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700">
                                <Paperclip className="w-4 h-4" />
                              </a>
                            )}
                          </div>
                          <p className="text-sm text-gray-600">
                            {hw.class_name} • Due: {format(new Date(hw.due_date), 'MMM d, yyyy')}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {hw.content_text && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => generateActivityMutation.mutate(hw.id)}
                              disabled={generateActivityMutation.isPending}
                            >
                              <Sparkles className="w-4 h-4 mr-1" />
                              Generate Activity
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => deleteHomeworkMutation.mutate(hw.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TESTS TAB */}
          <TabsContent value="tests" className="space-y-6">
            <Card className="border-0 shadow-xl">
              <CardHeader className="border-b bg-gradient-to-r from-green-50 to-emerald-50">
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Create New Test
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="space-y-2">
                  <Label>Title *</Label>
                  <Input
                    value={testForm.title}
                    onChange={(e) => setTestForm({...testForm, title: e.target.value})}
                    placeholder="Midterm Exam"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Class *</Label>
                  <Input
                    value={testForm.class_name}
                    onChange={(e) => setTestForm({...testForm, class_name: e.target.value})}
                    placeholder="Mathematics"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Date *</Label>
                    <Input
                      type="date"
                      value={testForm.date}
                      onChange={(e) => setTestForm({...testForm, date: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select
                      value={testForm.type}
                      onValueChange={(v) => setTestForm({...testForm, type: v})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="quiz">Quiz</SelectItem>
                        <SelectItem value="test">Test</SelectItem>
                        <SelectItem value="exam">Exam</SelectItem>
                        <SelectItem value="midterm">Midterm</SelectItem>
                        <SelectItem value="final">Final</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Topics Covered</Label>
                  <Textarea
                    value={testForm.topics}
                    onChange={(e) => setTestForm({...testForm, topics: e.target.value})}
                    placeholder="Chapters 1-3, Algebra..."
                    rows={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Total Points</Label>
                  <Input
                    type="number"
                    value={testForm.total_points}
                    onChange={(e) => setTestForm({...testForm, total_points: e.target.value})}
                    placeholder="100"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Attach PDF/Document</Label>
                  <div className="flex items-center gap-3">
                    <Input
                      type="file"
                      accept=".pdf,.doc,.docx,.jpg,.png"
                      onChange={(e) => handleSimpleFileUpload(e, "test")}
                      disabled={uploadingFile}
                      className="cursor-pointer"
                    />
                    {uploadingFile && <Loader2 className="w-4 h-4 animate-spin text-[var(--primary)]" />}
                  </div>
                  {testForm.file_url && (
                    <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 p-2 rounded">
                      <Paperclip className="w-4 h-4" />
                      <span>File attached successfully</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setTestForm({...testForm, file_url: ""})}
                      >
                        Remove
                      </Button>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Assign to Student (Optional)</Label>
                  <Input
                    value={testForm.assigned_to}
                    onChange={(e) => setTestForm({...testForm, assigned_to: e.target.value})}
                    placeholder="student@email.com"
                  />
                </div>

                <Button
                  onClick={() => createTestMutation.mutate(testForm)}
                  disabled={!testForm.title || !testForm.class_name || !testForm.date || createTestMutation.isPending}
                  className="w-full bg-[var(--success)] hover:bg-[var(--success)]/90"
                >
                  {createTestMutation.isPending ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating...</>
                  ) : (
                    <><Plus className="w-4 h-4 mr-2" /> Create Test</>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* AI Extraction Option */}
            <Card className="border-0 shadow-xl">
              <CardHeader className="border-b bg-gradient-to-r from-purple-50 to-pink-50">
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  AI Bulk Import (Advanced)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <p className="text-sm text-gray-600 mb-4">
                  Upload a document and AI will automatically extract multiple tests
                </p>
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-[var(--primary)] transition-colors">
                  <Scan className="w-10 h-10 mx-auto mb-3 text-gray-400" />
                  <Input
                    type="file"
                    accept=".pdf,.csv,.png,.jpg,.jpeg"
                    onChange={(e) => handleAIExtraction(e, "test")}
                    disabled={extractingFile}
                    className="max-w-xs mx-auto cursor-pointer"
                  />
                  {extractingFile && (
                    <div className="mt-4 flex items-center justify-center gap-2 text-[var(--primary)]">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Processing file...</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-xl">
              <CardHeader>
                <CardTitle>All Tests ({tests.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {tests.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No tests created yet</p>
                ) : (
                  <div className="space-y-3">
                    {tests.map((test) => (
                      <div key={test.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-gray-900">{test.title}</h3>
                            {test.file_url && (
                              <a href={test.file_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700">
                                <Paperclip className="w-4 h-4" />
                              </a>
                            )}
                          </div>
                          <p className="text-sm text-gray-600">
                            {test.class_name} • {format(new Date(test.date), 'MMM d, yyyy')} • {test.type}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => deleteTestMutation.mutate(test.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ACTIVITIES TAB */}
          <TabsContent value="activities" className="space-y-6">
            <Card className="border-0 shadow-xl">
              <CardHeader>
                <CardTitle>AI-Generated Activities ({activities.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {activities.length === 0 ? (
                  <div className="text-center py-12">
                    <Sparkles className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p className="text-gray-500 mb-2">No activities yet</p>
                    <p className="text-sm text-gray-400">
                      Add content to homework, then use "Generate Activity" button
                    </p>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {activities.map((activity) => (
                      <div key={activity.id} className="p-4 bg-gradient-to-br from-white to-gray-50 rounded-xl border border-gray-200 hover:shadow-lg transition-all">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-gray-900">{activity.title}</h3>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => deleteActivityMutation.mutate(activity.id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{activity.description}</p>
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>{activity.subject}</span>
                          <span>{activity.questions?.length || 0} questions</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* SCHEDULE TAB */}
          <TabsContent value="schedule" className="space-y-6">
            <Card className="border-0 shadow-xl">
              <CardHeader className="border-b bg-gradient-to-r from-orange-50 to-amber-50">
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Add Schedule Entry
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="space-y-2">
                  <Label>Class Name *</Label>
                  <Input
                    value={scheduleForm.class_name}
                    onChange={(e) => setScheduleForm({...scheduleForm, class_name: e.target.value})}
                    placeholder="Mathematics"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Day *</Label>
                    <Select
                      value={scheduleForm.day_of_week}
                      onValueChange={(v) => setScheduleForm({...scheduleForm, day_of_week: v})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Monday">Monday</SelectItem>
                        <SelectItem value="Tuesday">Tuesday</SelectItem>
                        <SelectItem value="Wednesday">Wednesday</SelectItem>
                        <SelectItem value="Thursday">Thursday</SelectItem>
                        <SelectItem value="Friday">Friday</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Color</Label>
                    <Input
                      type="color"
                      value={scheduleForm.color}
                      onChange={(e) => setScheduleForm({...scheduleForm, color: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Start Time *</Label>
                    <Input
                      type="time"
                      value={scheduleForm.start_time}
                      onChange={(e) => setScheduleForm({...scheduleForm, start_time: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>End Time *</Label>
                    <Input
                      type="time"
                      value={scheduleForm.end_time}
                      onChange={(e) => setScheduleForm({...scheduleForm, end_time: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Room</Label>
                  <Input
                    value={scheduleForm.room}
                    onChange={(e) => setScheduleForm({...scheduleForm, room: e.target.value})}
                    placeholder="Room 101"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Teacher</Label>
                  <Input
                    value={scheduleForm.teacher}
                    onChange={(e) => setScheduleForm({...scheduleForm, teacher: e.target.value})}
                    placeholder="Mr. Smith"
                  />
                </div>

                <Button
                  onClick={() => createScheduleMutation.mutate(scheduleForm)}
                  disabled={!scheduleForm.class_name || !scheduleForm.start_time || !scheduleForm.end_time || createScheduleMutation.isPending}
                  className="w-full bg-[var(--warning)] hover:bg-[var(--warning)]/90"
                >
                  {createScheduleMutation.isPending ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating...</>
                  ) : (
                    <><Plus className="w-4 h-4 mr-2" /> Add to Schedule</>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* AI Extraction Option */}
            <Card className="border-0 shadow-xl">
              <CardHeader className="border-b bg-gradient-to-r from-purple-50 to-pink-50">
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  AI Bulk Import (Advanced)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <p className="text-sm text-gray-600 mb-4">
                  Upload your schedule document and AI will automatically extract all entries
                </p>
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-[var(--primary)] transition-colors">
                  <Scan className="w-10 h-10 mx-auto mb-3 text-gray-400" />
                  <Input
                    type="file"
                    accept=".pdf,.csv"
                    onChange={(e) => handleAIExtraction(e, "schedule")}
                    disabled={extractingFile}
                    className="max-w-xs mx-auto cursor-pointer"
                  />
                  {extractingFile && (
                    <div className="mt-4 flex items-center justify-center gap-2 text-[var(--primary)]">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Processing file...</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-xl">
              <CardHeader>
                <CardTitle>Schedule Entries ({schedules.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {schedules.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No schedule entries yet</p>
                ) : (
                  <div className="space-y-3">
                    {schedules.map((schedule) => (
                      <div key={schedule.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                        <div className="flex items-center gap-3 flex-1">
                          <div
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: schedule.color }}
                          />
                          <div>
                            <h3 className="font-semibold text-gray-900">{schedule.class_name}</h3>
                            <p className="text-sm text-gray-600">
                              {schedule.day_of_week} • {schedule.start_time} - {schedule.end_time}
                              {schedule.room && ` • ${schedule.room}`}
                            </p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => deleteScheduleMutation.mutate(schedule.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}