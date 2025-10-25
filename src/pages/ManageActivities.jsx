import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Sparkles, Edit, Trash2 } from "lucide-react";

import GenerateActivityForm from "../components/teacher/GenerateActivityForm";

export default function ManageActivities() {
  const [showForm, setShowForm] = useState(false);
  const queryClient = useQueryClient();

  const { data: activities, isLoading } = useQuery({
    queryKey: ['activities'],
    queryFn: () => base44.entities.Activity.list(),
    initialData: [],
  });

  const { data: homework } = useQuery({
    queryKey: ['homework'],
    queryFn: () => base44.entities.Homework.list(),
    initialData: [],
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Activity.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    },
  });

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800 border-green-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'hard': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)] p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">Manage Activities</h1>
            <p className="text-[var(--text-secondary)]">Create AI-powered practice activities from homework</p>
          </div>
          <Button 
            onClick={() => setShowForm(!showForm)}
            className="bg-[var(--primary)] hover:bg-[var(--primary-light)]"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Generate Activity
          </Button>
        </div>

        {showForm && (
          <GenerateActivityForm
            homework={homework}
            onCancel={() => setShowForm(false)}
            onSuccess={() => {
              setShowForm(false);
              queryClient.invalidateQueries({ queryKey: ['activities'] });
            }}
          />
        )}

        {activities.length === 0 ? (
          <Card className="border-none shadow-md">
            <CardContent className="p-12 text-center">
              <Sparkles className="w-16 h-16 mx-auto mb-4 text-[var(--text-secondary)]" />
              <p className="text-[var(--text-secondary)] text-lg mb-4">
                No activities created yet
              </p>
              <Button onClick={() => setShowForm(true)} className="bg-[var(--primary)]">
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Activity
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activities.map((activity) => (
              <Card key={activity.id} className="border-none shadow-md hover:shadow-lg transition-all">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{activity.title}</CardTitle>
                    <Badge className={getDifficultyColor(activity.difficulty)}>
                      {activity.difficulty}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-[var(--text-secondary)]">{activity.description}</p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[var(--text-secondary)]">{activity.subject}</span>
                    <span className="text-[var(--text-secondary)]">
                      {activity.questions?.length || 0} questions
                    </span>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="w-full"
                    onClick={() => deleteMutation.mutate(activity.id)}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}