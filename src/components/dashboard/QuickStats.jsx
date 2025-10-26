import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, FileText, Trophy, TrendingUp } from "lucide-react";

const StatCard = ({ icon: Icon, label, value, color, trend }) => (
  <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-white/80 backdrop-blur group hover:scale-105">
    <CardContent className="p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-2 font-medium">{label}</p>
          <p className="text-4xl font-bold text-gray-900 mb-2">{value}</p>
          {trend && (
            <div className="flex items-center gap-1 text-sm text-green-600 font-medium">
              <TrendingUp className="w-4 h-4" />
              <span>{trend}</span>
            </div>
          )}
        </div>
        <div 
          className={`p-4 rounded-2xl transition-all duration-300 group-hover:scale-110`}
          style={{ 
            backgroundColor: `${color}15`,
          }}
        >
          <Icon className="w-7 h-7" style={{ color }} />
        </div>
      </div>
    </CardContent>
  </Card>
);

export default function QuickStats({ homework, tests, attempts }) {
  const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#4F46E5';
  const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#FF6B6B';
  const successColor = getComputedStyle(document.documentElement).getPropertyValue('--success').trim() || '#10B981';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <StatCard
        icon={BookOpen}
        label="Pending Homework"
        value={homework?.length || 0}
        color={primaryColor}
      />
      <StatCard
        icon={FileText}
        label="Upcoming Tests"
        value={tests?.length || 0}
        color={accentColor}
      />
      <StatCard
        icon={Trophy}
        label="Activities Completed"
        value={attempts?.length || 0}
        color={successColor}
        trend={attempts?.length > 5 ? "Great progress!" : ""}
      />
    </div>
  );
}