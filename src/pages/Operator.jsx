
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

  const theme = user?.theme || 'dark';
  const backgroundImage = user?.background_image || '';
  
  const themeStyles = {
    dark: { bg: '#0a0a0a', card: '#1a1a1a', border: '#3f3f46', text: '#ffffff', textSecondary: '#a1a1aa' },
    medium: { bg: '#27272a', card: '#3f3f46', border: '#52525b', text: '#fafafa', textSecondary: '#d4d4d8' },
    light: { bg: '#f9fafb', card: '#ffffff', border: '#e5e7eb', text: '#111827', textSecondary: '#6b7280' }
  };
  const style = themeStyles[theme];

  const { data: allUsers, isLoading: usersLoading } = useQuery({
    queryKey: ['allUsers'],
    queryFn: () => base44.entities.User.list('-created_date'),
    initialData: [],
    enabled: user?.email === 'elias.l.calderoni@gmail.com',
  });

  if (userLoading || usersLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: style.bg }}>
        <Loader2 className="w-8 h-8 animate-spin text-red-500" />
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
    <div className="min-h-screen p-6 md:p-8 relative overflow-hidden" style={{ backgroundColor: style.bg }}>
      {/* Background Image */}
      {backgroundImage && (
        <>
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${backgroundImage})` }}
          />
          <div className="absolute inset-0 bg-black/60" />
        </>
      )}

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg">
            <Shield className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold" style={{ color: style.text }}>Operator Dashboard</h1>
            <p style={{ color: style.textSecondary }}>System administrator panel</p>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="shadow-sm" style={{ border: `1px solid ${style.border}`, backgroundColor: style.card }}>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <Users className="w-8 h-8 text-indigo-600" />
                <div>
                  <p className="text-sm font-medium" style={{ color: style.textSecondary }}>Total Users</p>
                  <p className="text-2xl font-semibold" style={{ color: style.text }}>{allUsers.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm" style={{ border: `1px solid ${style.border}`, backgroundColor: style.card }}>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-8 h-8 text-green-600" />
                <div>
                  <p className="text-sm font-medium" style={{ color: style.textSecondary }}>Verified</p>
                  <p className="text-2xl font-semibold" style={{ color: style.text }}>{verifiedUsers.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm" style={{ border: `1px solid ${style.border}`, backgroundColor: style.card }}>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <XCircle className="w-8 h-8 text-red-600" />
                <div>
                  <p className="text-sm font-medium" style={{ color: style.textSecondary }}>Unverified</p>
                  <p className="text-2xl font-semibold" style={{ color: style.text }}>{unverifiedUsers.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm" style={{ border: `1px solid ${style.border}`, backgroundColor: style.card }}>
            <CardContent className="p-6">
              <div>
                <p className="text-sm font-medium mb-2" style={{ color: style.textSecondary }}>Roles</p>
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
        <Card className="shadow-sm" style={{ border: `1px solid ${style.border}`, backgroundColor: style.card }}>
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2" style={{ color: style.text }}>
              <Users className="w-5 h-5" />
              All Registered Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead style={{ borderBottom: `1px solid ${style.border}` }}>
                  <tr className="text-left">
                    <th className="pb-3 px-4 text-sm font-semibold" style={{ color: style.textSecondary }}>Email</th>
                    <th className="pb-3 px-4 text-sm font-semibold" style={{ color: style.textSecondary }}>Full Name</th>
                    <th className="pb-3 px-4 text-sm font-semibold" style={{ color: style.textSecondary }}>Role</th>
                    <th className="pb-3 px-4 text-sm font-semibold" style={{ color: style.textSecondary }}>School</th>
                    <th className="pb-3 px-4 text-sm font-semibold" style={{ color: style.textSecondary }}>Grade/Class</th>
                    <th className="pb-3 px-4 text-sm font-semibold" style={{ color: style.textSecondary }}>Status</th>
                    <th className="pb-3 px-4 text-sm font-semibold" style={{ color: style.textSecondary }}>Registered</th>
                  </tr>
                </thead>
                <tbody>
                  {allUsers.map((u) => (
                    <tr key={u.id} style={{ borderBottom: `1px solid ${style.border}`, backgroundColor: style.card }} className="hover:bg-opacity-80 transition-colors">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4" style={{ color: style.textSecondary }} />
                          <span className="text-sm" style={{ color: style.text }}>{u.email || 'No email'}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm" style={{ color: style.text }}>{u.full_name || 'N/A'}</span>
                      </td>
                      <td className="py-4 px-4">
                        {u.role_type ? (
                          <Badge className={u.role_type === 'teacher' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}>
                            {u.role_type}
                          </Badge>
                        ) : (
                          <span className="text-sm" style={{ color: style.textSecondary }}>N/A</span>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <School className="w-4 h-4" style={{ color: style.textSecondary }} />
                          <span className="text-sm" style={{ color: style.textSecondary }}>{u.school_name || 'N/A'}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <Award className="w-4 h-4" style={{ color: style.textSecondary }} />
                          <span className="text-sm" style={{ color: style.textSecondary }}>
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
                        <span className="text-sm" style={{ color: style.textSecondary }}>
                          {format(new Date(u.created_date), 'MMM d, yyyy')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {allUsers.length === 0 && (
                <div className="py-12 text-center">
                  <p style={{ color: style.textSecondary }}>No users found</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
