import React from "react";
import { Card, CardContent } from "@/components/ui/card";

export default function StudentProgress() {
  return (
    <div className="min-h-screen bg-[var(--background)] p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">
            Student Progress
          </h1>
          <p className="text-[var(--text-secondary)]">
            Track student performance and activity
          </p>
        </div>

        <Card className="border-none shadow-lg">
          <CardContent className="p-12 text-center">
            <p className="text-[var(--text-secondary)]">
              Student progress tracking coming soon. For now, you can view activity attempts through the Dashboard → Data → ActivityAttempt section.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}