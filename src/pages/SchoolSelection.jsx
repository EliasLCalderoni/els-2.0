import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { School, GraduationCap, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function SchoolSelection() {
  const [selectedSchool, setSelectedSchool] = useState("");
  const [selectedGrade, setSelectedGrade] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const navigate = useNavigate();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: schools = [] } = useQuery({
    queryKey: ['schools'],
    queryFn: () => base44.entities.School.filter({ is_active: true }),
  });

  const updateUserMutation = useMutation({
    mutationFn: async () => {
      const school = schools.find(s => s.id === selectedSchool);
      await base44.auth.updateMe({
        school_id: selectedSchool,
        school_name: school.name,
        grade: selectedGrade,
        class_section: selectedSection,
        onboarding_completed: true
      });
    },
    onSuccess: () => {
      toast.success("Welcome to ELS Homework App!");
      navigate(createPageUrl("Dashboard"));
    },
    onError: () => {
      toast.error("Failed to save your information. Please try again.");
    }
  });

  const selectedSchoolData = schools.find(s => s.id === selectedSchool);
  const availableSections = selectedSchoolData?.sections_per_grade?.[selectedGrade] || [];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedSchool || !selectedGrade || !selectedSection) {
      toast.error("Please fill in all fields");
      return;
    }
    updateUserMutation.mutate();
  };

  if (!user?.is_email_verified) {
    navigate(createPageUrl("EmailVerification"));
    return null;
  }

  if (user?.onboarding_completed) {
    navigate(createPageUrl("Dashboard"));
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <Card className="w-full max-w-2xl border-zinc-800 bg-zinc-900 shadow-2xl">
        <CardHeader className="space-y-3 text-center pb-6">
          <div className="w-16 h-16 rounded-2xl bg-red-600 flex items-center justify-center mx-auto shadow-lg">
            <School className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-white">
            Select Your School & Class
          </CardTitle>
          <p className="text-zinc-400 text-sm">
            Tell us which school and class you're in to get started
          </p>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="school" className="text-white text-base">
                School <span className="text-red-500">*</span>
              </Label>
              <Select value={selectedSchool} onValueChange={setSelectedSchool}>
                <SelectTrigger 
                  id="school"
                  className="h-12 bg-zinc-800 border-zinc-700 text-white"
                >
                  <SelectValue placeholder="Select your school" />
                </SelectTrigger>
                <SelectContent className="bg-zinc-800 border-zinc-700">
                  {schools.map((school) => (
                    <SelectItem key={school.id} value={school.id} className="text-white">
                      {school.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedSchool && (
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="grade" className="text-white text-base">
                    Grade <span className="text-red-500">*</span>
                  </Label>
                  <Select 
                    value={selectedGrade} 
                    onValueChange={(value) => {
                      setSelectedGrade(value);
                      setSelectedSection("");
                    }}
                  >
                    <SelectTrigger 
                      id="grade"
                      className="h-12 bg-zinc-800 border-zinc-700 text-white"
                    >
                      <SelectValue placeholder="Select grade" />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-800 border-zinc-700">
                      {selectedSchoolData?.grades?.map((grade) => (
                        <SelectItem key={grade} value={grade} className="text-white">
                          Grade {grade}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="section" className="text-white text-base">
                    Class Section <span className="text-red-500">*</span>
                  </Label>
                  <Select 
                    value={selectedSection} 
                    onValueChange={setSelectedSection}
                    disabled={!selectedGrade}
                  >
                    <SelectTrigger 
                      id="section"
                      className="h-12 bg-zinc-800 border-zinc-700 text-white"
                    >
                      <SelectValue placeholder="Select section" />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-800 border-zinc-700">
                      {availableSections.map((section) => (
                        <SelectItem key={section} value={section} className="text-white">
                          Class {section}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {selectedSchool && selectedGrade && selectedSection && (
              <div className="p-4 rounded-lg bg-green-900/20 border border-green-800/30">
                <div className="flex items-center gap-3">
                  <GraduationCap className="w-5 h-5 text-green-400" />
                  <div>
                    <p className="text-sm font-medium text-green-200">
                      You'll be enrolled in:
                    </p>
                    <p className="text-sm text-green-300 mt-1">
                      {selectedSchoolData?.name} - Grade {selectedGrade}{selectedSection}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <Button
              type="submit"
              disabled={!selectedSchool || !selectedGrade || !selectedSection || updateUserMutation.isPending}
              className="w-full h-12 bg-red-600 hover:bg-red-700 text-white font-semibold text-base"
            >
              {updateUserMutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Setting Up...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5 mr-2" />
                  Complete Setup
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}