import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

import HomeworkList from "../components/homework/HomeworkList";
import TeacherHomeworkForm from "../components/teacher/TeacherHomeworkForm";

export default function ManageHomework() {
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Manage Homework</h1>
            <p className="text-gray-600 text-lg">Create and manage assignments for students</p>
          </div>
          <Button 
            onClick={() => setShowForm(!showForm)}
            className="bg-[var(--primary)] hover:bg-[var(--primary-light)] h-12 shadow-lg"
          >
            <Plus className="w-5 h-5 mr-2" />
            Create Homework
          </Button>
        </div>

        {showForm && (
          <TeacherHomeworkForm
            homework={editingHomework}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingHomework(null);
            }}
            isLoading={createMutation.isPending || updateMutation.isPending}
          />
        )}

        <HomeworkList 
          homework={homework}
          onEdit={handleEdit}
          onDelete={deleteMutation.mutate}
          onStatusChange={(id, status) => updateMutation.mutate({ id, data: { status } })}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}