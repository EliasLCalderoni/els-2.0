
import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarIcon, Upload, Loader2, X, FileText } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export default function CreateHomeworkModal({ open, onClose, theme = 'dark' }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [contentText, setContentText] = useState("");
  const [className, setClassName] = useState("");
  const [grade, setGrade] = useState("");
  const [classSection, setClassSection] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [teacherNotes, setTeacherNotes] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrencePattern, setRecurrencePattern] = useState("weekly");
  const [recurrenceEndDate, setRecurrenceEndDate] = useState(null);

  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const themeStyles = {
    dark: { bg: '#0a0a0a', card: '#1a1a1a', border: '#3f3f46', text: '#ffffff', textSecondary: '#a1a1aa' },
    medium: { bg: '#27272a', card: '#3f3f46', border: '#52525b', text: '#fafafa', textSecondary: '#d4d4d8' },
    light: { bg: '#f9fafb', card: '#ffffff', border: '#e5e7eb', text: '#111827', textSecondary: '#6b7280' }
  };
  const style = themeStyles[theme];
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

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Homework.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['homework'] });
      toast.success("Homework assigned successfully!");
      handleClose();
    },
    onError: () => {
      toast.error("Failed to assign homework");
    }
  });

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setUploadedFile({ url: file_url, name: file.name });
      toast.success("File uploaded!");
    } catch (error) {
      toast.error("Failed to upload file");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!title || !className || !grade || !classSection || !dueDate) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (isRecurring && !recurrenceEndDate) {
      toast.error("Please set an end date for recurring assignments");
      return;
    }

    createMutation.mutate({
      title,
      description,
      content_text: contentText,
      class_name: className,
      grade,
      class_section: classSection,
      priority,
      due_date: format(dueDate, 'yyyy-MM-dd'),
      status: 'pending',
      file_url: uploadedFile?.url || "",
      teacher_email: user?.email,
      teacher_name: user?.full_name,
      school_id: user?.school_id,
      teacher_notes: teacherNotes,
      is_recurring: isRecurring,
      recurrence_pattern: isRecurring ? recurrencePattern : null,
      recurrence_end_date: isRecurring && recurrenceEndDate ? format(recurrenceEndDate, 'yyyy-MM-dd') : null
    });
  };

  const handleClose = () => {
    setTitle("");
    setDescription("");
    setContentText("");
    setClassName("");
    setGrade("");
    setClassSection("");
    setPriority("medium");
    setDueDate(null);
    setUploadedFile(null);
    setTeacherNotes("");
    setIsRecurring(false);
    setRecurrencePattern("weekly");
    setRecurrenceEndDate(null);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" style={{ backgroundColor: style.card, borderColor: style.border }}>
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold" style={{ color: style.text }}>
            Assign New Homework
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="space-y-2">
            <Label htmlFor="title" className="text-base font-semibold" style={{ color: style.text }}>
              Assignment Title <span className="text-red-500">*</span>
            </Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Chapter 5 Reading Assignment"
              className="h-12 text-base"
              style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="className" className="text-base font-semibold" style={{ color: style.text }}>
              Subject/Class Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="className"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="e.g., Mathematics, English Literature"
              className="h-12 text-base"
              style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
              required
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-base font-semibold" style={{ color: style.text }}>
                Grade Level <span className="text-red-500">*</span>
              </Label>
              <Select value={grade} onValueChange={setGrade}>
                <SelectTrigger className="h-12 text-base" style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}>
                  <SelectValue placeholder="Select grade" />
                </SelectTrigger>
                <SelectContent style={{ backgroundColor: style.card, borderColor: style.border }}>
                  <SelectItem value="5">Grade 5</SelectItem>
                  <SelectItem value="6">Grade 6</SelectItem>
                  <SelectItem value="7">Grade 7</SelectItem>
                  <SelectItem value="8">Grade 8</SelectItem>
                  <SelectItem value="9">Grade 9</SelectItem>
                  <SelectItem value="10">Grade 10</SelectItem>
                  <SelectItem value="11">Grade 11</SelectItem>
                  <SelectItem value="12">Grade 12</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-base font-semibold" style={{ color: style.text }}>
                Class Section <span className="text-red-500">*</span>
              </Label>
              <Select value={classSection} onValueChange={setClassSection}>
                <SelectTrigger className="h-12 text-base" style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}>
                  <SelectValue placeholder="Select section" />
                </SelectTrigger>
                <SelectContent style={{ backgroundColor: style.card, borderColor: style.border }}>
                  <SelectItem value="A">Class A</SelectItem>
                  <SelectItem value="B">Class B</SelectItem>
                  <SelectItem value="C">Class C</SelectItem>
                  <SelectItem value="D">Class D</SelectItem>
                  <SelectItem value="E">Class E</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-base font-semibold" style={{ color: style.text }}>
              Short Description
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief overview of the assignment"
              className="h-20 text-base"
              style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="contentText" className="text-base font-semibold" style={{ color: style.text }}>
              Detailed Instructions
            </Label>
            <Textarea
              id="contentText"
              value={contentText}
              onChange={(e) => setContentText(e.target.value)}
              placeholder="What needs to be done? Add detailed instructions, project steps, or reading material..."
              className="h-32 text-base"
              style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="teacherNotes" className="text-base font-semibold" style={{ color: style.text }}>
              Teacher Notes (Optional)
            </Label>
            <Textarea
              id="teacherNotes"
              value={teacherNotes}
              onChange={(e) => setTeacherNotes(e.target.value)}
              placeholder="Add any additional notes or reminders for students..."
              className="h-24 text-base"
              style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-base font-semibold" style={{ color: style.text }}>
                Priority Level
              </Label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger className="h-12 text-base" style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent style={{ backgroundColor: style.card, borderColor: style.border }}>
                  <SelectItem value="low">Low Priority</SelectItem>
                  <SelectItem value="medium">Medium Priority</SelectItem>
                  <SelectItem value="high">High Priority</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-base font-semibold" style={{ color: style.text }}>
                Due Date <span className="text-red-500">*</span>
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full h-12 text-base justify-start text-left font-normal"
                    style={{ backgroundColor: style.bg, borderColor: style.border, color: dueDate ? style.text : style.textSecondary }}
                  >
                    <CalendarIcon className="mr-2 h-5 w-5" />
                    {dueDate ? format(dueDate, 'PPP') : 'Select due date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" style={{ backgroundColor: style.card, borderColor: style.border }}>
                  <Calendar
                    mode="single"
                    selected={dueDate}
                    onSelect={setDueDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Recurring Assignment Section */}
          <div className="space-y-3 p-4 rounded-lg border" style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isRecurring"
                checked={isRecurring}
                onChange={(e) => setIsRecurring(e.target.checked)}
                className="w-4 h-4"
                style={{accentColor: accent}}
              />
              <Label htmlFor="isRecurring" className="text-base font-semibold cursor-pointer" style={{ color: style.text }}>
                Make this a recurring assignment
              </Label>
            </div>

            {isRecurring && (
              <div className="grid md:grid-cols-2 gap-4 mt-3">
                <div className="space-y-2">
                  <Label className="text-sm" style={{ color: style.text }}>Frequency</Label>
                  <Select value={recurrencePattern} onValueChange={setRecurrencePattern}>
                    <SelectTrigger className="h-10 text-base" style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent style={{ backgroundColor: style.card, borderColor: style.border }}>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="biweekly">Bi-weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm" style={{ color: style.text }}>End Date <span className="text-red-500">*</span></Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full h-10 text-base justify-start text-left font-normal"
                        style={{ backgroundColor: style.bg, borderColor: style.border, color: recurrenceEndDate ? style.text : style.textSecondary }}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {recurrenceEndDate ? format(recurrenceEndDate, 'PPP') : 'Select end date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" style={{ backgroundColor: style.card, borderColor: style.border }}>
                      <Calendar
                        mode="single"
                        selected={recurrenceEndDate}
                        onSelect={setRecurrenceEndDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <Label className="text-base font-semibold" style={{ color: style.text }}>
              Attach File (Optional)
            </Label>
            <div className="border-2 border-dashed rounded-lg p-6 transition-colors" style={{ borderColor: style.border }}>
              {uploadedFile ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileText className="w-6 h-6 text-red-400" />
                    <div>
                      <p className="font-medium" style={{ color: style.text }}>{uploadedFile.name}</p>
                      <p className="text-sm" style={{ color: style.textSecondary }}>File uploaded successfully</p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setUploadedFile(null)}
                    disabled={uploading}
                    style={{color: style.textSecondary}}
                  >
                    <X className="w-5 h-5" />
                  </Button>
                </div>
              ) : (
                <div className="text-center">
                  <Upload className="w-10 h-10 mx-auto mb-3" style={{ color: style.textSecondary }} />
                  <Input
                    type="file"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    className="cursor-pointer"
                    style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
                  />
                  <p className="text-sm mt-2" style={{ color: style.textSecondary }}>
                    Upload assignment sheet, reference material, or project guidelines
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t" style={{ borderColor: style.border }}>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={createMutation.isPending || uploading}
              style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isPending || uploading}
              style={{ backgroundColor: accent, color: getContrastColor(accent) }}
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Assigning...
                </>
              ) : (
                'Assign Homework'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
