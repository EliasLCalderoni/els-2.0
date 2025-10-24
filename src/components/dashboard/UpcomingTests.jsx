import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { FileText, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export default function UpcomingTests({ tests }) {
  const upcoming = tests?.slice(0, 4) || [];

  const getTypeColor = (type) => {
    switch (type) {
      case 'final': return 'bg-red-100 text-red-800 border-red-200';
      case 'midterm': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'exam': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'test': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'quiz': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <Card className="border-none shadow-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-[var(--primary)]" />
          Upcoming Tests
        </CardTitle>
      </CardHeader>
      <CardContent>
        {upcoming.length === 0 ? (
          <p className="text-[var(--text-secondary)] text-center py-8">
            No upcoming tests
          </p>
        ) : (
          <div className="space-y-4">
            {upcoming.map((test) => (
              <div
                key={test.id}
                className="p-4 rounded-xl border border-[var(--border)] hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-[var(--text-primary)] flex-1">
                    {test.title}
                  </h3>
                  <Badge className={getTypeColor(test.type)}>
                    {test.type}
                  </Badge>
                </div>
                
                <p className="text-sm text-[var(--text-secondary)] mb-2">
                  {test.class_name}
                </p>
                
                <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                  <Calendar className="w-4 h-4" />
                  {format(new Date(test.date), 'MMM d, yyyy')}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}