import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, FileText, Users, Gamepad2 } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";

export default function TeacherDashboard() {
  const { data: homework } = useQuery({
    queryKey: ['homework'],
    queryFn: () => base44.entities.Homework.list(),
    initialData: [],
  });

  const { data: tests } = useQuery({
    queryKey: ['tests'],
    queryFn: () => base44.entities.Test.list(),
    initialData: [],
  });

  const { data: activities } = useQuery({
    queryKey: ['activities'],
    queryFn: () => base44.entities.Activity.list(),
    initialData: [],
  });

  const { data: attempts } = useQuery({
    queryKey: ['attempts'],
    queryFn: () => base44.entities.ActivityAttempt.list(),
    initialData: [],
  });

  const stats = [
    {
      title: "Total Homework",
      value: homework.length,
      icon: BookOpen,
      color: "bg-blue-500",
      link: createPageUrl("ManageHomework")
    },
    {
      title: "Total Tests",
      value: tests.length,
      icon: FileText,
      color: "bg-purple-500",
      link: createPageUrl("ManageTests")
    },
    {
      title: "Activities",
      value: activities.length,
      icon: Gamepad2,
      color: "bg-green-500",
      link: createPageUrl("ManageActivities")
    },
    {
      title: "Student Attempts",
      value: attempts.length,
      icon: Users,
      color: "bg-orange-500",
      link: createPageUrl("StudentProgress")
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--background)] p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">
            Teacher Dashboard
          </h1>
          <p className="text-[var(--text-secondary)]">
            Manage your classes and track student progress
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <Link key={stat.title} to={stat.link}>
              <Card className="border-none shadow-md hover:shadow-xl transition-all duration-300">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-[var(--text-secondary)] mb-1">{stat.title}</p>
                      <p className="text-3xl font-bold text-[var(--text-primary)]">{stat.value}</p>
                    </div>
                    <div className={`p-3 rounded-xl ${stat.color} bg-opacity-10`}>
                      <stat.icon className={`w-6 h-6 ${stat.color.replace('bg-', 'text-')}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6 mt-8">
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link to={createPageUrl("ManageHomework")}>
                <Button className="w-full justify-start" variant="outline">
                  <BookOpen className="w-4 h-4 mr-2" />
                  Create New Homework
                </Button>
              </Link>
              <Link to={createPageUrl("ManageTests")}>
                <Button className="w-full justify-start" variant="outline">
                  <FileText className="w-4 h-4 mr-2" />
                  Create New Test
                </Button>
              </Link>
              <Link to={createPageUrl("ManageActivities")}>
                <Button className="w-full justify-start" variant="outline">
                  <Gamepad2 className="w-4 h-4 mr-2" />
                  Create New Activity
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[var(--text-secondary)]">
                {attempts.length > 0 
                  ? `${attempts.length} student attempts on activities`
                  : "No recent student activity"}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}