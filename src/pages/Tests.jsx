import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClipboardCheck } from "lucide-react";

export default function Tests() {
  const tests = [
    { subject: "Math", title: "Algebra Final", date: "Dec 15", status: "upcoming" },
    { subject: "Science", title: "Biology Quiz", date: "Dec 12", status: "upcoming" },
    { subject: "History", title: "Midterm Exam", date: "Dec 20", status: "upcoming" },
  ];

  return (
    <div className="min-h-screen bg-[#F5F7F4] p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 text-[#6B7D63]">
            <ClipboardCheck size={32} />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Tests</h1>
        </div>

        <div className="space-y-4">
          {tests.map((test, index) => (
            <Card key={index} className="p-5">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h3 className="font-semibold text-lg">{test.title}</h3>
                  <p className="text-sm text-gray-600">{test.subject}</p>
                </div>
                <div className="text-right space-y-2">
                  <Badge variant="outline" className="bg-[#8B9D83] text-white border-none">
                    {test.status}
                  </Badge>
                  <p className="text-sm text-gray-600">{test.date}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}