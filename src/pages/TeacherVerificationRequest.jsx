import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserCheck, Loader2, Plus, Trash2, AlertCircle, Clock } from "lucide-react";
import { toast } from "sonner";

export default function TeacherVerificationRequest() {
  const [teacherName, setTeacherName] = useState("");
  const [classes, setClasses] = useState([{ subject: "", grade: "", section: "" }]);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: schools = [] } = useQuery({
    queryKey: ['schools'],
    queryFn: () => base44.entities.School.filter({ is_active: true }),
  });

  const { data: verifications = [] } = useQuery({
    queryKey: ['teacherVerifications', user?.email],
    queryFn: () => base44.entities.TeacherVerification.filter({ teacher_email: user?.email }),
    enabled: !!user?.email,
  });

  const existingRequest = verifications.find(v => v.status === 'pending' || v.status === 'approved');

  const submitRequestMutation = useMutation({
    mutationFn: async () => {
      const school = schools.find(s => s.id === user?.school_id);
      
      await base44.entities.TeacherVerification.create({
        teacher_email: user.email,
        teacher_name: teacherName,
        school_id: user.school_id,
        school_name: school?.name || user.school_name,
        classes_taught: classes.filter(c => c.subject && c.grade && c.section),
        status: 'pending'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacherVerifications'] });
      toast.success("Verification request submitted! Waiting for principal approval.");
    },
    onError: () => {
      toast.error("Failed to submit request. Please try again.");
    }
  });

  const handleAddClass = () => {
    setClasses([...classes, { subject: "", grade: "", section: "" }]);
  };

  const handleRemoveClass = (index) => {
    setClasses(classes.filter((_, i) => i !== index));
  };

  const handleClassChange = (index, field, value) => {
    const newClasses = [...classes];
    newClasses[index][field] = value;
    setClasses(newClasses);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!teacherName.trim()) {
      toast.error("Please enter your name");
      return;
    }

    const validClasses = classes.filter(c => c.subject && c.grade && c.section);
    if (validClasses.length === 0) {
      toast.error("Please add at least one class");
      return;
    }

    submitRequestMutation.mutate();
  };

  if (!user?.is_email_verified || !user?.onboarding_completed) {
    navigate(createPageUrl("EmailVerification"));
    return null;
  }

  if (user?.is_teacher_verified) {
    navigate(createPageUrl("TeacherDashboard"));
    return null;
  }

  const userSchool = schools.find(s => s.id === user?.school_id);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <Card className="w-full max-w-3xl border-zinc-800 bg-zinc-900 shadow-2xl">
        <CardHeader className="space-y-3 text-center pb-6">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center mx-auto shadow-lg">
            <UserCheck className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-white">
            {existingRequest ? 'Verification Status' : 'Request Teacher Access'}
          </CardTitle>
          <p className="text-zinc-400 text-sm">
            {existingRequest 
              ? 'Your verification request is being reviewed'
              : 'Submit a request to access teacher features'}
          </p>
        </CardHeader>

        <CardContent>
          {existingRequest ? (
            <div className="space-y-4">
              {existingRequest.status === 'pending' && (
                <div className="p-6 rounded-lg bg-yellow-900/20 border border-yellow-800/30 text-center">
                  <Clock className="w-12 h-12 text-yellow-400 mx-auto mb-3" />
                  <h3 className="text-lg font-semibold text-yellow-200 mb-2">
                    Verification Pending
                  </h3>
                  <p className="text-yellow-300/80 text-sm mb-4">
                    Your request has been submitted and is waiting for approval from your school's principal or admin.
                  </p>
                  <div className="p-4 rounded-lg bg-zinc-800 border border-zinc-700 text-left">
                    <p className="text-sm text-zinc-400 mb-2">Request Details:</p>
                    <p className="text-white font-medium mb-1">{existingRequest.teacher_name}</p>
                    <p className="text-zinc-300 text-sm mb-3">{existingRequest.school_name}</p>
                    <p className="text-sm text-zinc-400 mb-2">Classes:</p>
                    <div className="space-y-1">
                      {existingRequest.classes_taught?.map((cls, idx) => (
                        <p key={idx} className="text-zinc-300 text-sm">
                          • {cls.subject} - Grade {cls.grade}{cls.section}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {existingRequest.status === 'rejected' && (
                <div className="p-6 rounded-lg bg-red-900/20 border border-red-800/30 text-center">
                  <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
                  <h3 className="text-lg font-semibold text-red-200 mb-2">
                    Request Rejected
                  </h3>
                  <p className="text-red-300/80 text-sm mb-4">
                    {existingRequest.rejection_reason || 'Your verification request was not approved.'}
                  </p>
                  <Button
                    onClick={() => window.location.reload()}
                    className="bg-red-600 hover:bg-red-700 text-white"
                  >
                    Submit New Request
                  </Button>
                </div>
              )}

              <Button
                onClick={() => navigate(createPageUrl("Dashboard"))}
                variant="outline"
                className="w-full border-zinc-700 text-white hover:bg-zinc-800"
              >
                Return to Dashboard
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-white text-base">
                  Your Full Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  value={teacherName}
                  onChange={(e) => setTeacherName(e.target.value)}
                  placeholder="Enter your full name"
                  className="h-12 bg-zinc-800 border-zinc-700 text-white"
                />
              </div>

              <div className="p-4 rounded-lg bg-zinc-800 border border-zinc-700">
                <p className="text-sm text-zinc-400 mb-1">School:</p>
                <p className="text-white font-medium">{userSchool?.name || user?.school_name}</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-white text-base">
                    Classes You Teach <span className="text-red-500">*</span>
                  </Label>
                  <Button
                    type="button"
                    onClick={handleAddClass}
                    variant="outline"
                    size="sm"
                    className="border-zinc-700 text-white hover:bg-zinc-800"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add Class
                  </Button>
                </div>

                <div className="space-y-3">
                  {classes.map((cls, index) => (
                    <div key={index} className="flex gap-2 items-start">
                      <div className="flex-1 grid grid-cols-3 gap-2">
                        <Input
                          placeholder="Subject"
                          value={cls.subject}
                          onChange={(e) => handleClassChange(index, 'subject', e.target.value)}
                          className="bg-zinc-800 border-zinc-700 text-white"
                        />
                        <Select
                          value={cls.grade}
                          onValueChange={(value) => handleClassChange(index, 'grade', value)}
                        >
                          <SelectTrigger className="bg-zinc-800 border-zinc-700 text-white">
                            <SelectValue placeholder="Grade" />
                          </SelectTrigger>
                          <SelectContent className="bg-zinc-800 border-zinc-700">
                            {userSchool?.grades?.map((grade) => (
                              <SelectItem key={grade} value={grade} className="text-white">
                                {grade}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Select
                          value={cls.section}
                          onValueChange={(value) => handleClassChange(index, 'section', value)}
                        >
                          <SelectTrigger className="bg-zinc-800 border-zinc-700 text-white">
                            <SelectValue placeholder="Section" />
                          </SelectTrigger>
                          <SelectContent className="bg-zinc-800 border-zinc-700">
                            {cls.grade && userSchool?.sections_per_grade?.[cls.grade]?.map((section) => (
                              <SelectItem key={section} value={section} className="text-white">
                                {section}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      {classes.length > 1 && (
                        <Button
                          type="button"
                          onClick={() => handleRemoveClass(index)}
                          variant="ghost"
                          size="icon"
                          className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-lg bg-blue-900/20 border border-blue-800/30">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-blue-200">
                      Your request will be reviewed by your school's principal or administrator. 
                      You'll receive access to teacher features once approved.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(createPageUrl("Dashboard"))}
                  className="flex-1 border-zinc-700 text-white hover:bg-zinc-800"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitRequestMutation.isPending}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
                >
                  {submitRequestMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    'Submit Request'
                  )}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}