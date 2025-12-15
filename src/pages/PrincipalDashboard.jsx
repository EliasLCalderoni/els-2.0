import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shield, Mail, Loader2, UserPlus, Clock, CheckCircle2, XCircle, Users, GraduationCap, Search } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

export default function PrincipalDashboard() {
  const [teacherEmail, setTeacherEmail] = useState("");
  const [teacherName, setTeacherName] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [userTypeFilter, setUserTypeFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const queryClient = useQueryClient();

  const { data: currentUser, isLoading: userLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
    retry: false,
    staleTime: 0,
  });

  // STRICT DATA ISOLATION: Block query if user lacks school
  const canQueryData = !!currentUser?.school_id;

  const { data: invites = [] } = useQuery({
    queryKey: ['teacherInvites', currentUser?.school_id],
    queryFn: async () => {
      // Backend-scoped query - only invites for this school
      const filtered = await base44.entities.TeacherInvite.filter({
        school_id: currentUser.school_id
      });
      return filtered.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    },
    initialData: [],
    enabled: canQueryData,
  });

  const { data: allUsers = [] } = useQuery({
    queryKey: ['allUsers', currentUser?.school_id],
    queryFn: async () => {
      // Principals can only see users from their school
      // Note: User entity has special backend rules - this may need admin access
      const all = await base44.entities.User.list();
      return all.filter(u => u.school_id === currentUser.school_id);
    },
    initialData: [],
    enabled: canQueryData,
  });

  const createInviteMutation = useMutation({
    mutationFn: async (inviteData) => {
      await base44.entities.TeacherInvite.create(inviteData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacherInvites'] });
    },
  });

  const theme = currentUser?.theme || 'dark';
  const themeStyles = {
    dark: { bg: '#0a0a0a', card: '#1a1a1a', border: '#3f3f46', text: '#ffffff', textSecondary: '#a1a1aa' },
    medium: { bg: '#27272a', card: '#3f3f46', border: '#52525b', text: '#fafafa', textSecondary: '#d4d4d8' },
    light: { bg: '#f9fafb', card: '#ffffff', border: '#e5e7eb', text: '#111827', textSecondary: '#6b7280' }
  };
  const style = themeStyles[theme];
  const accent = currentUser?.accent_color || '#ef4444';

  const getContrastColor = (hexColor) => {
    if (!hexColor) return '#ffffff';
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '#000000' : '#ffffff';
  };

  // HARD GATE: Wait for auth to complete
  if (userLoading || !currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: style.bg }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: accent }} />
      </div>
    );
  }

  // Access check: Only principals and owners can access
  if (!currentUser || (currentUser.role_type !== 'principal' && currentUser.role_type !== 'owner')) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: style.bg }}>
        <Card className="border shadow-xl max-w-md w-full" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <CardContent className="p-12 text-center">
            <Shield className="w-16 h-16 mx-auto mb-4 text-red-500" />
            <h2 className="text-2xl font-bold mb-2" style={{ color: style.text }}>Access Denied</h2>
            <p style={{ color: style.textSecondary }}>
              This page is restricted to school principals only.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleSendInvite = async (e) => {
    e.preventDefault();
    
    if (!teacherEmail || !teacherName) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsSending(true);

    try {
      const token = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);

      await createInviteMutation.mutateAsync({
        teacher_email: teacherEmail,
        teacher_name: teacherName,
        invited_by_principal_id: currentUser.id,
        invited_by_principal_name: currentUser.full_name,
        invitation_token: token,
        school_name: currentUser.school_name || "Your School",
        school_id: currentUser.school_id,
        expires_at: expiresAt.toISOString(),
      });

      const inviteUrl = `${window.location.origin}${window.location.pathname.replace(/\/[^\/]*$/, '')}?page=AcceptInvite&token=${token}`;
      
      await base44.integrations.Core.SendEmail({
        to: teacherEmail,
        subject: `Teacher Invitation - ${currentUser.school_name || 'ELS'}`,
        body: `
Hello ${teacherName},

You have been invited by ${currentUser.full_name} to join ${currentUser.school_name || 'ELS'} as a teacher.

Click the link below to accept this invitation:
${inviteUrl}

This invitation will expire in 7 days.

If you did not expect this invitation, please ignore this email.

Best regards,
${currentUser.school_name || 'ELS'} Team
        `.trim()
      });

      toast.success(`Invitation sent to ${teacherEmail}`);
      setTeacherEmail("");
      setTeacherName("");
    } catch (error) {
      toast.error("Failed to send invitation");
      console.error(error);
    } finally {
      setIsSending(false);
    }
  };

  // Filter to only show users from the principal's school
  const schoolUsers = allUsers.filter(user => user.school_id === currentUser.school_id);
  
  const filteredUsers = schoolUsers.filter(user => {
    const matchesSearch = user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.full_name?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = userTypeFilter === "all" || 
      (userTypeFilter === "student" && (!user.role_type || user.role_type === "student")) ||
      (userTypeFilter === "teacher" && user.role_type === "teacher");
    
    return matchesSearch && matchesType;
  });

  const myInvites = invites.filter(inv => inv.school_id === currentUser.school_id);

  const getStatusIcon = (status) => {
    switch(status) {
      case 'accepted': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'expired': return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <Clock className="w-4 h-4 text-yellow-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'accepted': return '#22c55e';
      case 'expired': return '#dc2626';
      default: return '#eab308';
    }
  };

  const schoolTeachers = schoolUsers.filter(u => u.role_type === 'teacher').length;
  const schoolStudents = schoolUsers.filter(u => u.role_type === 'student' || !u.role_type).length;
  const pendingInvites = myInvites.filter(i => i.status === 'pending').length;

  return (
    <div className="min-h-screen p-6 md:p-8" style={{ backgroundColor: style.bg }}>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8" style={{ color: accent }} />
            <h1 className="text-3xl font-bold" style={{ color: style.text }}>Principal Dashboard</h1>
          </div>
          <p style={{ color: style.textSecondary }}>
            Manage teachers and students for {currentUser.school_name || 'your school'}
          </p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium" style={{ color: style.textSecondary }}>Teachers</p>
                  <p className="text-3xl font-bold mt-1 text-green-500">{schoolTeachers}</p>
                </div>
                <GraduationCap className="w-10 h-10 text-green-500 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium" style={{ color: style.textSecondary }}>Students</p>
                  <p className="text-3xl font-bold mt-1" style={{ color: style.text }}>{schoolStudents}</p>
                </div>
                <Users className="w-10 h-10" style={{ color: style.textSecondary, opacity: 0.5 }} />
              </div>
            </CardContent>
          </Card>

          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium" style={{ color: style.textSecondary }}>Pending Invites</p>
                  <p className="text-3xl font-bold mt-1 text-yellow-500">{pendingInvites}</p>
                </div>
                <Clock className="w-10 h-10 text-yellow-500 opacity-50" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Invite Form */}
          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ color: style.text }}>
                <Mail className="w-5 h-5" />
                Invite Teacher
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSendInvite} className="space-y-6">
                <div className="space-y-3">
                  <Label htmlFor="teacher-name" style={{ color: style.text }}>
                    Teacher's Full Name
                  </Label>
                  <Input
                    id="teacher-name"
                    type="text"
                    value={teacherName}
                    onChange={(e) => setTeacherName(e.target.value)}
                    placeholder="John Doe"
                    required
                    style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
                  />
                </div>

                <div className="space-y-3">
                  <Label htmlFor="teacher-email" style={{ color: style.text }}>
                    Teacher's Email Address
                  </Label>
                  <Input
                    id="teacher-email"
                    type="email"
                    value={teacherEmail}
                    onChange={(e) => setTeacherEmail(e.target.value)}
                    placeholder="teacher@school.com"
                    required
                    style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
                  />
                </div>

                <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
                  <p className="text-sm text-blue-900">
                    An invitation email will be sent with a secure link valid for 7 days.
                  </p>
                </div>

                <Button
                  type="submit"
                  disabled={isSending}
                  className="w-full"
                  style={{ backgroundColor: accent, color: getContrastColor(accent) }}
                >
                  {isSending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending Invitation...
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4 mr-2" />
                      Send Invitation
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Invitations List */}
          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardHeader>
              <CardTitle style={{ color: style.text }}>Sent Invitations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-[400px] overflow-y-auto">
                {myInvites.length === 0 ? (
                  <div className="py-12 text-center">
                    <Mail className="w-16 h-16 mx-auto mb-4" style={{ color: style.textSecondary }} />
                    <p style={{ color: style.text }}>No invitations sent yet</p>
                    <p className="text-sm mt-2" style={{ color: style.textSecondary }}>
                      Start by inviting your first teacher
                    </p>
                  </div>
                ) : (
                  myInvites.map(invite => (
                    <div
                      key={invite.id}
                      className="p-4 rounded-lg border"
                      style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}
                    >
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold truncate" style={{ color: style.text }}>
                            {invite.teacher_name}
                          </p>
                          <p className="text-sm truncate" style={{ color: style.textSecondary }}>
                            {invite.teacher_email}
                          </p>
                        </div>
                        <Badge 
                          className="flex items-center gap-1 shrink-0"
                          style={{ 
                            backgroundColor: getStatusColor(invite.status),
                            color: '#ffffff'
                          }}
                        >
                          {getStatusIcon(invite.status)}
                          {invite.status}
                        </Badge>
                      </div>
                      <p className="text-xs" style={{ color: style.textSecondary }}>
                        Sent: {format(new Date(invite.created_date), 'MMM d, yyyy')}
                      </p>
                      {invite.expires_at && (
                        <p className="text-xs" style={{ color: style.textSecondary }}>
                          Expires: {format(new Date(invite.expires_at), 'MMM d, yyyy')}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* School Users List */}
        <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <CardHeader>
            <CardTitle style={{ color: style.text }}>School Users</CardTitle>
            <div className="mt-4 space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: style.textSecondary }} />
                <Input
                  placeholder="Search by email or name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
                />
              </div>
              <Select value={userTypeFilter} onValueChange={setUserTypeFilter}>
                <SelectTrigger style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}>
                  <SelectValue placeholder="User Type" />
                </SelectTrigger>
                <SelectContent style={{ backgroundColor: style.card, borderColor: style.border, color: style.text }}>
                  <SelectItem value="all">All Users</SelectItem>
                  <SelectItem value="student">Students</SelectItem>
                  <SelectItem value="teacher">Teachers</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {filteredUsers.length === 0 ? (
                <div className="py-12 text-center">
                  <Users className="w-16 h-16 mx-auto mb-4" style={{ color: style.textSecondary }} />
                  <p style={{ color: style.text }}>No users found</p>
                </div>
              ) : (
                filteredUsers.map(user => (
                  <div
                    key={user.id}
                    className="p-4 rounded-lg border"
                    style={{
                      borderColor: style.border,
                      backgroundColor: theme === 'light' ? '#f9fafb' : style.bg
                    }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate" style={{ color: style.text }}>
                          {user.full_name || 'Unnamed User'}
                        </p>
                        <p className="text-sm truncate" style={{ color: style.textSecondary }}>
                          {user.email}
                        </p>
                      </div>
                      <Badge 
                        className="shrink-0"
                        style={{ 
                          backgroundColor: user.role_type === 'teacher' ? '#10b981' : '#6b7280',
                          color: '#ffffff'
                        }}
                      >
                        {user.role_type === 'teacher' ? 'Teacher' : 'Student'}
                      </Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}