import React, { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import WelcomeCard from "../components/dashboard/WelcomeCard";
import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const navigate = useNavigate();

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
    retry: false,
  });

  useEffect(() => {
    if (!userLoading && user && (!user.school_name || !user.grade || !user.class_section)) {
      navigate(createPageUrl("Onboarding"));
    }
  }, [user, userLoading, navigate]);

  const { data: allHomework } = useQuery({
    queryKey: ['homework'],
    queryFn: () => base44.entities.Homework.list('-due_date'),
    initialData: [],
    enabled: !!user?.school_name,
  });

  const homework = allHomework.filter(hw => 
    hw.grade === user?.grade && hw.class_section === user?.class_section
  );

  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a]">
        <Loader2 className="w-8 h-8 animate-spin text-red-500" />
      </div>
    );
  }

  if (!user || !user.school_name || !user.grade || !user.class_section) {
    return null;
  }

  const pendingHomework = homework.filter(h => h.status !== 'completed');
  const completedHomework = homework.filter(h => h.status === 'completed');
  const totalHomework = homework.length;
  const completionRate = totalHomework > 0 ? Math.round((completedHomework.length / totalHomework) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#0a0a0a] p-6 md:p-8 relative overflow-hidden">
      {/* Rose background pattern */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div className="absolute top-10 right-20 text-9xl">🌹</div>
        <div className="absolute bottom-20 left-10 text-9xl">🌹</div>
        <div className="absolute top-1/3 left-1/4 text-7xl">🌹</div>
        <div className="absolute bottom-1/3 right-1/4 text-7xl">🌹</div>
      </div>

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        <WelcomeCard user={user} />

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border border-zinc-800 bg-[#1a1a1a] shadow-xl">
            <CardContent className="p-6">
              <div className="space-y-2">
                <p className="text-sm font-medium text-zinc-400">Total Assignments</p>
                <p className="text-3xl font-semibold text-white">{totalHomework}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-zinc-800 bg-[#1a1a1a] shadow-xl">
            <CardContent className="p-6">
              <div className="space-y-2">
                <p className="text-sm font-medium text-zinc-400">Pending</p>
                <p className="text-3xl font-semibold text-red-400">{pendingHomework.length}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-zinc-800 bg-[#1a1a1a] shadow-xl">
            <CardContent className="p-6">
              <div className="space-y-2">
                <p className="text-sm font-medium text-zinc-400">Completion Rate</p>
                <p className="text-3xl font-semibold text-white">{completionRate}%</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Homework Lists */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="border border-zinc-800 bg-[#1a1a1a] shadow-xl">
            <CardContent className="p-6">
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-white">Pending Assignments</h2>
                <p className="text-sm text-zinc-400 mt-1">{pendingHomework.length} assignment{pendingHomework.length !== 1 ? 's' : ''} to complete</p>
              </div>
              
              {pendingHomework.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-zinc-500">All assignments completed</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingHomework.slice(0, 5).map((hw) => (
                    <div key={hw.id} className="p-4 border border-zinc-800 rounded-lg hover:bg-[#2a2a2a] transition-colors">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-white truncate">{hw.title}</h3>
                          <p className="text-sm text-zinc-400 mt-0.5">{hw.class_name}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <Badge variant="outline" className="text-xs whitespace-nowrap border-zinc-700 text-zinc-300">
                            {format(new Date(hw.due_date), 'MMM d')}
                          </Badge>
                          {hw.priority === 'high' && (
                            <span className="text-xs text-red-400 font-medium">High priority</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  {pendingHomework.length > 5 && (
                    <p className="text-sm text-zinc-500 text-center pt-2">
                      +{pendingHomework.length - 5} more assignment{pendingHomework.length - 5 !== 1 ? 's' : ''}
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border border-zinc-800 bg-[#1a1a1a] shadow-xl">
            <CardContent className="p-6">
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-white">Recently Completed</h2>
                <p className="text-sm text-zinc-400 mt-1">{completedHomework.length} assignment{completedHomework.length !== 1 ? 's' : ''} finished</p>
              </div>
              
              {completedHomework.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-zinc-500">No completed assignments yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {completedHomework.slice(0, 5).map((hw) => (
                    <div key={hw.id} className="p-4 border border-zinc-800 rounded-lg bg-[#2a2a2a]">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-white truncate">{hw.title}</h3>
                          <p className="text-sm text-zinc-400 mt-0.5">{hw.class_name}</p>
                        </div>
                        <Badge className="bg-red-900 text-red-100 text-xs whitespace-nowrap hover:bg-red-900">
                          Completed
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {completedHomework.length > 5 && (
                    <p className="text-sm text-zinc-500 text-center pt-2">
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