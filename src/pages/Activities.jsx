import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Gamepad2, Trophy, Clock, Play } from "lucide-react";

import GamePlay from "../components/activities/GamePlay";

export default function Activities() {
  const [selectedActivity, setSelectedActivity] = useState(null);

  const { data: activities, isLoading } = useQuery({
    queryKey: ['activities'],
    queryFn: () => base44.entities.Activity.list(),
    initialData: [],
  });

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800 border-green-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'hard': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (selectedActivity) {
    return (
      <GamePlay 
        activity={selectedActivity}
        onExit={() => setSelectedActivity(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)] p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">
            Learning Activities
          </h1>
          <p className="text-[var(--text-secondary)]">
            Test your knowledge with interactive mini-games
          </p>
        </div>

        {activities.length === 0 ? (
          <Card className="border-none shadow-md">
            <CardContent className="p-12 text-center">
              <Gamepad2 className="w-16 h-16 mx-auto mb-4 text-[var(--text-secondary)]" />
              <p className="text-[var(--text-secondary)] text-lg">
                No activities available yet. Check back soon!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activities.map((activity) => (
              <Card 
                key={activity.id} 
                className="border-none shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden"
              >
                <div 
                  className="h-32 bg-gradient-to-br from-[var(--primary)] to-[var(--primary-light)] relative"
                >
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Gamepad2 className="w-16 h-16 text-white opacity-20" />
                  </div>
                </div>

                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-xl font-bold text-[var(--text-primary)]">
                      {activity.title}
                    </h3>
                    <Badge className={getDifficultyColor(activity.difficulty)}>
                      {activity.difficulty}
                    </Badge>
                  </div>

                  <p className="text-[var(--text-secondary)] mb-4">
                    {activity.description}
                  </p>

                  <div className="flex items-center gap-4 text-sm text-[var(--text-secondary)] mb-4">
                    <div className="flex items-center gap-1">
                      <Trophy className="w-4 h-4" />
                      <span>{activity.subject}</span>
                    </div>
                    {activity.time_limit && (
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{activity.time_limit}s</span>
                      </div>
                    )}
                  </div>

                  <Button 
                    onClick={() => setSelectedActivity(activity)}
                    className="w-full bg-[var(--primary)] hover:bg-[var(--primary-light)]"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Start Activity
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