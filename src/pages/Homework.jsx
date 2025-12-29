import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText } from "lucide-react";

export default function Homework() {
  const assignments = [
    { subject: "Math", title: "Chapter 5 Exercises", due: "Tomorrow", status: "pending" },
    { subject: "Science", title: "Lab Report", due: "Friday", status: "pending" },
    { subject: "History", title: "Essay on WWII", due: "Next Week", status: "in-progress" },
  ];

  return (
    <div className="min-h-screen bg-[#F5F7F4] p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 text-[#6B7D63]">
            <FileText size={32} />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Homework</h1>
        </div>

        <div className="space-y-4">
          {assignments.map((assignment, index) => (
            <Card key={index} className="p-5">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h3 className="font-semibold text-lg">{assignment.title}</h3>
                  <p className="text-sm text-gray-600">{assignment.subject}</p>
                </div>
                <div className="text-right space-y-2">
                  <Badge variant="outline" className="bg-[#8B9D83] text-white border-none">
                    {assignment.status}
                  </Badge>
                  <p className="text-sm text-gray-600">Due: {assignment.due}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}