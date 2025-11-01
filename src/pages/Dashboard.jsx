import React, { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

import WelcomeCard from "../components/dashboard/WelcomeCard";
import TodaySchedule from "../components/dashboard/TodaySchedule";
import QuickStats from "../components/dashboard/QuickStats";
import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();

  const { data: user, isLoading: userLoading, error } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
    retry: false,
  });

  // Check if not authenticated
  useEffect(() => {
    if (!userLoading && (error || !user)) {
      navigate(createPageUrl("Login"));
    }
  }, [user, userLoading, error, navigate]);

  // Check if user needs onboarding
  useEffect(() => {
    if (!userLoading && user && (!user.school_name || !user.grade)) {
      navigate(createPageUrl("Onboarding"));
    }
  }, [user, userLoading, navigate]);

  const { data: schedules } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => base44.entities.Schedule.filter({ created_by: user?.email }),
    initialData: [],
    enabled: !!user?.school_name,
  });

  const { data: homework } = useQuery({
    queryKey: ['homework'],
    queryFn: async () => {
      const allHomework = await base44.entities.Homework.list('-due_date');
      return allHomework.filter(h => 
        (!h.assigned_to || h.assigned_to === user?.email) &&
        h.created_by === user?.email
      );
    },
    initialData: [],
    enabled: !!user?.school_name,
  });

  const { data: tests } = useQuery({
    queryKey: ['tests'],
    queryFn: async () => {
      const allTests = await base44.entities.Test.list('-date');
      return allTests.filter(t => 
        (!t.assigned_to || t.assigned_to === user?.email) &&
        t.created_by === user?.email
      );
    },
    initialData: [],
    enabled: !!user?.school_name,
  });

  const { data: attempts } = useQuery({
    queryKey: ['attempts'],
    queryFn: () => base44.entities.ActivityAttempt.filter({ created_by: user?.email }),
    initialData: [],
    enabled: !!user?.school_name,
  });

  // Show loading while checking user
  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <Loader2 className="w-12 h-12 animate-spin text-indigo-600" />
      </div>
    );
  }

  // Don't render if user needs onboarding or not authenticated
  if (!user || !user.school_name || !user.grade) {
    return null;
  }

  const today = format(new Date(), 'EEEE');
  const todaySchedule = schedules.filter(s => s.day_of_week === today);
  
  const pendingHomework = homework.filter(h => h.status !== 'completed');
  const upcomingTests = tests.filter(t => t.status === 'upcoming');

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <WelcomeCard user={user} />

        {todaySchedule.length > 0 && (
          <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Today's Schedule</h2>
              <TodaySchedule schedules={todaySchedule} />
            </CardContent>
          </Card>
        )}
        
        <QuickStats 
          homework={pendingHomework}
          tests={upcomingTests}
          attempts={attempts}
        />
      </div>
    </div>
  );
}