import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { UserCheck, X, Check, Users, BookOpen, School as SchoolIcon, TrendingUp, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

export default function PrincipalDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const queryClient = useQueryClient();

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: verifications = [] } = useQuery({
    queryKey: ['teacherVerifications'],
    queryFn: () => base44.entities.TeacherVerification.list('-created_date'),
    enabled: !!user,
  });

  const { data: allUsers = [] } = useQuery({
    queryKey: ['allUsers'],
    queryFn: () => base44.entities.User.list(),
    enabled: !!user,
  });

  const { data: homework = [] } = useQuery({
    queryKey: ['homework'],
    queryFn: () => base44.entities.Homework.list('-created_date'),
    enabled: !!user,
  });

  const { data: progress = [] } = useQuery({
    queryKey: ['studentProgress'],
    queryFn: () => base44.entities.StudentProgress.list(),
    enabled: !!user,
  });

  const approveMutation = useMutation({
    mutationFn: async (verificationId) => {
      const verification = verifications.find(v => v.id === verificationId);
      
      await base44.entities.TeacherVerification.update(verificationId, {
        status: 'approved',
        verified_by: user.email,
        verified_date: new Date().toISOString()
      });

      // Update user to grant teacher access
      const teacher = allUsers.find(u => u.email === verification.teacher_email);
      if (teacher) {
        await base44.entities.User.update(teacher.id, {
          is_teacher_verified: true,
          role_type: 'teacher'
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacherVerifications'] });
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      toast.success("Teacher verified successfully!");
      setSelectedRequest(null);
    }
  });

  const rejectMutation = useMutation({
    mutationFn: async () => {
      await base44.entities.TeacherVerification.update(selectedRequest.id, {
        status: 'rejected',
        verified_by: user.email,
        verified_date: new Date().toISOString(),
        rejection_reason: rejectionReason
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacherVerifications'] });
      toast.success("Request rejected");
      setSelectedRequest(null);
      setRejectionReason("");
    }
  });

  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (user?.role_type !== 'principal') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        <Card className="border-zinc-800 bg-zinc-900">
          <CardContent className="p-12 text-center">
            <X className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Access Denied</h2>
            <p className="text-zinc-400">You don't have permission to access this page.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const schoolVerifications = verifications.filter(v => v.school_id === user.school_id);
  const pendingVerifications = schoolVerifications.filter(v => v.status === 'pending');
  
  const schoolStudents = allUsers.filter(u => 
    u.school_id === user.school_id && u.role_type === 'student'
  );
  
  const schoolTeachers = allUsers.filter(u => 
    u.school_id === user.school_id && u.role_type === 'teacher' && u.is_teacher_verified
  );

  const schoolHomework = homework.filter(hw => hw.school_id === user.school_id);
  
  // Calculate school-wide statistics
  const completedAssignments = progress.filter(p => p.status === 'completed').length;
  const onTimeCompletion = progress.filter(p => {
    if (p.status !== 'completed') return false;
    const hw = homework.find(h => h.id === p.homework_id);
    if (!hw) return false;
    const completedDate = new Date(p.submission_date);
    const dueDate = new Date(hw.due_date);
    return completedDate <= dueDate;
  }).length;

  const lateCompletion = completedAssignments - onTimeCompletion;
  const totalDue = progress.filter(p => {
    const hw = homework.find(h => h.id === p.homework_id);
    if (!hw) return false;
    return new Date(hw.due_date) < new Date();
  }).length;
  const notCompleted = totalDue - completedAssignments;

  const completionData = [
    { name: 'On Time', value: onTimeCompletion, color: '#22c55e' },
    { name: 'Late', value: lateCompletion, color: '#f97316' },
    { name: 'Not Completed', value: notCompleted, color: '#dc2626' }
  ].filter(item => item.value > 0);

  return (
    <div className="min-h-screen p-6 md:p-8 bg-zinc-950">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Principal Dashboard
          </h1>
          <p className="text-zinc-400">
            {user.school_name} • Administrative Controls
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-zinc-900 border border-zinc-800">
            <TabsTrigger value="overview" className="data-[state=active]:bg-indigo-600">
              <TrendingUp className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="verifications" className="data-[state=active]:bg-indigo-600">
              <UserCheck className="w-4 h-4 mr-2" />
              Teacher Requests
              {pendingVerifications.length > 0 && (
                <Badge className="ml-2 bg-red-600">{pendingVerifications.length}</Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="border-zinc-800 bg-zinc-900">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-2">
                    <Users className="w-5 h-5 text-blue-400" />
                    <p className="text-sm text-zinc-400">Students</p>
                  </div>
                  <p className="text-3xl font-bold text-white">{schoolStudents.length}</p>
                </CardContent>
              </Card>

              <Card className="border-zinc-800 bg-zinc-900">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-2">
                    <UserCheck className="w-5 h-5 text-green-400" />
                    <p className="text-sm text-zinc-400">Teachers</p>
                  </div>
                  <p className="text-3xl font-bold text-white">{schoolTeachers.length}</p>
                </CardContent>
              </Card>

              <Card className="border-zinc-800 bg-zinc-900">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-2">
                    <BookOpen className="w-5 h-5 text-purple-400" />
                    <p className="text-sm text-zinc-400">Assignments</p>
                  </div>
                  <p className="text-3xl font-bold text-white">{schoolHomework.length}</p>
                </CardContent>
              </Card>

              <Card className="border-zinc-800 bg-zinc-900">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-2">
                    <TrendingUp className="w-5 h-5 text-yellow-400" />
                    <p className="text-sm text-zinc-400">Completion Rate</p>
                  </div>
                  <p className="text-3xl font-bold text-white">
                    {totalDue > 0 ? Math.round((completedAssignments / totalDue) * 100) : 0}%
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card className="border-zinc-800 bg-zinc-900">
              <CardHeader>
                <CardTitle className="text-white">School-Wide Performance</CardTitle>
              </CardHeader>
              <CardContent>
                {completionData.length === 0 ? (
                  <div className="text-center py-12">
                    <SchoolIcon className="w-16 h-16 text-zinc-700 mx-auto mb-4" />
                    <p className="text-zinc-400">No data available yet</p>
                  </div>
                ) : (
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={completionData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {completionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: '#18181b', borderColor: '#3f3f46' }} />
                        <Legend wrapperStyle={{ color: '#ffffff' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="verifications" className="space-y-6">
            {pendingVerifications.length === 0 ? (
              <Card className="border-zinc-800 bg-zinc-900">
                <CardContent className="p-12 text-center">
                  <UserCheck className="w-16 h-16 text-zinc-700 mx-auto mb-4" />
                  <p className="text-lg text-white mb-2">No Pending Requests</p>
                  <p className="text-zinc-400">All teacher verification requests have been processed</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {pendingVerifications.map((verification) => (
                  <Card key={verification.id} className="border-zinc-800 bg-zinc-900">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-12 h-12 rounded-full bg-indigo-900 flex items-center justify-center">
                              <UserCheck className="w-6 h-6 text-indigo-400" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-lg text-white">
                                {verification.teacher_name}
                              </h3>
                              <p className="text-sm text-zinc-400">{verification.teacher_email}</p>
                            </div>
                          </div>

                          <div className="space-y-2 mb-4">
                            <p className="text-sm text-zinc-400">Classes to teach:</p>
                            <div className="grid grid-cols-2 gap-2">
                              {verification.classes_taught?.map((cls, idx) => (
                                <div key={idx} className="p-2 rounded bg-zinc-800 border border-zinc-700">
                                  <p className="text-sm font-medium text-white">{cls.subject}</p>
                                  <p className="text-xs text-zinc-400">
                                    Grade {cls.grade}{cls.section}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            onClick={() => approveMutation.mutate(verification.id)}
                            disabled={approveMutation.isPending}
                            className="bg-green-600 hover:bg-green-700 text-white"
                          >
                            <Check className="w-4 h-4 mr-1" />
                            Approve
                          </Button>
                          <Button
                            onClick={() => setSelectedRequest(verification)}
                            variant="outline"
                            className="border-red-600 text-red-400 hover:bg-red-900/20"
                          >
                            <X className="w-4 h-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle className="text-white">Reject Teacher Request</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-zinc-400 text-sm">
              Please provide a reason for rejecting this teacher verification request.
            </p>
            <Textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Enter rejection reason..."
              className="bg-zinc-800 border-zinc-700 text-white h-32"
            />
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedRequest(null);
                  setRejectionReason("");
                }}
                className="flex-1 border-zinc-700 text-white"
              >
                Cancel
              </Button>
              <Button
                onClick={() => rejectMutation.mutate()}
                disabled={!rejectionReason.trim() || rejectMutation.isPending}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
              >
                {rejectMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Rejecting...
                  </>
                ) : (
                  'Confirm Rejection'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}