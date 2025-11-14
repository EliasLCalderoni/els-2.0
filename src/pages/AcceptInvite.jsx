
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle2, XCircle, Mail } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function AcceptInvite() {
  const [verifying, setVerifying] = useState(true);
  const [inviteValid, setInviteValid] = useState(false);
  const [inviteData, setInviteData] = useState(null);
  const navigate = useNavigate();

  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('token');

  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
    retry: false,
  });

  const { data: invites = [] } = useQuery({
    queryKey: ['allInvites'],
    queryFn: () => base44.entities.TeacherInvite.list(),
    initialData: [],
  });

  const updateInviteMutation = useMutation({
    mutationFn: async ({ inviteId, status }) => {
      await base44.entities.TeacherInvite.update(inviteId, { status });
    },
  });

  const updateUserRoleMutation = useMutation({
    mutationFn: async (userData) => { // userData will be an object { role_type, school_id, school_name }
      await base44.auth.updateMe(userData);
    },
  });

  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setVerifying(false);
        return;
      }

      // Find invite with matching token
      const invite = invites.find(inv => inv.invitation_token === token);

      if (!invite) {
        setVerifying(false);
        return;
      }

      // Check if expired
      const now = new Date();
      const expiresAt = new Date(invite.expires_at);
      if (now > expiresAt || invite.status !== 'pending') {
        setInviteValid(false);
        setVerifying(false);
        return;
      }

      setInviteData(invite);
      setInviteValid(true);
      setVerifying(false);
    };

    if (invites.length > 0) {
      verifyToken();
    }
  }, [token, invites]);

  const handleAcceptInvite = async () => {
    if (!inviteData || !currentUser) return;

    try {
      // Check if the email matches
      if (currentUser.email !== inviteData.teacher_email) {
        toast.error("This invitation was sent to a different email address");
        return;
      }

      // Update user role to teacher AND assign to school
      await updateUserRoleMutation.mutateAsync({
        role_type: 'teacher',
        school_id: inviteData.school_id,
        school_name: inviteData.school_name
      });

      // Mark invite as accepted
      await updateInviteMutation.mutateAsync({
        inviteId: inviteData.id,
        status: 'accepted'
      });

      toast.success("Welcome! You are now a teacher.");
      
      // Redirect to teacher dashboard
      setTimeout(() => {
        navigate(createPageUrl("TeacherDashboard"));
      }, 1500);

    } catch (error) {
      toast.error("Failed to accept invitation");
      console.error(error);
    }
  };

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

  if (verifying) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: style.bg }}>
        <Card className="border shadow-xl max-w-md w-full" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <CardContent className="p-12 text-center">
            <Loader2 className="w-16 h-16 mx-auto mb-4 animate-spin" style={{ color: accent }} />
            <p className="text-lg" style={{ color: style.text }}>Verifying invitation...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!token || !inviteValid) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: style.bg }}>
        <Card className="border shadow-xl max-w-md w-full" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <CardContent className="p-12 text-center">
            <XCircle className="w-16 h-16 mx-auto mb-4 text-red-500" />
            <h2 className="text-2xl font-bold mb-2" style={{ color: style.text }}>Invalid Invitation</h2>
            <p style={{ color: style.textSecondary }}>
              This invitation link is invalid, expired, or has already been used.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: style.bg }}>
        <Card className="border shadow-xl max-w-md w-full" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <CardContent className="p-12 text-center">
            <Mail className="w-16 h-16 mx-auto mb-4" style={{ color: accent }} />
            <h2 className="text-2xl font-bold mb-4" style={{ color: style.text }}>Login Required</h2>
            <p className="mb-6" style={{ color: style.textSecondary }}>
              Please log in or create an account with the email address <strong>{inviteData.teacher_email}</strong> to accept this invitation.
            </p>
            <Button
              onClick={() => base44.auth.redirectToLogin(window.location.href)}
              style={{ backgroundColor: accent, color: getContrastColor(accent) }}
            >
              Login / Sign Up
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: style.bg }}>
      <Card className="border shadow-xl max-w-md w-full" style={{ backgroundColor: style.card, borderColor: style.border }}>
        <CardContent className="p-12 text-center">
          <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-green-500" />
          <h2 className="text-2xl font-bold mb-4" style={{ color: style.text }}>Teacher Invitation</h2>
          
          <div className="mb-6 p-4 rounded-lg border text-left" style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}>
            <p className="text-sm mb-2" style={{ color: style.textSecondary }}>You've been invited by:</p>
            <p className="font-semibold mb-3" style={{ color: style.text }}>{inviteData.invited_by_principal_name}</p>
            <p className="text-sm mb-2" style={{ color: style.textSecondary }}>To join:</p>
            <p className="font-semibold" style={{ color: style.text }}>{inviteData.school_name}</p>
          </div>

          <p className="mb-6" style={{ color: style.textSecondary }}>
            Click below to accept this invitation and become a teacher.
          </p>

          <Button
            onClick={handleAcceptInvite}
            disabled={updateUserRoleMutation.isPending || updateInviteMutation.isPending}
            className="w-full"
            style={{ backgroundColor: accent, color: getContrastColor(accent) }}
          >
            {updateUserRoleMutation.isPending || updateInviteMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Accepting...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Accept Invitation
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
