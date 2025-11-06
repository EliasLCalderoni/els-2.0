import React, { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Shield, Users, CheckCircle, XCircle, Mail, School, Award } from "lucide-react";
import { format } from "date-fns";

export default function Operator() {
  const navigate = useNavigate();

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  // Redirect if not the operator
  useEffect(() => {
    if (!userLoading && user && user.email !== 'elias.l.calderoni@gmail.com') {
      navigate(createPageUrl("Dashboard"));
    }
  }, [user, userLoading, navigate]);

  const { data: allUsers, isLoading: usersLoading } = useQuery({
    queryKey: ['allUsers'],
    queryFn: () => base44.entities.User.list('-created_date'),
    initialData: [],
    enabled: user?.email === 'elias.l.calderoni@gmail.com',
  });

  if (userLoading || usersLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (user?.email !== 'elias.l.calderoni@gmail.com') {
    return null;
  }

  const verifiedUsers = allUsers.filter(u => u.is_verified);
  const unverifiedUsers = allUsers.filter(u => !u.is_verified);
  const students = allUsers.filter(u => u.role_type === 'student');
  const teachers = allUsers.filter(u => u.role_type === 'teacher');

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg">
            <Shield className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Operator Dashboard</h1>
            <p className="text-gray-600">System administrator panel</p>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="border border-gray-200 bg-white shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <Users className="w-8 h-8 text-indigo-600" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Users</p>
                  <p className="text-2xl font-semibold text-gray-900">{allUsers.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-gray-200 bg-white shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-8 h-8 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Verified</p>
                  <p className="text-2xl font-semibold text-gray-900">{verifiedUsers.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-gray-200 bg-white shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <XCircle className="w-8 h-8 text-red-600" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Unverified</p>
                  <p className="text-2xl font-semibold text-gray-900">{unverifiedUsers.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-gray-200 bg-white shadow-sm">
            <CardContent className="p-6">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-2">Roles</p>
                <div className="flex gap-2">
                  <Badge className="bg-blue-100 text-blue-800">
                    {students.length} Students
                  </Badge>
                  <Badge className="bg-purple-100 text-purple-800">
                    {teachers.length} Teachers
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Users List */}
        <Card className="border border-gray-200 bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <Users className="w-5 h-5" />
              All Registered Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-gray-200">
                  <tr className="text-left">
                    <th className="pb-3 px-4 text-sm font-semibold text-gray-600">Email</th>
                    <th className="pb-3 px-4 text-sm font-semibold text-gray-600">Full Name</th>
                    <th className="pb-3 px-4 text-sm font-semibold text-gray-600">Role</th>
                    <th className="pb-3 px-4 text-sm font-semibold text-gray-600">School</th>
                    <th className="pb-3 px-4 text-sm font-semibold text-gray-600">Grade/Class</th>
                    <th className="pb-3 px-4 text-sm font-semibold text-gray-600">Status</th>
                    <th className="pb-3 px-4 text-sm font-semibold text-gray-600">Registered</th>
                  </tr>
                </thead>
                <tbody>
                  {allUsers.map((u) => (
                    <tr key={u.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-900">{u.email || 'No email'}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm text-gray-900">{u.full_name || 'N/A'}</span>
                      </td>
                      <td className="py-4 px-4">
                        {u.role_type ? (
                          <Badge className={u.role_type === 'teacher' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}>
                            {u.role_type}
                          </Badge>
                        ) : (
                          <span className="text-sm text-gray-400">N/A</span>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <School className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-600">{u.school_name || 'N/A'}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <Award className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-600">
                            {u.grade && u.class_section ? `Grade ${u.grade}, Class ${u.class_section}` : 'N/A'}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        {u.is_verified ? (
                          <Badge className="bg-green-100 text-green-800 border-green-200">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Verified
                          </Badge>
                        ) : (
                          <Badge className="bg-red-100 text-red-800 border-red-200">
                            <XCircle className="w-3 h-3 mr-1" />
                            Unverified
                          </Badge>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm text-gray-500">
                          {format(new Date(u.created_date), 'MMM d, yyyy')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {allUsers.length === 0 && (
                <div className="py-12 text-center">
                  <p className="text-gray-400">No users found</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}