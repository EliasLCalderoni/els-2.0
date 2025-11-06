import React, { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

import WelcomeCard from "../components/dashboard/WelcomeCard";
import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, BookOpen, Calendar as CalendarIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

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

  const pendingHomework = homework.filter(h => h.status !== 'completed');
  const completedHomework = homework.filter(h => h.status === 'completed');

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <WelcomeCard user={user} />

        {/* Homework Overview */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Pending Homework</h2>
                  <p className="text-sm text-gray-600">{pendingHomework.length} assignment{pendingHomework.length !== 1 ? 's' : ''} to complete</p>
                </div>
              </div>
              
              {pendingHomework.length === 0 ? (
                <p className="text-gray-500 text-center py-8">All caught up! 🎉</p>
              ) : (
                <div className="space-y-2">
                  {pendingHomework.slice(0, 3).map((hw) => (
                    <div key={hw.id} className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{hw.title}</h3>
                          <p className="text-sm text-gray-600">{hw.class_name}</p>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          <CalendarIcon className="w-3 h-3 mr-1" />
                          {format(new Date(hw.due_date), 'MMM d')}
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {pendingHomework.length > 3 && (
                    <p className="text-xs text-gray-500 text-center pt-2">
                      + {pendingHomework.length - 3} more
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Completed</h2>
                  <p className="text-sm text-gray-600">{completedHomework.length} assignment{completedHomework.length !== 1 ? 's' : ''} done</p>
                </div>
              </div>
              
              {completedHomework.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No completed homework yet</p>
              ) : (
                <div className="space-y-2">
                  {completedHomework.slice(0, 3).map((hw) => (
                    <div key={hw.id} className="p-3 bg-green-50 rounded-lg">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{hw.title}</h3>
                          <p className="text-sm text-gray-600">{hw.class_name}</p>
                        </div>
                        <Badge className="bg-green-100 text-green-800 text-xs">
                          Done
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {completedHomework.length > 3 && (
                    <p className="text-xs text-gray-500 text-center pt-2">
                      + {completedHomework.length - 3} more
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}