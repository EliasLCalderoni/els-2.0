import React from "react";
import { Card, CardContent } from "@/components/ui/card";

export default function ManageSchedule() {
  return (
    <div className="min-h-screen bg-[var(--background)] p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">
            Manage Schedule
          </h1>
          <p className="text-[var(--text-secondary)]">
            Class schedule management
          </p>
        </div>

        <Card className="border-none shadow-lg">
          <CardContent className="p-12 text-center">
            <p className="text-[var(--text-secondary)]">
              Schedule management coming soon. For now, you can add schedules through the Dashboard → Data → Schedule section.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}