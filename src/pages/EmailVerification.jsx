import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export default function EmailVerification() {
  const [verificationCode, setVerificationCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const navigate = useNavigate();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: verifications = [] } = useQuery({
    queryKey: ['emailVerifications', user?.email],
    queryFn: () => base44.entities.EmailVerification.filter({ user_email: user?.email }),
    enabled: !!user?.email,
  });

  useEffect(() => {
    if (user?.is_email_verified) {
      if (user.onboarding_completed) {
        navigate(createPageUrl("Dashboard"));
      } else {
        navigate(createPageUrl("SchoolSelection"));
      }
    }
  }, [user, navigate]);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const sendCodeMutation = useMutation({
    mutationFn: async () => {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
      
      await base44.entities.EmailVerification.create({
        user_email: user.email,
        verification_code: code,
        is_verified: false,
        expires_at: expiresAt
      });

      await base44.integrations.Core.SendEmail({
        to: user.email,
        subject: "Verify Your Email - ELS Homework App",
        body: `
          <h2>Welcome to ELS Homework App!</h2>
          <p>Your verification code is: <strong style="font-size: 24px; color: #ef4444;">${code}</strong></p>
          <p>This code will expire in 10 minutes.</p>
          <p>If you didn't request this code, please ignore this email.</p>
        `
      });
    },
    onSuccess: () => {
      setCodeSent(true);
      setResendCooldown(60);
      toast.success("Verification code sent to your email!");
    },
    onError: () => {
      toast.error("Failed to send verification code. Please try again.");
    }
  });

  const verifyCodeMutation = useMutation({
    mutationFn: async () => {
      const verification = verifications.find(v => 
        v.verification_code === verificationCode && 
        !v.is_verified &&
        new Date(v.expires_at) > new Date()
      );

      if (!verification) {
        throw new Error("Invalid or expired code");
      }

      await base44.entities.EmailVerification.update(verification.id, {
        is_verified: true,
        verification_date: new Date().toISOString()
      });

      await base44.auth.updateMe({
        is_email_verified: true
      });
    },
    onSuccess: () => {
      toast.success("Email verified successfully!");
      navigate(createPageUrl("SchoolSelection"));
    },
    onError: (error) => {
      toast.error(error.message || "Invalid verification code. Please try again.");
      setVerificationCode("");
    }
  });

  const handleSendCode = () => {
    if (resendCooldown > 0) return;
    sendCodeMutation.mutate();
  };

  const handleVerify = (e) => {
    e.preventDefault();
    if (verificationCode.length !== 6) {
      toast.error("Please enter a 6-digit code");
      return;
    }
    verifyCodeMutation.mutate();
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <Card className="w-full max-w-md border-zinc-800 bg-zinc-900 shadow-2xl">
        <CardHeader className="space-y-3 text-center pb-6">
          <div className="w-16 h-16 rounded-2xl bg-red-600 flex items-center justify-center mx-auto shadow-lg">
            <Mail className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-white">
            Verify Your Email
          </CardTitle>
          <p className="text-zinc-400 text-sm">
            We need to verify your email address to ensure you're a real student
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="p-4 rounded-lg bg-zinc-800 border border-zinc-700">
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-red-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-white mb-1">Your Email</p>
                <p className="text-sm text-zinc-300">{user?.email}</p>
              </div>
            </div>
          </div>

          {!codeSent ? (
            <Button
              onClick={handleSendCode}
              disabled={sendCodeMutation.isPending}
              className="w-full h-12 bg-red-600 hover:bg-red-700 text-white font-semibold"
            >
              {sendCodeMutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Sending Code...
                </>
              ) : (
                <>
                  <Mail className="w-5 h-5 mr-2" />
                  Send Verification Code
                </>
              )}
            </Button>
          ) : (
            <form onSubmit={handleVerify} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code" className="text-white">
                  Enter 6-Digit Code
                </Label>
                <Input
                  id="code"
                  type="text"
                  maxLength={6}
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  className="h-14 text-center text-2xl tracking-widest bg-zinc-800 border-zinc-700 text-white"
                  autoFocus
                />
              </div>

              <Button
                type="submit"
                disabled={verifyCodeMutation.isPending || verificationCode.length !== 6}
                className="w-full h-12 bg-green-600 hover:bg-green-700 text-white font-semibold"
              >
                {verifyCodeMutation.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5 mr-2" />
                    Verify Email
                  </>
                )}
              </Button>

              <div className="text-center">
                <p className="text-sm text-zinc-400 mb-2">
                  Didn't receive the code?
                </p>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleSendCode}
                  disabled={resendCooldown > 0 || sendCodeMutation.isPending}
                  className="text-red-400 hover:text-red-300"
                >
                  {resendCooldown > 0 ? (
                    `Resend in ${resendCooldown}s`
                  ) : (
                    "Resend Code"
                  )}
                </Button>
              </div>
            </form>
          )}

          <div className="p-4 rounded-lg bg-blue-900/20 border border-blue-800/30">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm text-blue-200">
                  Check your spam folder if you don't see the email. The code expires in 10 minutes.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}