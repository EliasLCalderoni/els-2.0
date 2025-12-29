import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, BookOpen, Upload, Loader2 } from "lucide-react";

export default function Schedule() {
  const [uploading, setUploading] = useState(false);
  const queryClient = useQueryClient();

  const { data: scheduleItems = [] } = useQuery({
    queryKey: ['scheduleItems'],
    queryFn: () => base44.entities.ScheduleItem.list(),
  });

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });

      const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url,
        json_schema: {
          type: "object",
          properties: {
            schedule: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  day: { type: "string" },
                  start_time: { type: "string" },
                  end_time: { type: "string" },
                  title: { type: "string" },
                  type: { type: "string" },
                  location: { type: "string" },
                  notes: { type: "string" }
                }
              }
            }
          }
        }
      });

      if (result.status === "success" && result.output?.schedule) {
        await base44.entities.ScheduleItem.bulkCreate(result.output.schedule);
        queryClient.invalidateQueries({ queryKey: ['scheduleItems'] });
      }
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setUploading(false);
    }
  };

  const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  const getEventsForDay = (day) => {
    return scheduleItems
      .filter(item => item.day === day)
      .sort((a, b) => a.start_time.localeCompare(b.start_time));
  };

  const typeColors = {
    school: "bg-[#8B9D83] text-white",
    homework: "bg-blue-500 text-white",
    personal: "bg-purple-500 text-white",
    holiday: "bg-green-500 text-white"
  };

  return (
    <div className="min-h-screen bg-[#faf6ea] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-[#6B7D63]" />
            <h1 className="text-3xl font-bold text-gray-900">Weekly Schedule</h1>
          </div>
          
          <label htmlFor="schedule-upload">
            <Button
              disabled={uploading}
              className="bg-[#8B9D83] hover:bg-[#7A8C73] text-white cursor-pointer"
              asChild
            >
              <span>
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Schedule
                  </>
                )}
              </span>
            </Button>
            <input
              id="schedule-upload"
              type="file"
              accept="image/*,.pdf"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {daysOfWeek.map((day) => {
            const events = getEventsForDay(day);
            return (
              <Card key={day} className="p-4 bg-white/40">
                <h2 className="text-lg font-semibold mb-3 text-gray-900">{day}</h2>
                <div className="space-y-2">
                  {events.length === 0 ? (
                    <p className="text-sm text-gray-500 italic">No events</p>
                  ) : (
                    events.map((event, index) => (
                      <div
                        key={index}
                        className="p-3 bg-[#faf6ea] rounded-lg border border-gray-200 space-y-1"
                      >
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <Clock className="w-3 h-3" />
                          <span>{event.start_time}</span>
                          {event.end_time && <span>- {event.end_time}</span>}
                        </div>
                        <p className="font-medium text-sm">{event.title}</p>
                        {event.location && (
                          <p className="text-xs text-gray-600">{event.location}</p>
                        )}
                        <Badge className={`${typeColors[event.type] || typeColors.school} text-xs`}>
                          {event.type}
                        </Badge>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}