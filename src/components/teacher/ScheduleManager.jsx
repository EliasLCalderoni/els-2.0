import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Trash2, Clock, Upload, Image as ImageIcon, Trash, ArrowLeftRight } from "lucide-react";
import { toast } from "sonner";

export default function ScheduleManager({ user, theme = 'dark' }) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showDeleteAllModal, setShowDeleteAllModal] = useState(false);
  const [uploadingSchedule, setUploadingSchedule] = useState(false);
  const [reverseOrder, setReverseOrder] = useState(false);
  const [dayOfWeek, setDayOfWeek] = useState("Monday");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [subject, setSubject] = useState("");
  const [grade, setGrade] = useState("");
  const [classSection, setClassSection] = useState("");
  const [room, setRoom] = useState("");

  const queryClient = useQueryClient();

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

  const { data: schedule } = useQuery({
    queryKey: ['schedule'],
    queryFn: async () => {
      const allSchedule = await base44.entities.Schedule.list();
      return allSchedule.filter(s => 
        !user?.school_id || s.school_id === user.school_id
      );
    },
    initialData: [],
    enabled: !!user
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Schedule.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedule'] });
      toast.success("Class added to schedule!");
      handleClose();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Schedule.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedule'] });
      toast.success("Class removed from schedule!");
    }
  });

  const deleteAllMutation = useMutation({
    mutationFn: async () => {
      const mySchedule = schedule.filter((s) => s.teacher_email === user?.email);
      await Promise.all(mySchedule.map((s) => base44.entities.Schedule.delete(s.id)));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedule'] });
      toast.success("All classes removed from schedule!");
      setShowDeleteAllModal(false);
    }
  });

  const mySchedule = schedule.filter((s) => s.teacher_email === user?.email);

  const scheduleByDay = {
    Monday: mySchedule.filter((s) => s.day_of_week === 'Monday').sort((a, b) => a.start_time.localeCompare(b.start_time)),
    Tuesday: mySchedule.filter((s) => s.day_of_week === 'Tuesday').sort((a, b) => a.start_time.localeCompare(b.start_time)),
    Wednesday: mySchedule.filter((s) => s.day_of_week === 'Wednesday').sort((a, b) => a.start_time.localeCompare(b.start_time)),
    Thursday: mySchedule.filter((s) => s.day_of_week === 'Thursday').sort((a, b) => a.start_time.localeCompare(b.start_time)),
    Friday: mySchedule.filter((s) => s.day_of_week === 'Friday').sort((a, b) => a.start_time.localeCompare(b.start_time)),
    Saturday: mySchedule.filter((s) => s.day_of_week === 'Saturday').sort((a, b) => a.start_time.localeCompare(b.start_time)),
    Sunday: mySchedule.filter((s) => s.day_of_week === 'Sunday').sort((a, b) => a.start_time.localeCompare(b.start_time))
  };

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const handleCreate = () => {
    if (!dayOfWeek || !startTime || !endTime || !subject || !grade || !classSection) {
      toast.error("Please fill in all required fields");
      return;
    }

    createMutation.mutate({
      teacher_email: user.email,
      day_of_week: dayOfWeek,
      start_time: startTime,
      end_time: endTime,
      subject,
      grade,
      class_section: classSection,
      room: room || "TBA",
      school_id: user?.school_id
    });
  };

  const handleClose = () => {
    setDayOfWeek("Monday");
    setStartTime("");
    setEndTime("");
    setSubject("");
    setGrade("");
    setClassSection("");
    setRoom("");
    setShowCreateModal(false);
  };

  const handleScheduleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingSchedule(true);
    try {
      // Upload the image first
      const { file_url } = await base44.integrations.Core.UploadFile({ file });

      // Use AI to extract schedule from the image
      const scheduleData = await base44.integrations.Core.InvokeLLM({
        prompt: `Analyze this school schedule image and extract all the schedule information. 
        Return a JSON array of schedule entries. Each entry MUST have:
        - day_of_week (EXACTLY one of: "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday")
        - start_time (format: HH:MM in 24-hour, e.g., "09:00")
        - end_time (format: HH:MM in 24-hour, e.g., "10:00")
        - subject (the name of the subject/class)
        - room (room number or location, use "TBA" if not visible)
        
        CRITICAL: day_of_week must be spelled EXACTLY as shown with capital first letter.
        Extract ALL schedule entries from the image.
        Times must be in 24-hour format.`,
        file_urls: [file_url],
        response_json_schema: {
          type: "object",
          properties: {
            schedule: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  day_of_week: { type: "string" },
                  start_time: { type: "string" },
                  end_time: { type: "string" },
                  subject: { type: "string" },
                  room: { type: "string" }
                },
                required: ["day_of_week", "start_time", "end_time", "subject"]
              }
            }
          }
        }
      });

      if (scheduleData?.schedule && scheduleData.schedule.length > 0) {
        const validDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
        
        // Create StudentSchedule entries for all students in the class
        const scheduleEntries = scheduleData.schedule
          .filter(entry => validDays.includes(entry.day_of_week))
          .map((entry) => ({
            student_email: user.email,
            school_id: user?.school_id,
            grade_id: user?.grade_id,
            class_id: user?.class_id,
            day_of_week: entry.day_of_week,
            start_time: entry.start_time,
            end_time: entry.end_time,
            subject: entry.subject,
            room: entry.room || "TBA"
          }));

        if (scheduleEntries.length === 0) {
          toast.error("No valid schedule entries found in the image.");
          return;
        }

        // Delete existing StudentSchedule entries for this user
        const existingSchedule = await base44.entities.StudentSchedule.filter({
          student_email: user.email,
          school_id: user?.school_id
        });
        await Promise.all(existingSchedule.map(e => base44.entities.StudentSchedule.delete(e.id)));

        // Create new StudentSchedule entries
        await Promise.all(
          scheduleEntries.map((entry) => base44.entities.StudentSchedule.create(entry))
        );

        queryClient.invalidateQueries({ queryKey: ['schedule'] });
        toast.success("School schedule saved");
        setShowUploadModal(false);
      } else {
        toast.error("Could not extract schedule data from the image. Please try a clearer image.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to process schedule image. Please try again.");
    } finally {
      setUploadingSchedule(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h2 className="text-2xl font-bold" style={{ color: style.text }}>My Schedule</h2>
        <div className="flex gap-2 flex-wrap">
          <Button
            onClick={() => setReverseOrder(!reverseOrder)}
            variant="outline"
            style={{ borderColor: style.border, color: style.text }}>
            <ArrowLeftRight className="w-5 h-5 mr-2" />
            {reverseOrder ? 'Mon → Sun' : 'Sun → Mon'}
          </Button>
          {mySchedule.length > 0 &&
          <Button
            onClick={() => setShowDeleteAllModal(true)}
            variant="outline"
            className="border-2 border-red-600 text-red-400 hover:bg-red-900/20">

              <Trash className="w-5 h-5 mr-2" />
              Delete All
            </Button>
          }
          <Button
            onClick={() => setShowUploadModal(true)}
            variant="outline" className="bg-slate-600 px-4 py-2 text-sm font-medium rounded-md inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border-input shadow-sm hover:bg-accent hover:text-accent-foreground h-9 border-2"

            style={{ borderColor: style.border, color: style.text }}>

            <Upload className="w-5 h-5 mr-2" />
            Upload Schedule Image
          </Button>
          <Button
            onClick={() => setShowCreateModal(true)}
            style={{ backgroundColor: accent, color: getContrastColor(accent) }}>

            <Plus className="w-5 h-5 mr-2" />
            Add Class
          </Button>
        </div>
      </div>

      <div className="grid md:grid-cols-7 gap-4">
        {(reverseOrder ? [...daysOfWeek].reverse() : daysOfWeek).map((day) =>
        <Card key={day} className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardHeader className="pb-3">
              <CardTitle className="text-base" style={{ color: style.text }}>{day}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {scheduleByDay[day].length === 0 ?
            <p className="text-sm text-center py-4" style={{ color: style.textSecondary }}>No classes</p> :

            scheduleByDay[day].map((cls) =>
            <div key={cls.id} className="p-3 rounded-lg border relative group" style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className="font-semibold text-sm" style={{ color: style.text }}>{cls.subject}</p>
                      <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => deleteMutation.mutate(cls.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0 hover:bg-red-900">

                        <Trash2 className="w-3 h-3 text-red-400" />
                      </Button>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-xs" style={{ color: style.textSecondary }}>
                        <Clock className="w-3 h-3" />
                        <span>{cls.start_time} - {cls.end_time}</span>
                      </div>
                      <p className="text-xs" style={{ color: style.textSecondary }}>
                        Grade {cls.grade}{cls.class_section}
                      </p>
                      <p className="text-xs" style={{ color: style.textSecondary }}>
                        Room: {cls.room}
                      </p>
                    </div>
                  </div>
            )
            }
            </CardContent>
          </Card>
        )}
      </div>

      <Dialog open={showDeleteAllModal} onOpenChange={() => setShowDeleteAllModal(false)}>
        <DialogContent className="max-w-md" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <DialogHeader>
            <DialogTitle className="text-2xl" style={{ color: style.text }}>🗑️ Delete All Classes?</DialogTitle>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="text-center space-y-3">
              <div className="text-6xl">⚠️</div>
              <p className="text-lg font-semibold" style={{ color: style.text }}>
                Whoa there! Are you sure?
              </p>
              <p style={{ color: style.textSecondary }}>
                You're about to delete <span className="font-bold text-red-400">{mySchedule.length} classes</span> from your schedule.
                This action cannot be undone!
              </p>
            </div>

            <div className="p-4 rounded-lg border-2 border-red-600/30 bg-red-900/10">
              <p className="text-sm text-center" style={{ color: style.textSecondary }}>
                💡 <strong>Tip:</strong> You can delete individual classes by hovering over them and clicking the trash icon
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowDeleteAllModal(false)}
                disabled={deleteAllMutation.isPending}
                className="flex-1 h-12"
                style={{ borderColor: style.border }}>

                Cancel
              </Button>
              <Button
                onClick={() => deleteAllMutation.mutate()}
                disabled={deleteAllMutation.isPending}
                className="flex-1 h-12 bg-red-600 hover:bg-red-700 text-white font-semibold">

                {deleteAllMutation.isPending ?
                <>
                    <Trash className="w-5 h-5 mr-2 animate-spin" />
                    Deleting...
                  </> :

                <>
                    <Trash className="w-5 h-5 mr-2" />
                    Yes, Delete All
                  </>
                }
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showUploadModal} onOpenChange={() => setShowUploadModal(false)}>
        <DialogContent className="max-w-md" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <DialogHeader>
            <DialogTitle style={{ color: style.text }}>Upload Schedule Image</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="border-2 border-dashed rounded-lg p-8 text-center" style={{ borderColor: style.border }}>
              <ImageIcon className="w-12 h-12 mx-auto mb-4" style={{ color: style.textSecondary }} />
              <p className="mb-4" style={{ color: style.text }}>
                {uploadingSchedule ? "Processing schedule..." : "Upload a photo of your schedule"}
              </p>
              <Input
                type="file"
                accept="image/*"
                onChange={handleScheduleImageUpload}
                disabled={uploadingSchedule}
                className="cursor-pointer"
                style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }} />

              <p className="text-sm mt-4" style={{ color: style.textSecondary }}>
                AI will automatically extract your classes, times, and rooms
              </p>
            </div>

            <div className="p-4 rounded-lg border" style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f3f4f6' : style.bg }}>
              <p className="text-sm font-semibold mb-2" style={{ color: style.text }}>Tips for best results:</p>
              <ul className="text-sm space-y-1" style={{ color: style.textSecondary }}>
                <li>• Make sure the image is clear and well-lit</li>
                <li>• Include all schedule information visible</li>
                <li>• Avoid glare or shadows on the schedule</li>
              </ul>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showCreateModal} onOpenChange={handleClose}>
        <DialogContent className="max-w-md" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <DialogHeader>
            <DialogTitle style={{ color: style.text }}>Add Class to Schedule</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label style={{ color: style.text }}>Day of Week *</Label>
              <Select value={dayOfWeek} onValueChange={setDayOfWeek}>
                <SelectTrigger className="mt-1" style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {daysOfWeek.map((day) =>
                  <SelectItem key={day} value={day}>{day}</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label style={{ color: style.text }}>Start Time *</Label>
                <Input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="mt-1"
                  style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }} />

              </div>
              <div>
                <Label style={{ color: style.text }}>End Time *</Label>
                <Input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="mt-1"
                  style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }} />

              </div>
            </div>

            <div>
              <Label style={{ color: style.text }}>Subject *</Label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Mathematics"
                className="mt-1"
                style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }} />

            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label style={{ color: style.text }}>Grade *</Label>
                <Select value={grade} onValueChange={setGrade}>
                  <SelectTrigger className="mt-1" style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    {['5', '6', '7', '8', '9', '10', '11', '12'].map((g) =>
                    <SelectItem key={g} value={g}>Grade {g}</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label style={{ color: style.text }}>Section *</Label>
                <Select value={classSection} onValueChange={setClassSection}>
                  <SelectTrigger className="mt-1" style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    {['A', 'B', 'C', 'D', 'E'].map((s) =>
                    <SelectItem key={s} value={s}>Class {s}</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label style={{ color: style.text }}>Room</Label>
              <Input
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="e.g., 101"
                className="mt-1"
                style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }} />

            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={handleClose}>Cancel</Button>
              <Button
                onClick={handleCreate}
                disabled={createMutation.isPending}
                style={{ backgroundColor: accent, color: getContrastColor(accent) }}>

                {createMutation.isPending ? "Adding..." : "Add Class"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>);

}