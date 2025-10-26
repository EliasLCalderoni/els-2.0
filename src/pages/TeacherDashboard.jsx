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
      color: "#4F46E5",
      link: createPageUrl("ManageHomework")
    },
    {
      title: "Total Tests",
      value: tests.length,
      icon: FileText,
      color: "#8B5CF6",
      link: createPageUrl("ManageTests")
    },
    {
      title: "Activities",
      value: activities.length,
      icon: Gamepad2,
      color: "#10B981",
      link: createPageUrl("ManageActivities")
    },
    {
      title: "Student Attempts",
      value: attempts.length,
      icon: Users,
      color: "#F59E0B",
      link: createPageUrl("StudentProgress")
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Teacher Dashboard
          </h1>
          <p className="text-gray-600 text-lg">
            Manage your classes and track student progress
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <Link key={stat.title} to={stat.link}>
              <Card className="border-0 shadow-lg hover:shadow-2xl transition-all duration-300 bg-white/80 backdrop-blur group hover:scale-105">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-2 font-medium">{stat.title}</p>
                      <p className="text-4xl font-bold text-gray-900">{stat.value}</p>
                    </div>
                    <div 
                      className="p-4 rounded-2xl transition-all duration-300 group-hover:scale-110"
                      style={{ backgroundColor: `${stat.color}15` }}
                    >
                      <stat.icon className="w-7 h-7" style={{ color: stat.color }} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6 mt-8">
          <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
            <CardHeader className="border-b border-gray-100">
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-3">
              <Link to={createPageUrl("ManageHomework")}>
                <Button className="w-full justify-start h-12 bg-white hover:bg-gray-50 text-gray-900 border-2 shadow-sm" variant="outline">
                  <BookOpen className="w-5 h-5 mr-3" />
                  Create New Homework
                </Button>
              </Link>
              <Link to={createPageUrl("ManageTests")}>
                <Button className="w-full justify-start h-12 bg-white hover:bg-gray-50 text-gray-900 border-2 shadow-sm" variant="outline">
                  <FileText className="w-5 h-5 mr-3" />
                  Create New Test
                </Button>
              </Link>
              <Link to={createPageUrl("ManageActivities")}>
                <Button className="w-full justify-start h-12 bg-white hover:bg-gray-50 text-gray-900 border-2 shadow-sm" variant="outline">
                  <Gamepad2 className="w-5 h-5 mr-3" />
                  Create New Activity
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
            <CardHeader className="border-b border-gray-100">
              <CardTitle className="text-lg">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <p className="text-gray-600">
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