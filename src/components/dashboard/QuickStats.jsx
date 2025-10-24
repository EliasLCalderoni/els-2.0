import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, FileText, Trophy, TrendingUp } from "lucide-react";

const StatCard = ({ icon: Icon, label, value, color, trend }) => (
  <Card className="border-none shadow-md hover:shadow-lg transition-all duration-300">
    <CardContent className="p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[var(--text-secondary)] mb-1">{label}</p>
          <p className="text-3xl font-bold text-[var(--text-primary)]">{value}</p>
          {trend && (
            <div className="flex items-center gap-1 mt-2 text-sm text-[var(--success)]">
              <TrendingUp className="w-3 h-3" />
              <span>{trend}</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl ${color} bg-opacity-10`}>
          <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-')}`} />
        </div>
      </div>
    </CardContent>
  </Card>
);

export default function QuickStats({ homework, tests, attempts }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <StatCard
        icon={BookOpen}
        label="Pending Homework"
        value={homework?.length || 0}
        color="bg-[var(--primary)]"
      />
      <StatCard
        icon={FileText}
        label="Upcoming Tests"
        value={tests?.length || 0}
        color="bg-[var(--accent)]"
      />
      <StatCard
        icon={Trophy}
        label="Activities Completed"
        value={attempts?.length || 0}
        color="bg-[var(--success)]"
        trend={attempts?.length > 5 ? "Great progress!" : ""}
      />
    </div>
  );
}