import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

import TestList from "../components/tests/TestList";
import TeacherTestForm from "../components/teacher/TeacherTestForm";

export default function ManageTests() {
  const [showForm, setShowForm] = useState(false);
  const [editingTest, setEditingTest] = useState(null);
  
  const queryClient = useQueryClient();

  const { data: tests, isLoading } = useQuery({
    queryKey: ['tests'],
    queryFn: () => base44.entities.Test.list('-date'),
    initialData: [],
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Test.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tests'] });
      setShowForm(false);
      setEditingTest(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Test.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tests'] });
      setShowForm(false);
      setEditingTest(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Test.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tests'] });
    },
  });

  const handleSubmit = (data) => {
    if (editingTest) {
      updateMutation.mutate({ id: editingTest.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (test) => {
    setEditingTest(test);
    setShowForm(true);
  };

  return (
    <div className="min-h-screen bg-[var(--background)] p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">Manage Tests</h1>
            <p className="text-[var(--text-secondary)]">Create and manage tests for students</p>
          </div>
          <Button 
            onClick={() => setShowForm(!showForm)}
            className="bg-[var(--primary)] hover:bg-[var(--primary-light)]"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Test
          </Button>
        </div>

        {showForm && (
          <TeacherTestForm
            test={editingTest}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingTest(null);
            }}
            isLoading={createMutation.isPending || updateMutation.isPending}
          />
        )}

        <TestList 
          tests={tests}
          onEdit={handleEdit}
          onDelete={deleteMutation.mutate}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}