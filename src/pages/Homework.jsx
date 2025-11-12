import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import HomeworkList from "../components/homework/HomeworkList";
import TeacherHomeworkList from "../components/homework/TeacherHomeworkList";
import CreateHomeworkModal from "../components/homework/CreateHomeworkModal";

export default function Homework() {
  const [activeTab, setActiveTab] = useState("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const queryClient = useQueryClient();
  const [currentMode, setCurrentMode] = useState(() => {
    return localStorage.getItem('userMode') || 'student';
  });

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: homework = [], isLoading } = useQuery({
    queryKey: ['homework'],
    queryFn: () => base44.entities.Homework.list('-due_date'),
    initialData: [],
  });

  const isTeacher = currentMode === 'teacher';

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Homework.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['homework'] });
    },
  });

  const filteredHomework = homework.filter(hw => {
    if (activeTab === "all") return true;
    return hw.status === activeTab;
  });

  const theme = user?.theme || 'dark';
  const backgroundImage = user?.background_image || '';
  const blurBackground = user?.blur_background || false;
  
  const themeStyles = {
    dark: { bg: '#0a0a0a', card: '#1a1a1a', border: '#3f3f46', text: '#ffffff', textSecondary: '#a1a1aa' },
    medium: { bg: '#27272a', card: '#3f3f46', border: '#52525b', text: '#fafafa', textSecondary: '#d4d4d8' },
    light: { bg: '#f9fafb', card: '#ffffff', border: '#e5e7eb', text: '#111827', textSecondary: '#6b7280' }
  };
  const style = themeStyles[theme];
  const accent = user?.accent_color || '#ef4444';

  const getContrastColor = (hexColor) => {
    if (!hexColor) return '#ffffff';
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '#000000' : '#ffffff';
  };

  return (
    <div className="min-h-screen p-4 md:p-8 relative overflow-hidden" style={{ backgroundColor: style.bg }}>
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

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2" style={{ color: style.text }}>
              {isTeacher ? 'Manage Homework' : 'Homework'}
            </h1>
            <p style={{ color: style.textSecondary }}>
              All homework assignments
            </p>
          </div>
          
          {isTeacher && (
            <Button
              onClick={() => setShowCreateModal(true)}
              style={{ backgroundColor: accent, color: getContrastColor(accent) }}
            >
              <Plus className="w-5 h-5 mr-2" />
              Assign Homework
            </Button>
          )}
        </div>

        <div className="mb-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="shadow-xl border" style={{ backgroundColor: style.card, borderColor: style.border }}>
              <TabsTrigger 
                value="all" 
                style={{ 
                  color: activeTab === 'all' ? getContrastColor(accent) : style.textSecondary,
                  backgroundColor: activeTab === 'all' ? accent : 'transparent'
                }}
              >
                All
              </TabsTrigger>
              <TabsTrigger 
                value="pending" 
                style={{ 
                  color: activeTab === 'pending' ? getContrastColor(accent) : style.textSecondary,
                  backgroundColor: activeTab === 'pending' ? accent : 'transparent'
                }}
              >
                Pending
              </TabsTrigger>
              <TabsTrigger 
                value="in_progress" 
                style={{ 
                  color: activeTab === 'in_progress' ? getContrastColor(accent) : style.textSecondary,
                  backgroundColor: activeTab === 'in_progress' ? accent : 'transparent'
                }}
              >
                In Progress
              </TabsTrigger>
              <TabsTrigger 
                value="completed" 
                style={{ 
                  color: activeTab === 'completed' ? getContrastColor(accent) : style.textSecondary,
                  backgroundColor: activeTab === 'completed' ? accent : 'transparent'
                }}
              >
                Completed
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {isTeacher ? (
          <TeacherHomeworkList 
            homework={filteredHomework}
            isLoading={isLoading}
            theme={theme}
          />
        ) : (
          <HomeworkList 
            homework={filteredHomework}
            onStatusChange={(id, status) => updateMutation.mutate({ id, data: { status } })}
            isLoading={isLoading}
            theme={theme}
          />
        )}
      </div>

      {isTeacher && (
        <CreateHomeworkModal
          open={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          theme={theme}
        />
      )}
    </div>
  );
}