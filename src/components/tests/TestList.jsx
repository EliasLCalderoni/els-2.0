import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Pencil, Trash2, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

export default function TestList({ tests, onEdit, onDelete, onStatusChange, isLoading }) {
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

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="border-none shadow-md">
            <CardContent className="p-6">
              <Skeleton className="h-6 w-3/4 mb-4" />
              <Skeleton className="h-4 w-1/2 mb-2" />
              <Skeleton className="h-4 w-1/3" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (tests.length === 0) {
    return (
      <Card className="border-none shadow-md">
        <CardContent className="p-12 text-center">
          <p className="text-[var(--text-secondary)] text-lg">
            No tests found
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid md:grid-cols-2 gap-4">
      {tests.map((test) => {
        const percentage = test.grade && test.total_points 
          ? ((test.grade / test.total_points) * 100).toFixed(1)
          : null;

        return (
          <Card key={test.id} className="border-none shadow-md hover:shadow-lg transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                      {test.title}
                    </h3>
                    <Badge className={getTypeColor(test.type)}>
                      {test.type}
                    </Badge>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] mb-2">{test.class_name}</p>
                </div>

                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={() => onEdit(test)}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => onDelete(test.id)}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </div>

              {test.topics && (
                <p className="text-sm text-[var(--text-secondary)] mb-3">{test.topics}</p>
              )}

              <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)] mb-3">
                <Calendar className="w-4 h-4" />
                {format(new Date(test.date), 'MMM d, yyyy')}
              </div>

              {test.status === 'completed' && test.grade !== undefined && (
                <div className="p-3 bg-gray-50 rounded-lg mb-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-[var(--text-secondary)]">Grade:</span>
                    <span className="text-lg font-bold text-[var(--text-primary)]">
                      {test.grade}/{test.total_points}
                      {percentage && <span className="ml-2 text-sm">({percentage}%)</span>}
                    </span>
                  </div>
                </div>
              )}

              {test.status === 'upcoming' && onStatusChange && (
                <Button
                  size="sm"
                  onClick={() => onStatusChange(test.id, 'completed')}
                  className="w-full bg-[var(--success)] hover:bg-[var(--success)]/90"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Mark as Completed
                </Button>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}