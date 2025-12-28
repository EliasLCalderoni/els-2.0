import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Upload, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";

export default function WeeklyScheduleUpload({ user, style }) {
  const [showModal, setShowModal] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleScheduleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Analyze this weekly school schedule image and extract all schedule entries.
        Return a JSON array with ALL schedule entries from the image. Each entry must have:
        - day_of_week (EXACTLY one of: "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday")
        - start_time (format: HH:MM in 24-hour, e.g., "09:00")
        - end_time (format: HH:MM in 24-hour, e.g., "10:00")
        - subject (the subject/class name)
        - room (room number or location, use "TBA" if not visible)
        
        CRITICAL: day_of_week must be spelled EXACTLY as shown above (capital first letter).
        Extract EVERY class period from the schedule - do not skip any.`,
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

      if (!result?.schedule || result.schedule.length === 0) {
        toast.error("Could not extract schedule from image");
        return;
      }

      const validDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
      const entries = result.schedule
        .filter(entry => validDays.includes(entry.day_of_week))
        .map(entry => ({
          student_email: user.email,
          school_id: user.school_id,
          grade_id: user.grade_id,
          class_id: user.class_id,
          day_of_week: entry.day_of_week,
          start_time: entry.start_time,
          end_time: entry.end_time,
          subject: entry.subject,
          room: entry.room || "TBA"
        }));

      if (entries.length === 0) {
        toast.error("No valid schedule entries found");
        return;
      }

      // Delete existing schedule for this student
      const existing = await base44.entities.StudentSchedule.filter({
        student_email: user.email,
        school_id: user.school_id
      });

      await Promise.all(existing.map(e => base44.entities.StudentSchedule.delete(e.id)));

      // Create new schedule
      await Promise.all(entries.map(entry => base44.entities.StudentSchedule.create(entry)));

      toast.success("School schedule saved");
      setShowModal(false);
    } catch (error) {
      console.error(error);
      toast.error("Failed to process schedule");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <>
      <Button
        onClick={() => setShowModal(true)}
        variant="outline"
        style={{ borderColor: style?.border, color: style?.text }}
      >
        <Upload className="w-4 h-4 mr-2" />
        Upload Schedule
      </Button>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent style={{ backgroundColor: style?.card, borderColor: style?.border }}>
          <DialogHeader>
            <DialogTitle style={{ color: style?.text }}>Upload Weekly Schedule</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="border-2 border-dashed rounded-lg p-8 text-center" style={{ borderColor: style?.border }}>
              <ImageIcon className="w-12 h-12 mx-auto mb-4" style={{ color: style?.textSecondary }} />
              <p className="mb-4" style={{ color: style?.text }}>
                {uploading ? "Processing schedule..." : "Upload your weekly schedule"}
              </p>
              <Input
                type="file"
                accept="image/*"
                onChange={handleScheduleUpload}
                disabled={uploading}
                className="cursor-pointer"
              />
              <p className="text-sm mt-4" style={{ color: style?.textSecondary }}>
                AI will extract your classes automatically
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}