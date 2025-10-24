import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { format, isToday, isTomorrow, isPast, startOfDay } from "date-fns";
import { Calendar, BookOpen, FileText, Trophy, Clock, AlertCircle } from "lucide-react";

import WelcomeCard from "../components/dashboard/WelcomeCard";
import TodaySchedule from "../components/dashboard/TodaySchedule";
import UpcomingHomework from "../components/dashboard/UpcomingHomework";
import UpcomingTests from "../components/dashboard/UpcomingTests";
import QuickStats from "../components/dashboard/QuickStats";

export default function Dashboard() {
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: schedules } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => base44.entities.Schedule.list(),
    initialData: [],
  });

  const { data: homework } = useQuery({
    queryKey: ['homework'],
    queryFn: () => base44.entities.Homework.list('-due_date'),
    initialData: [],
  });

  const { data: tests } = useQuery({
    queryKey: ['tests'],
    queryFn: () => base44.entities.Test.list('-date'),
    initialData: [],
  });

  const { data: attempts } = useQuery({
    queryKey: ['attempts'],
    queryFn: () => base44.entities.ActivityAttempt.filter({ created_by: user?.email }),
    initialData: [],
  });

  const today = format(new Date(), 'EEEE');
  const todaySchedule = schedules.filter(s => s.day_of_week === today);
  
  const pendingHomework = homework.filter(h => h.status !== 'completed');
  const upcomingTests = tests.filter(t => t.status === 'upcoming');

  return (
    <div className="min-h-screen bg-[var(--background)] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <WelcomeCard user={user} />
        
        <QuickStats 
          homework={pendingHomework}
          tests={upcomingTests}
          attempts={attempts}
        />

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <TodaySchedule schedules={todaySchedule} />
            <UpcomingHomework homework={pendingHomework} />
          </div>
          
          <div>
            <UpcomingTests tests={upcomingTests} />
          </div>
        </div>
      </div>
    </div>
  );
}