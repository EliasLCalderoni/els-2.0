import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Award, Calendar } from "lucide-react";
import { format } from "date-fns";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Grades() {
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: tests } = useQuery({
    queryKey: ['tests'],
    queryFn: async () => {
      const allTests = await base44.entities.Test.list('-date');
      return allTests.filter(t => 
        t.status === 'completed' && 
        t.grade !== undefined && 
        (!t.assigned_to || t.assigned_to === user?.email)
      );
    },
    initialData: [],
    enabled: !!user,
  });

  // Calculate overall statistics
  const totalTests = tests.length;
  const totalPoints = tests.reduce((sum, t) => sum + (t.grade || 0), 0);
  const totalPossible = tests.reduce((sum, t) => sum + (t.total_points || 0), 0);
  const overallPercentage = totalPossible > 0 ? (totalPoints / totalPossible) * 100 : 0;

  // Group by class
  const gradesByClass = tests.reduce((acc, test) => {
    if (!acc[test.class_name]) {
      acc[test.class_name] = [];
    }
    acc[test.class_name].push(test);
    return acc;
  }, {});

  // Calculate class averages
  const classAverages = Object.entries(gradesByClass).map(([className, classTests]) => {
    const classTotal = classTests.reduce((sum, t) => sum + (t.grade || 0), 0);
    const classPossible = classTests.reduce((sum, t) => sum + (t.total_points || 0), 0);
    const percentage = classPossible > 0 ? (classTotal / classPossible) * 100 : 0;
    return {
      class: className,
      percentage: percentage,
      count: classTests.length
    };
  });

  // Prepare chart data
  const chartData = tests
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map(test => ({
      date: format(new Date(test.date), 'MMM d'),
      grade: test.total_points > 0 ? percentageToGermanGrade((test.grade / test.total_points) * 100) : 6,
      name: test.title
    }));

  // German grading system converter
  const percentageToGermanGrade = (percentage) => {
    if (percentage >= 95) return 1.0;  // 1+ (sehr gut)
    if (percentage >= 90) return 1.3;  // 1
    if (percentage >= 85) return 1.7;  // 1-
    if (percentage >= 80) return 2.0;  // 2+ (gut)
    if (percentage >= 75) return 2.3;  // 2
    if (percentage >= 70) return 2.7;  // 2-
    if (percentage >= 65) return 3.0;  // 3+ (befriedigend)
    if (percentage >= 60) return 3.3;  // 3
    if (percentage >= 55) return 3.7;  // 3-
    if (percentage >= 50) return 4.0;  // 4+ (ausreichend)
    if (percentage >= 45) return 4.3;  // 4
    if (percentage >= 40) return 4.7;  // 4-
    if (percentage >= 35) return 5.0;  // 5+ (mangelhaft)
    if (percentage >= 30) return 5.3;  // 5
    if (percentage >= 25) return 5.7;  // 5-
    return 6.0;  // 6 (ungenügend)
  };

  const formatGermanGrade = (grade) => {
    if (grade === Math.floor(grade)) {
      return grade.toFixed(0);
    }
    if (grade % 1 === 0.3) {
      return Math.floor(grade) + '+';
    }
    if (grade % 1 === 0.7) {
      return Math.ceil(grade) + '-';
    }
    return grade.toFixed(1);
  };

  const getGradeColor = (grade) => {
    if (grade <= 2.0) return 'text-green-600 bg-green-50 border-green-200';
    if (grade <= 3.0) return 'text-blue-600 bg-blue-50 border-blue-200';
    if (grade <= 4.0) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getGradeDescription = (grade) => {
    if (grade <= 1.5) return 'sehr gut';
    if (grade <= 2.5) return 'gut';
    if (grade <= 3.5) return 'befriedigend';
    if (grade <= 4.5) return 'ausreichend';
    if (grade <= 5.5) return 'mangelhaft';
    return 'ungenügend';
  };

  const getTrend = () => {
    if (tests.length < 2) return null;
    const recentTests = tests.slice(0, 3);
    const recentAvg = recentTests.reduce((sum, t) => 
      sum + percentageToGermanGrade(t.total_points > 0 ? (t.grade / t.total_points) * 100 : 0), 0
    ) / recentTests.length;
    
    const olderTests = tests.slice(3, 6);
    if (olderTests.length === 0) return null;
    const olderAvg = olderTests.reduce((sum, t) => 
      sum + percentageToGermanGrade(t.total_points > 0 ? (t.grade / t.total_points) * 100 : 0), 0
    ) / olderTests.length;
    
    // Note: In German system, lower is better, so we reverse the logic
    return olderAvg - recentAvg;
  };

  const trend = getTrend();
  const overallGrade = percentageToGermanGrade(overallPercentage);

  return (
    <div className="min-h-screen bg-[var(--background)] p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Award className="w-8 h-8 text-[var(--primary)]" />
            <h1 className="text-3xl font-bold text-[var(--text-primary)]">
              My Grades
            </h1>
          </div>
          <p className="text-[var(--text-secondary)]">
            Track your academic performance and progress
          </p>
        </div>

        {/* Overall Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-purple-100">
            <CardContent className="p-6 text-center">
              <Award className="w-8 h-8 mx-auto mb-2 text-purple-600" />
              <div className="text-3xl font-bold text-purple-900">
                {formatGermanGrade(overallGrade)}
              </div>
              <div className="text-sm text-purple-700 font-medium capitalize">
                {getGradeDescription(overallGrade)}
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-blue-100">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-blue-900">
                {overallPercentage.toFixed(1)}%
              </div>
              <div className="text-sm text-blue-700 font-medium">Average Score</div>
              <Progress value={overallPercentage} className="mt-2 h-2" />
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-green-100">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-green-900">{totalTests}</div>
              <div className="text-sm text-green-700 font-medium">Tests Taken</div>
              <div className="text-xs text-green-600 mt-1">
                {totalPoints} / {totalPossible} points
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-amber-50 to-amber-100">
            <CardContent className="p-6 text-center">
              {trend !== null ? (
                <>
                  <div className="flex items-center justify-center gap-2">
                    {trend > 0 ? (
                      <TrendingUp className="w-8 h-8 text-green-600" />
                    ) : (
                      <TrendingDown className="w-8 h-8 text-red-600" />
                    )}
                  </div>
                  <div className={`text-2xl font-bold ${trend > 0 ? 'text-green-900' : 'text-red-900'}`}>
                    {Math.abs(trend).toFixed(1)}
                  </div>
                  <div className="text-sm text-amber-700 font-medium">
                    {trend > 0 ? 'Improving' : 'Declining'}
                  </div>
                </>
              ) : (
                <div className="text-sm text-amber-700">Not enough data</div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Performance Chart */}
        {chartData.length > 0 && (
          <Card className="border-0 shadow-lg mb-8">
            <CardHeader>
              <CardTitle>Performance Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[1, 6]} reversed />
                  <Tooltip />
                  <Line 
                    type="monotone" 
                    dataKey="grade" 
                    stroke="var(--primary)" 
                    strokeWidth={3}
                    dot={{ fill: 'var(--primary)', r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Grades by Class */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Class Averages</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {classAverages.length > 0 ? (
                classAverages.map((cls, index) => {
                  const grade = percentageToGermanGrade(cls.percentage);
                  return (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-medium text-[var(--text-primary)]">
                          {cls.class}
                        </span>
                        <div className="flex items-center gap-2">
                          <Badge className={getGradeColor(grade)}>
                            {formatGermanGrade(grade)}
                          </Badge>
                          <span className="text-sm font-bold text-[var(--text-primary)]">
                            {cls.percentage.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                      <Progress value={cls.percentage} className="h-2" />
                      <div className="text-xs text-[var(--text-secondary)]">
                        {cls.count} test{cls.count !== 1 ? 's' : ''} • {getGradeDescription(grade)}
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-center text-[var(--text-secondary)] py-8">
                  No grades recorded yet
                </p>
              )}
            </CardContent>
          </Card>

          {/* Recent Grades */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Recent Tests</CardTitle>
            </CardHeader>
            <CardContent>
              {tests.length > 0 ? (
                <div className="space-y-3">
                  {tests.slice(0, 5).map((test) => {
                    const percentage = test.total_points > 0 ? (test.grade / test.total_points) * 100 : 0;
                    const grade = percentageToGermanGrade(percentage);
                    return (
                      <div key={test.id} className="p-3 rounded-lg border border-[var(--border)]">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <h3 className="font-semibold text-[var(--text-primary)]">
                              {test.title}
                            </h3>
                            <p className="text-sm text-[var(--text-secondary)]">
                              {test.class_name}
                            </p>
                          </div>
                          <Badge className={getGradeColor(grade)}>
                            {formatGermanGrade(grade)}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                            <Calendar className="w-3 h-3" />
                            {format(new Date(test.date), 'MMM d, yyyy')}
                          </div>
                          <span className="font-bold text-[var(--text-primary)]">
                            {test.grade}/{test.total_points} ({percentage.toFixed(1)}%)
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-center text-[var(--text-secondary)] py-8">
                  No completed tests yet
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}