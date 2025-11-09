
import React, { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useNavigate }1 from "react-router-dom";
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

  const theme = user?.theme || 'dark';
  const backgroundImage = user?.background_image || '';
  const blurBackground = user?.blur_background || false;
  const gradientColors = user?.bg_gradient_colors;

  const themeStyles = {
    dark: { bg: '#0a0a0a', card: '#1a1a1a', border: '#3f3f46', text: '#ffffff', textSecondary: '#a1a1aa' },
    medium: { bg: '#27272a', card: '#3f3f46', border: '#52525b', text: '#fafafa', textSecondary: '#d4d4d8' },
    light: { bg: '#f9fafb', card: '#ffffff', border: '#e5e7eb', text: '#111827', textSecondary: '#6b7280' }
  };
  const style = themeStyles[theme];

  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: style.bg }}>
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
    <div className="min-h-screen p-6 md:p-8 relative overflow-hidden" style={{ backgroundColor: 'transparent' }}>
      {/* Background Image */}
      {backgroundImage && (
        <>
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ 
              backgroundImage: `url(${backgroundImage})`,
              filter: blurBackground ? 'blur(8px)' : 'none'
            }}
          />
          <div className="absolute inset-0 bg-black/60" />
        </>
      )}

      {/* Rose vine background - only in dark mode without custom background */}
      {theme === 'dark' && !backgroundImage && (
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <path d="M 0,100 Q 200,50 400,100 T 800,100" stroke="#dc2626" strokeWidth="2" fill="none" opacity="0.3"/>
            <circle cx="100" cy="80" r="15" fill="#dc2626" opacity="0.4"/>
            <circle cx="300" cy="120" r="12" fill="#dc2626" opacity="0.4"/>
            <circle cx="500" cy="80" r="18" fill="#dc2626" opacity="0.4"/>
            <circle cx="700" cy="110" r="14" fill="#dc2626" opacity="0.4"/>
            
            <path d="M 100,300 Q 300,250 500,300 T 900,300" stroke="#dc2626" strokeWidth="2" fill="none" opacity="0.3"/>
            <circle cx="200" cy="280" r="16" fill="#dc2626" opacity="0.4"/>
            <circle cx="400" cy="320" r="13" fill="#dc2626" opacity="0.4"/>
            <circle cx="600" cy="280" r="17" fill="#dc2626" opacity="0.4"/>
            
            <path d="M 0,500 Q 250,450 500,500 T 1000,500" stroke="#dc2626" strokeWidth="2" fill="none" opacity="0.3"/>
            <circle cx="150" cy="480" r="14" fill="#dc2626" opacity="0.4"/>
            <circle cx="350" cy="520" r="15" fill="#dc2626" opacity="0.4"/>
            <circle cx="550" cy="480" r="16" fill="#dc2626" opacity="0.4"/>
            <circle cx="750" cy="510" r="13" fill="#dc2626" opacity="0.4"/>
          </svg>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        <WelcomeCard user={user} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardContent className="p-6">
              <div className="space-y-2">
                <p className="text-sm font-medium" style={{ color: style.textSecondary }}>Total Assignments</p>
                <p className="text-3xl font-semibold" style={{ color: style.text }}>{totalHomework}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardContent className="p-6">
              <div className="space-y-2">
                <p className="text-sm font-medium" style={{ color: style.textSecondary }}>Pending</p>
                <p className="text-3xl font-semibold text-red-400">{pendingHomework.length}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardContent className="p-6">
              <div className="space-y-2">
                <p className="text-sm font-medium" style={{ color: style.textSecondary }}>Completion Rate</p>
                <p className="text-3xl font-semibold" style={{ color: style.text }}>{completionRate}%</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardContent className="p-6">
              <div className="mb-6">
                <h2 className="text-lg font-semibold" style={{ color: style.text }}>Pending Assignments</h2>
                <p className="text-sm mt-1" style={{ color: style.textSecondary }}>{pendingHomework.length} assignment{pendingHomework.length !== 1 ? 's' : ''} to complete</p>
              </div>
              
              {pendingHomework.length === 0 ? (
                <div className="py-12 text-center">
                  <p style={{ color: style.textSecondary }}>All assignments completed</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingHomework.slice(0, 5).map((hw) => (
                    <div key={hw.id} className="p-4 border rounded-lg hover:opacity-80 transition-colors" style={{ borderColor: style.border, backgroundColor: theme === 'dark' ? '#0f0f0f' : theme === 'medium' ? '#27272a' : '#f9fafb' }}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium truncate" style={{ color: style.text }}>{hw.title}</h3>
                          <p className="text-sm mt-0.5" style={{ color: style.textSecondary }}>{hw.class_name}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <Badge variant="outline" className="text-xs whitespace-nowrap" style={{ borderColor: style.border, color: style.textSecondary }}>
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
                    <p className="text-sm text-center pt-2" style={{ color: style.textSecondary }}>
                      +{pendingHomework.length - 5} more assignment{pendingHomework.length - 5 !== 1 ? 's' : ''}
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardContent className="p-6">
              <div className="mb-6">
                <h2 className="text-lg font-semibold" style={{ color: style.text }}>Recently Completed</h2>
                <p className="text-sm mt-1" style={{ color: style.textSecondary }}>{completedHomework.length} assignment{completedHomework.length !== 1 ? 's' : ''} finished</p>
              </div>
              
              {completedHomework.length === 0 ? (
                <div className="py-12 text-center">
                  <p style={{ color: style.textSecondary }}>No completed assignments yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {completedHomework.slice(0, 5).map((hw) => (
                    <div key={hw.id} className="p-4 border rounded-lg" style={{ borderColor: style.border, backgroundColor: theme === 'dark' ? '#0f0f0f' : theme === 'medium' ? '#27272a' : '#f3f4f6' }}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium truncate" style={{ color: style.text }}>{hw.title}</h3>
                          <p className="text-sm mt-0.5" style={{ color: style.textSecondary }}>{hw.class_name}</p>
                        </div>
                        <Badge className="bg-red-900 text-red-100 text-xs whitespace-nowrap hover:bg-red-900">
                          Completed
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {completedHomework.length > 5 && (
                    <p className="text-sm text-center pt-2" style={{ color: style.textSecondary }}>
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
