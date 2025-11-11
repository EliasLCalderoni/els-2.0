import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import WelcomeCard from "../components/dashboard/WelcomeCard";
import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, ChevronDown, ChevronUp, Calendar, FileText, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function Dashboard() {
  const navigate = useNavigate();
  const [expandedHomework, setExpandedHomework] = useState(false);
  const [selectedHomework, setSelectedHomework] = useState(null);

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
    <div className="min-h-screen p-6 md:p-8 relative overflow-hidden" style={{ backgroundColor: style.bg }}>
      {/* Background Image */}
      {backgroundImage && (
        <>
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ 
              backgroundImage: `url(${backgroundImage})`,
              filter: blurBackground ? 'blur(8px)' : 'none',
              transform: blurBackground ? 'scale(1.1)' : 'none'
            }}
          />
          <div className="absolute inset-0 bg-black/60" />
        </>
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

        {/* Pending Homework Collapsible Section */}
        <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <CardContent className="p-0">
            <button
              onClick={() => setExpandedHomework(!expandedHomework)}
              className="w-full p-6 flex items-center justify-between hover:opacity-80 transition-opacity"
            >
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-red-900/30">
                  <FileText className="w-5 h-5 text-red-400" />
                </div>
                <div className="text-left">
                  <h2 className="text-lg font-semibold" style={{ color: style.text }}>Pending Assignments</h2>
                  <p className="text-sm mt-0.5" style={{ color: style.textSecondary }}>
                    {pendingHomework.length} assignment{pendingHomework.length !== 1 ? 's' : ''} to complete
                  </p>
                </div>
              </div>
              {expandedHomework ? (
                <ChevronUp className="w-6 h-6" style={{ color: style.textSecondary }} />
              ) : (
                <ChevronDown className="w-6 h-6" style={{ color: style.textSecondary }} />
              )}
            </button>

            {expandedHomework && (
              <div className="px-6 pb-6 border-t" style={{ borderColor: style.border }}>
                {pendingHomework.length === 0 ? (
                  <div className="py-12 text-center">
                    <p style={{ color: style.textSecondary }}>All assignments completed! 🎉</p>
                  </div>
                ) : (
                  <div className="space-y-2 mt-4">
                    {pendingHomework.map((hw) => (
                      <button
                        key={hw.id}
                        onClick={() => setSelectedHomework(hw)}
                        className="w-full text-left p-3 rounded-lg border hover:opacity-80 transition-all"
                        style={{ 
                          borderColor: style.border, 
                          backgroundColor: theme === 'dark' ? '#0f0f0f' : theme === 'medium' ? '#27272a' : '#f9fafb' 
                        }}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-medium flex-1" style={{ color: style.text }}>{hw.title}</span>
                          <div className="flex items-center gap-2">
                            {hw.priority === 'high' && (
                              <Badge className="bg-red-900 text-red-100 text-xs">High</Badge>
                            )}
                            <span className="text-xs whitespace-nowrap" style={{ color: style.textSecondary }}>
                              {format(new Date(hw.due_date), 'MMM d')}
                            </span>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Homework Detail Modal */}
      <Dialog open={!!selectedHomework} onOpenChange={() => setSelectedHomework(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <DialogHeader>
            <div className="flex items-start justify-between gap-4">
              <DialogTitle className="text-2xl flex-1" style={{ color: style.text }}>
                {selectedHomework?.title}
              </DialogTitle>
              <button
                onClick={() => setSelectedHomework(null)}
                className="p-1 rounded-lg hover:bg-opacity-80 transition-colors"
                style={{ color: style.textSecondary }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </DialogHeader>

          {selectedHomework && (
            <div className="space-y-6 pt-4">
              <div className="flex items-center gap-3 flex-wrap">
                <Badge variant="outline" style={{ borderColor: style.border, color: style.textSecondary }}>
                  {selectedHomework.class_name}
                </Badge>
                {selectedHomework.priority === 'high' && (
                  <Badge className="bg-red-900 text-red-100">High Priority</Badge>
                )}
                <div className="flex items-center gap-1 text-sm" style={{ color: style.textSecondary }}>
                  <Calendar className="w-4 h-4" />
                  Due {format(new Date(selectedHomework.due_date), 'MMM d, yyyy')}
                </div>
              </div>

              {selectedHomework.description && (
                <div>
                  <h3 className="text-sm font-semibold mb-2" style={{ color: style.text }}>Description</h3>
                  <p style={{ color: style.textSecondary }}>{selectedHomework.description}</p>
                </div>
              )}

              {selectedHomework.content_text && (
                <div>
                  <h3 className="text-sm font-semibold mb-2" style={{ color: style.text }}>Instructions</h3>
                  <div className="p-4 rounded-lg border whitespace-pre-wrap" style={{ 
                    backgroundColor: theme === 'light' ? '#f3f4f6' : style.bg, 
                    borderColor: style.border,
                    color: style.text 
                  }}>
                    {selectedHomework.content_text}
                  </div>
                </div>
              )}

              {selectedHomework.file_url && (
                <div>
                  <h3 className="text-sm font-semibold mb-2" style={{ color: style.text }}>Attached File</h3>
                  <div className="p-4 rounded-lg border" style={{ 
                    backgroundColor: theme === 'light' ? '#f3f4f6' : style.bg, 
                    borderColor: style.border 
                  }}>
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-red-400" />
                      <a 
                        href={selectedHomework.file_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-red-400 hover:underline"
                      >
                        View attached file
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}