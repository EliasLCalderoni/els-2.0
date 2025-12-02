import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Shield, Mail, Loader2, UserPlus, Clock, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { getTranslation } from "@/components/utils/translations";

export default function PrincipalManagement() {
  const [teacherEmail, setTeacherEmail] = useState("");
  const [teacherName, setTeacherName] = useState("");
  const [isSending, setIsSending] = useState(false);

  const queryClient = useQueryClient();

  const { data: currentUser, isLoading: userLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: invites = [] } = useQuery({
    queryKey: ['teacherInvites'],
    queryFn: () => base44.entities.TeacherInvite.list('-created_date'),
    initialData: [],
    enabled: !!currentUser,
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
  const lang = currentUser?.language || 'en';
  const t = (key) => getTranslation(lang, key);

  const getContrastColor = (hexColor) => {
    if (!hexColor) return '#ffffff';
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '#000000' : '#ffffff';
  };

  if (userLoading) {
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
            <h2 className="text-2xl font-bold mb-2" style={{ color: style.text }}>{t('accessDenied')}</h2>
            <p style={{ color: style.textSecondary }}>
              {t('permissionDenied')}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleSendInvite = async (e) => {
    e.preventDefault();
    
    if (!teacherEmail || !teacherName) {
      toast.error(t('fillAllFields'));
      return;
    }

    setIsSending(true);

    try {
      // Generate unique token
      const token = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      // Calculate expiration (7 days from now)
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);

      // Create invite record - include principal's school info
      await createInviteMutation.mutateAsync({
        teacher_email: teacherEmail,
        teacher_name: teacherName,
        invited_by_principal_id: currentUser.id,
        invited_by_principal_name: currentUser.full_name,
        invitation_token: token,
        school_name: currentUser.school_name || "Your School",
        school_id: currentUser.school_id, // Pass school_id
        expires_at: expiresAt.toISOString(),
      });

      // Send invitation email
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

      toast.success(t('invitationSent'));
      setTeacherEmail("");
      setTeacherName("");
    } catch (error) {
      toast.error(t('operationFailed'));
      console.error(error);
    } finally {
      setIsSending(false);
    }
  };

  // Filter invites to only show those for the current user's school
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

  return (
    <div className="min-h-screen p-6 md:p-8" style={{ backgroundColor: style.bg }}>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8" style={{ color: accent }} />
            <h1 className="text-3xl font-bold" style={{ color: style.text }}>{t('manageTeachers')}</h1>
          </div>
          <p style={{ color: style.textSecondary }}>
            {t('inviteTeacher')} - {currentUser.school_name || t('schoolName')}
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Invite Form */}
          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ color: style.text }}>
                <Mail className="w-5 h-5" />
                {t('sendInvitation')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSendInvite} className="space-y-6">
                <div className="space-y-3">
                  <Label htmlFor="teacher-name" style={{ color: style.text }}>
                    {t('teacherName')}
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
                    {t('teacherEmail')}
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
                    {t('info')}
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
                      {t('loading')}
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4 mr-2" />
                      {t('sendInvitation')}
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Invitations List */}
          <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
            <CardHeader>
              <CardTitle style={{ color: style.text }}>{t('pendingInvitations')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {myInvites.length === 0 ? (
                  <div className="py-12 text-center">
                    <Mail className="w-16 h-16 mx-auto mb-4" style={{ color: style.textSecondary }} />
                    <p style={{ color: style.text }}>{t('emptyState')}</p>
                    <p className="text-sm mt-2" style={{ color: style.textSecondary }}>
                      {t('inviteTeacher')}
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
      </div>
    </div>
  );
}