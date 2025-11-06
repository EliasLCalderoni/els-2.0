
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

  useEffect(() => {
    if (!userLoading && (error || !user)) {
      navigate(createPageUrl("Login"));
    }
  }, [user, userLoading, error, navigate]);

  useEffect(() => {
    // Redirect to onboarding if user hasn't completed setup
    if (!userLoading && user && (!user.is_verified || !user.school_name || !user.grade || !user.class_section)) {
      navigate(createPageUrl("Onboarding"));
    }
  }, [user, userLoading, navigate]);

  const { data: allHomework } = useQuery({
    queryKey: ['homework'],
    queryFn: () => base44.entities.Homework.list('-due_date'),
    initialData: [],
    enabled: !!user?.school_name,
  });

  // Filter homework to show only assignments for this student's grade and class section
  const homework = allHomework.filter(hw => 
    hw.grade === user?.grade && hw.class_section === user?.class_section
  );

  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!user || !user.is_verified || !user.school_name || !user.grade || !user.class_section) {
    return null;
  }

  const pendingHomework = homework.filter(h => h.status !== 'completed');
  const completedHomework = homework.filter(h => h.status === 'completed');
  const totalHomework = homework.length;
  const completionRate = totalHomework > 0 ? Math.round((completedHomework.length / totalHomework) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <WelcomeCard user={user} />

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border border-gray-200 bg-white shadow-sm">
            <CardContent className="p-6">
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-500">Total Assignments</p>
                <p className="text-3xl font-semibold text-gray-900">{totalHomework}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-gray-200 bg-white shadow-sm">
            <CardContent className="p-6">
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-500">Pending</p>
                <p className="text-3xl font-semibold text-gray-900">{pendingHomework.length}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-gray-200 bg-white shadow-sm">
            <CardContent className="p-6">
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-500">Completion Rate</p>
                <p className="text-3xl font-semibold text-gray-900">{completionRate}%</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Homework Lists */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="border border-gray-200 bg-white shadow-sm">
            <CardContent className="p-6">
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-gray-900">Pending Assignments</h2>
                <p className="text-sm text-gray-500 mt-1">{pendingHomework.length} assignment{pendingHomework.length !== 1 ? 's' : ''} to complete</p>
              </div>
              
              {pendingHomework.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-gray-400">All assignments completed</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingHomework.slice(0, 5).map((hw) => (
                    <div key={hw.id} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-gray-900 truncate">{hw.title}</h3>
                          <p className="text-sm text-gray-500 mt-0.5">{hw.class_name}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <Badge variant="outline" className="text-xs whitespace-nowrap border-gray-300">
                            {format(new Date(hw.due_date), 'MMM d')}
                          </Badge>
                          {hw.priority === 'high' && (
                            <span className="text-xs text-red-600 font-medium">High priority</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  {pendingHomework.length > 5 && (
                    <p className="text-sm text-gray-500 text-center pt-2">
                      +{pendingHomework.length - 5} more assignment{pendingHomework.length - 5 !== 1 ? 's' : ''}
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border border-gray-200 bg-white shadow-sm">
            <CardContent className="p-6">
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-gray-900">Recently Completed</h2>
                <p className="text-sm text-gray-500 mt-1">{completedHomework.length} assignment{completedHomework.length !== 1 ? 's' : ''} finished</p>
              </div>
              
              {completedHomework.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-gray-400">No completed assignments yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {completedHomework.slice(0, 5).map((hw) => (
                    <div key={hw.id} className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-gray-900 truncate">{hw.title}</h3>
                          <p className="text-sm text-gray-500 mt-0.5">{hw.class_name}</p>
                        </div>
                        <Badge className="bg-gray-900 text-white text-xs whitespace-nowrap hover:bg-gray-900">
                          Completed
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {completedHomework.length > 5 && (
                    <p className="text-sm text-gray-500 text-center pt-2">
                      +{completedHomework.length - 5} more assignment{completedHomework.length - 5 !== 1 ? 's' : ''}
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
