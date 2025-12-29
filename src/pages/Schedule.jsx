import React, { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, BookOpen, Upload } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function Schedule() {
  const [date, setDate] = useState(new Date());
  const [view, setView] = useState("month");
  const [uploading, setUploading] = useState(false);

  const events = [
    { time: "09:00", title: "Math Class", type: "school", date: "2025-01-15" },
    { time: "11:00", title: "Science Lab", type: "school", date: "2025-01-15" },
    { time: "14:00", title: "History Essay Due", type: "homework", date: "2025-01-15" },
    { time: "16:00", title: "Study Group", type: "personal", date: "2025-01-15" },
    { time: "10:00", title: "School Play", type: "school", date: "2025-01-20" },
    { time: "00:00", title: "Winter Holiday", type: "holiday", date: "2025-01-25" },
  ];

  const hours = Array.from({ length: 14 }, (_, i) => i + 7);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    
    await base44.integrations.Core.InvokeLLM({
      prompt: `Extract the schedule information from this file and format it as a list of events with time, title, and type (school/homework/personal/holiday).`,
      file_urls: [file_url],
    });
    
    setUploading(false);
  };

  return (
    <div className="min-h-screen bg-[#faf6ea] p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-[#6B7D63]" />
            <h1 className="text-3xl font-bold text-gray-900">Schedule</h1>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex bg-white/40 rounded-lg p-1">
              <Button
                variant={view === "month" ? "default" : "ghost"}
                size="sm"
                onClick={() => setView("month")}
                className={view === "month" ? "bg-[#8B9D83] text-white hover:bg-[#7A8C73]" : ""}
              >
                Month
              </Button>
              <Button
                variant={view === "week" ? "default" : "ghost"}
                size="sm"
                onClick={() => setView("week")}
                className={view === "week" ? "bg-[#8B9D83] text-white hover:bg-[#7A8C73]" : ""}
              >
                Week
              </Button>
            </div>
            
            <label htmlFor="schedule-upload">
              <Button
                variant="outline"
                size="sm"
                className="gap-2 cursor-pointer bg-white/40"
                disabled={uploading}
                asChild
              >
                <span>
                  <Upload className="w-4 h-4" />
                  {uploading ? "Uploading..." : "Upload"}
                </span>
              </Button>
              <input
                id="schedule-upload"
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={handleFileUpload}
              />
            </label>
          </div>
        </div>

        {view === "month" ? (
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="p-6 bg-white/40">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                className="rounded-md"
              />
            </Card>

            <Card className="p-6 bg-white/40">
              <h2 className="text-xl font-semibold mb-4">Upcoming Events</h2>
              <div className="space-y-3">
                {events.filter(e => e.type === "school" || e.type === "holiday").map((event, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 bg-white/50 rounded-lg"
                  >
                    <Clock className="w-4 h-4 text-gray-500" />
                    <div className="flex-1">
                      <div className="text-gray-900 font-medium">{event.title}</div>
                      <div className="text-xs text-gray-500">{event.date}</div>
                    </div>
                    <Badge
                      variant="outline"
                      className={event.type === "holiday" ? "bg-[#6B7D63] text-white border-none" : "bg-[#8B9D83] text-white border-none"}
                    >
                      {event.type}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        ) : (
          <Card className="p-6 bg-white/40">
            <h2 className="text-xl font-semibold mb-6">Week Schedule</h2>
            <div className="space-y-2">
              {hours.map((hour) => {
                const hourEvents = events.filter(e => parseInt(e.time.split(":")[0]) === hour);
                return (
                  <div key={hour} className="flex gap-4 border-b border-gray-200/50 pb-2">
                    <div className="w-20 text-sm text-gray-600 font-medium pt-1">
                      {hour}:00
                    </div>
                    <div className="flex-1">
                      {hourEvents.length > 0 ? (
                        <div className="space-y-2">
                          {hourEvents.map((event, idx) => (
                            <div
                              key={idx}
                              className="flex items-center gap-3 p-3 bg-white/50 rounded-lg"
                            >
                              <span className="flex-1 text-gray-900 font-medium">{event.title}</span>
                              <Badge
                                variant="outline"
                                className="bg-[#8B9D83] text-white border-none text-xs"
                              >
                                {event.type}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="h-8"></div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}