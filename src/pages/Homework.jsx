import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import HomeworkList from "../components/homework/HomeworkList";

export default function Homework() {
  const [activeTab, setActiveTab] = useState("all");
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: allHomework, isLoading } = useQuery({
    queryKey: ['homework'],
    queryFn: () => base44.entities.Homework.list('-due_date'),
    initialData: [],
  });

  const homework = allHomework.filter(hw => 
    hw.grade === user?.grade && hw.class_section === user?.class_section
  );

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
  
  const themeStyles = {
    dark: { bg: '#0a0a0a', card: '#1a1a1a', border: '#3f3f46', text: '#ffffff', textSecondary: '#a1a1aa' },
    medium: { bg: '#27272a', card: '#3f3f46', border: '#52525b', text: '#fafafa', textSecondary: '#d4d4d8' },
    light: { bg: '#f9fafb', card: '#ffffff', border: '#e5e7eb', text: '#111827', textSecondary: '#6b7280' }
  };
  const style = themeStyles[theme];

  return (
    <div className="min-h-screen p-4 md:p-8 relative overflow-hidden" style={{ backgroundColor: style.bg }}>
      {/* Background Image */}
      {backgroundImage && (
        <>
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${backgroundImage})` }}
          />
          <div className="absolute inset-0 bg-black/60" />
        </>
      )}

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2" style={{ color: style.text }}>Homework</h1>
          <p style={{ color: style.textSecondary }}>
            Assignments for Grade {user?.grade}, Class {user?.class_section}
          </p>
        </div>

        <div className="mb-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="shadow-xl border" style={{ backgroundColor: style.card, borderColor: style.border }}>
              <TabsTrigger value="all" className="data-[state=active]:bg-red-900 data-[state=active]:text-white" style={{ color: style.textSecondary }}>All</TabsTrigger>
              <TabsTrigger value="pending" className="data-[state=active]:bg-red-900 data-[state=active]:text-white" style={{ color: style.textSecondary }}>Pending</TabsTrigger>
              <TabsTrigger value="in_progress" className="data-[state=active]:bg-red-900 data-[state=active]:text-white" style={{ color: style.textSecondary }}>In Progress</TabsTrigger>
              <TabsTrigger value="completed" className="data-[state=active]:bg-red-900 data-[state=active]:text-white" style={{ color: style.textSecondary }}>Completed</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <HomeworkList 
          homework={filteredHomework}
          onStatusChange={(id, status) => updateMutation.mutate({ id, data: { status } })}
          isLoading={isLoading}
          theme={theme}
        />
      </div>
    </div>
  );
}