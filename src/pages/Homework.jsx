import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus } from "lucide-react";
import HomeworkList from "../components/homework/HomeworkList";
import HomeworkForm from "../components/homework/HomeworkForm";

export default function Homework() {
  const [activeTab, setActiveTab] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editingHomework, setEditingHomework] = useState(null);
  
  const queryClient = useQueryClient();

  const { data: homework, isLoading } = useQuery({
    queryKey: ['homework'],
    queryFn: () => base44.entities.Homework.list('-due_date'),
    initialData: [],
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Homework.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['homework'] });
      setShowForm(false);
      setEditingHomework(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Homework.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['homework'] });
      setShowForm(false);
      setEditingHomework(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Homework.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['homework'] });
    },
  });

  const handleSubmit = (data) => {
    if (editingHomework) {
      updateMutation.mutate({ id: editingHomework.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (hw) => {
    setEditingHomework(hw);
    setShowForm(true);
  };

  const filteredHomework = homework.filter(hw => {
    if (activeTab === "all") return true;
    return hw.status === activeTab;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Homework</h1>
            <p className="text-gray-600">Track and manage your assignments</p>
          </div>
          <Button 
            onClick={() => setShowForm(!showForm)}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Homework
          </Button>
        </div>

        {showForm && (
          <HomeworkForm
            homework={editingHomework}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingHomework(null);
            }}
            isLoading={createMutation.isPending || updateMutation.isPending}
          />
        )}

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
          onEdit={handleEdit}
          onDelete={deleteMutation.mutate}
          onStatusChange={(id, status) => updateMutation.mutate({ id, data: { status } })}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}