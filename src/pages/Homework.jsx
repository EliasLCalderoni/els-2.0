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

  // Filter homework to show only assignments for this student's grade and class section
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Homework</h1>
          <p className="text-gray-600">
            Assignments for Grade {user?.grade}, Class {user?.class_section}
          </p>
        </div>

        <div className="mb-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="bg-white shadow-sm">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="in_progress">In Progress</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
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