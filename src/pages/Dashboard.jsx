import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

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
    queryFn: async () => {
      const allHomework = await base44.entities.Homework.list('-due_date');
      return allHomework.filter(h => !h.assigned_to || h.assigned_to === user?.email);
    },
    initialData: [],
    enabled: !!user,
  });

  const { data: tests } = useQuery({
    queryKey: ['tests'],
    queryFn: async () => {
      const allTests = await base44.entities.Test.list('-date');
      return allTests.filter(t => !t.assigned_to || t.assigned_to === user?.email);
    },
    initialData: [],
    enabled: !!user,
  });

  const { data: attempts } = useQuery({
    queryKey: ['attempts'],
    queryFn: () => base44.entities.ActivityAttempt.filter({ created_by: user?.email }),
    initialData: [],
    enabled: !!user,
  });

  const today = format(new Date(), 'EEEE');
  const todaySchedule = schedules.filter(s => s.day_of_week === today);
  
  const pendingHomework = homework.filter(h => h.status !== 'completed');
  const upcomingTests = tests.filter(t => t.status === 'upcoming');

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <WelcomeCard user={user} />
        
        <QuickStats 
          homework={pendingHomework}
          tests={upcomingTests}
          attempts={attempts}
        />

        <Accordion type="multiple" defaultValue={["schedule", "homework", "tests"]} className="space-y-4">
          <AccordionItem value="schedule" className="border-none">
            <AccordionTrigger className="bg-white rounded-t-xl px-6 py-4 hover:no-underline shadow-md transition-all hover:shadow-lg [&[data-state=open]]:rounded-b-none">
              <h2 className="text-xl font-bold text-gray-900">Today's Schedule</h2>
            </AccordionTrigger>
            <AccordionContent className="bg-white rounded-b-xl shadow-md data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up">
              <div className="px-6 pb-6">
                <TodaySchedule schedules={todaySchedule} />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="homework" className="border-none">
            <AccordionTrigger className="bg-white rounded-t-xl px-6 py-4 hover:no-underline shadow-md transition-all hover:shadow-lg [&[data-state=open]]:rounded-b-none">
              <h2 className="text-xl font-bold text-gray-900">
                Pending Homework ({pendingHomework.length})
              </h2>
            </AccordionTrigger>
            <AccordionContent className="bg-white rounded-b-xl shadow-md data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up">
              <div className="px-6 pb-6">
                <UpcomingHomework homework={pendingHomework} />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="tests" className="border-none">
            <AccordionTrigger className="bg-white rounded-t-xl px-6 py-4 hover:no-underline shadow-md transition-all hover:shadow-lg [&[data-state=open]]:rounded-b-none">
              <h2 className="text-xl font-bold text-gray-900">
                Upcoming Tests ({upcomingTests.length})
              </h2>
            </AccordionTrigger>
            <AccordionContent className="bg-white rounded-b-xl shadow-md data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up">
              <div className="px-6 pb-6">
                <UpcomingTests tests={upcomingTests} />
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  );
}