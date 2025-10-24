import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

import TestList from "../components/tests/TestList";
import TestForm from "../components/tests/TestForm";

export default function Tests() {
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

  const upcomingTests = tests.filter(t => t.status === 'upcoming');
  const completedTests = tests.filter(t => t.status === 'completed');

  return (
    <div className="min-h-screen bg-[var(--background)] p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">Tests & Exams</h1>
            <p className="text-[var(--text-secondary)]">Track your assessments and grades</p>
          </div>
          <Button 
            onClick={() => setShowForm(!showForm)}
            className="bg-[var(--primary)] hover:bg-[var(--primary-light)]"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Test
          </Button>
        </div>

        {showForm && (
          <TestForm
            test={editingTest}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingTest(null);
            }}
            isLoading={createMutation.isPending || updateMutation.isPending}
          />
        )}

        <div className="space-y-8">
          <div>
            <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-4">
              Upcoming Tests
            </h2>
            <TestList 
              tests={upcomingTests}
              onEdit={handleEdit}
              onDelete={deleteMutation.mutate}
              onStatusChange={(id, status) => updateMutation.mutate({ id, data: { status } })}
              isLoading={isLoading}
            />
          </div>

          {completedTests.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-4">
                Completed Tests
              </h2>
              <TestList 
                tests={completedTests}
                onEdit={handleEdit}
                onDelete={deleteMutation.mutate}
                isLoading={isLoading}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}