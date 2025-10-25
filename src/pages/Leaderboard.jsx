
import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy, Medal, Award, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Leaderboard() {
  const [viewType, setViewType] = useState("individual");

  const { data: attempts, isLoading } = useQuery({
    queryKey: ['attempts'],
    queryFn: () => base44.entities.ActivityAttempt.list('-score'),
    initialData: [],
  });

  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list(),
    initialData: [],
  });

  const getDisplayName = (email, fullName) => {
    const user = users.find(u => u.email === email);
    if (user?.anonymous_leaderboard) {
      return "Anonymous";
    }
    return fullName || "Student";
  };

  const getIndividualLeaderboard = () => {
    const studentScores = {};
    
    attempts.forEach(attempt => {
      const key = attempt.created_by; // Use created_by (email) as the key
      const displayName = getDisplayName(attempt.created_by, attempt.student_name);
      
      if (!studentScores[key]) {
        studentScores[key] = {
          name: displayName,
          email: attempt.created_by, // Store email for potential later use if needed
          school: attempt.school,
          totalScore: 0,
          activities: 0,
          averageScore: 0
        };
      }
      
      studentScores[key].totalScore += attempt.score;
      studentScores[key].activities += 1;
    });

    return Object.values(studentScores)
      .map(student => ({
        ...student,
        averageScore: student.totalScore / student.activities
      }))
      .sort((a, b) => b.totalScore - a.totalScore)
      .slice(0, 20);
  };

  const getSchoolLeaderboard = () => {
    const schoolScores = {};
    
    attempts.forEach(attempt => {
      const key = attempt.school;
      if (!schoolScores[key]) {
        schoolScores[key] = {
          school: key,
          totalScore: 0,
          participants: new Set(),
          activities: 0
        };
      }
      
      schoolScores[key].totalScore += attempt.score;
      schoolScores[key].participants.add(attempt.created_by); // Use created_by for unique participant count
      schoolScores[key].activities += 1;
    });

    return Object.values(schoolScores)
      .map(school => ({
        ...school,
        participantCount: school.participants.size,
        averageScore: school.totalScore / school.activities
      }))
      .sort((a, b) => b.totalScore - a.totalScore)
      .slice(0, 10);
  };

  const individualLeaderboard = getIndividualLeaderboard();
  const schoolLeaderboard = getSchoolLeaderboard();

  const getRankIcon = (rank) => {
    switch(rank) {
      case 1: return <Trophy className="w-6 h-6 text-yellow-500" />;
      case 2: return <Medal className="w-6 h-6 text-gray-400" />;
      case 3: return <Award className="w-6 h-6 text-orange-600" />;
      default: return <span className="w-6 h-6 flex items-center justify-center text-[var(--text-secondary)] font-bold">{rank}</span>;
    }
  };

  const getRankBadge = (rank) => {
    switch(rank) {
      case 1: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 2: return 'bg-gray-100 text-gray-800 border-gray-200';
      case 3: return 'bg-orange-100 text-orange-800 border-orange-200';
      default: return 'bg-blue-50 text-blue-700 border-blue-100';
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)] p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Trophy className="w-8 h-8 text-[var(--primary)]" />
            <h1 className="text-3xl font-bold text-[var(--text-primary)]">
              Leaderboard
            </h1>
          </div>
          <p className="text-[var(--text-secondary)]">
            See how you stack up against other students and schools
          </p>
        </div>

        <div className="mb-6">
          <Tabs value={viewType} onValueChange={setViewType}>
            <TabsList className="bg-white shadow-sm">
              <TabsTrigger value="individual">Individual Rankings</TabsTrigger>
              <TabsTrigger value="school">School Rankings</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {viewType === "individual" ? (
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle>Top Students</CardTitle>
            </CardHeader>
            <CardContent>
              {individualLeaderboard.length === 0 ? (
                <p className="text-center text-[var(--text-secondary)] py-8">
                  No activity attempts yet. Be the first to play!
                </p>
              ) : (
                <div className="space-y-3">
                  {individualLeaderboard.map((student, index) => {
                    const rank = index + 1;
                    return (
                      <div
                        key={student.email} // Use email as key for individual students
                        className={`flex items-center gap-4 p-4 rounded-xl transition-all duration-200 ${
                          rank <= 3 ? 'bg-gradient-to-r from-gray-50 to-white shadow-md' : 'hover:bg-gray-50'
                        }`}
                      >
                        <div className="w-12 flex justify-center">
                          {getRankIcon(rank)}
                        </div>

                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="font-semibold text-[var(--text-primary)]">
                              {student.name}
                            </h3>
                            {rank <= 3 && (
                              <Badge className={getRankBadge(rank)}>
                                #{rank}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-[var(--text-secondary)]">
                            {student.school} • {student.activities} activities completed
                          </p>
                        </div>

                        <div className="text-right">
                          <div className="text-2xl font-bold text-[var(--primary)]">
                            {student.totalScore}
                          </div>
                          <div className="text-xs text-[var(--text-secondary)]">
                            Avg: {student.averageScore.toFixed(1)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle>Top Schools</CardTitle>
            </CardHeader>
            <CardContent>
              {schoolLeaderboard.length === 0 ? (
                <p className="text-center text-[var(--text-secondary)] py-8">
                  No school data available yet
                </p>
              ) : (
                <div className="space-y-3">
                  {schoolLeaderboard.map((school, index) => {
                    const rank = index + 1;
                    return (
                      <div
                        key={school.school}
                        className={`flex items-center gap-4 p-4 rounded-xl transition-all duration-200 ${
                          rank <= 3 ? 'bg-gradient-to-r from-gray-50 to-white shadow-md' : 'hover:bg-gray-50'
                        }`}
                      >
                        <div className="w-12 flex justify-center">
                          {getRankIcon(rank)}
                        </div>

                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="font-semibold text-[var(--text-primary)]">
                              {school.school}
                            </h3>
                            {rank <= 3 && (
                              <Badge className={getRankBadge(rank)}>
                                #{rank}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-[var(--text-secondary)]">
                            {school.participantCount} students • {school.activities} activities
                          </p>
                        </div>

                        <div className="text-right">
                          <div className="text-2xl font-bold text-[var(--primary)]">
                            {school.totalScore}
                          </div>
                          <div className="text-xs text-[var(--text-secondary)]">
                            Avg: {school.averageScore.toFixed(1)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
