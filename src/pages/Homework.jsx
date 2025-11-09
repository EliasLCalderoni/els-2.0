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

  return (
    <div className="min-h-screen bg-[#2a2a2a] p-4 md:p-8 relative overflow-hidden">
      {/* Knight silhouette background */}
      <div className="absolute inset-0 opacity-5 pointer-events-none flex items-center justify-center">
        <div className="text-[40rem] leading-none">♞</div>
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Homework</h1>
          <p className="text-zinc-400">
            Assignments for Grade {user?.grade}, Class {user?.class_section}
          </p>
        </div>

        <div className="mb-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="bg-[#1a1a1a] shadow-xl border border-zinc-800">
              <TabsTrigger value="all" className="data-[state=active]:bg-red-900 data-[state=active]:text-white text-zinc-400">All</TabsTrigger>
              <TabsTrigger value="pending" className="data-[state=active]:bg-red-900 data-[state=active]:text-white text-zinc-400">Pending</TabsTrigger>
              <TabsTrigger value="in_progress" className="data-[state=active]:bg-red-900 data-[state=active]:text-white text-zinc-400">In Progress</TabsTrigger>
              <TabsTrigger value="completed" className="data-[state=active]:bg-red-900 data-[state=active]:text-white text-zinc-400">Completed</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <HomeworkList 
          homework={filteredHomework}
          onStatusChange={(id, status) => updateMutation.mutate({ id, data: { status } })}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}