import React, { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, BookOpen } from "lucide-react";

export default function Schedule() {
  const [date, setDate] = useState(new Date());

  const events = [
    { time: "09:00", title: "Math Class", type: "school" },
    { time: "11:00", title: "Science Lab", type: "school" },
    { time: "14:00", title: "History Essay Due", type: "homework" },
    { time: "16:00", title: "Study Group", type: "personal" },
  ];

  return (
    <div className="min-h-screen bg-[#F5F7F4] p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 text-[#6B7D63]">
            <BookOpen size={32} />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Schedule</h1>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="p-6">
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              className="rounded-md"
            />
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">
              Today's Schedule
            </h2>
            <div className="space-y-3">
              {events.map((event, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-3 bg-[#F5F7F4] rounded-lg"
                >
                  <Clock className="w-4 h-4 text-gray-500" />
                  <span className="text-sm font-medium text-gray-600 w-16">
                    {event.time}
                  </span>
                  <span className="flex-1 text-gray-900">{event.title}</span>
                  <Badge
                    variant="outline"
                    className="bg-[#8B9D83] text-white border-none"
                  >
                    {event.type}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}