import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { GraduationCap, School, Award, Loader2, Users, ChevronDown, BookOpen } from "lucide-react";

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [roleType, setRoleType] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [grade, setGrade] = useState("");
  const [classSection, setClassSection] = useState("");
  const [showSchoolDropdown, setShowSchoolDropdown] = useState(false);

  const heidelbergSchools = [
    "Heidelberg College",
    "Bunsengymnasium Heidelberg",
    "Helmholtz-Gymnasium Heidelberg",
    "Kurfürst-Friedrich-Gymnasium Heidelberg",
    "Englisches Institut Heidelberg",
    "Geschwister-Scholl-Schule Heidelberg",
    "Marie-Baum-Schule Heidelberg",
    "Friedrich-Ebert-Gymnasium Heidelberg",
    "St. Raphael Gymnasium Heidelberg",
    "Elisabeth-von-Thadden-Schule Heidelberg",
    "Waldorf School Heidelberg",
    "Internationale Gesamtschule Heidelberg",
    "Johannes-Kepler-Realschule Heidelberg",
    "Willy-Hellpach-Schule Heidelberg"
  ];

  const filteredSchools = heidelbergSchools.filter(school =>
    school.toLowerCase().includes(schoolName.toLowerCase())
  );

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      await base44.auth.updateMe(data);
    },
    onSuccess: () => {
      window.location.href = "/";
    },
  });

  const handleRoleSelection = (role) => {
    setRoleType(role);
    setStep(2);
  };

  const handleFinalSubmit = (e) => {
    e.preventDefault();
    
    if (!schoolName || !grade || !classSection) {
      return;
    }

    updateMutation.mutate({
      school_name: schoolName,
      grade: grade,
      class_section: classSection,
      role_type: roleType,
      is_verified: true
    });
  };

  const handleSchoolSelect = (school) => {
    setSchoolName(school);
    setShowSchoolDropdown(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/20" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-48 translate-x-48 blur-3xl" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/10 rounded-full translate-y-48 -translate-x-48 blur-3xl" />

      <Card className="relative w-full max-w-md border-0 shadow-2xl bg-white/95 backdrop-blur">
        <CardHeader className="text-center space-y-4 pb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl flex items-center justify-center mx-auto shadow-lg">
            <GraduationCap className="w-12 h-12 text-white" />
          </div>
          <div>
            <CardTitle className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Welcome to ELS
            </CardTitle>
            <p className="text-sm text-gray-500 mt-1">Elevated Learning System</p>
            <p className="text-gray-600 mt-2 text-lg">
              {step === 1 && "Choose your role"}
              {step === 2 && "Enter your class details"}
            </p>
          </div>

          {/* Step Indicator */}
          <div className="flex justify-center gap-2">
            {[1, 2].map((i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition-all ${
                  i === step ? 'bg-indigo-600 w-8' : i < step ? 'bg-green-500' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </CardHeader>

        <CardContent className="space-y-8 p-8">
          {/* Step 1: Choose Role */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <Users className="w-12 h-12 text-indigo-600 mx-auto" />
                <p className="text-gray-600">
                  Are you a student or a teacher?
                </p>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={() => handleRoleSelection('student')}
                  variant="outline"
                  className="w-full h-20 text-lg font-semibold border-2 hover:bg-indigo-50 hover:border-indigo-600"
                >
                  <div className="flex flex-col items-center gap-1">
                    <BookOpen className="w-8 h-8" />
                    <span>I'm a Student</span>
                  </div>
                </Button>

                <Button
                  onClick={() => handleRoleSelection('teacher')}
                  variant="outline"
                  className="w-full h-20 text-lg font-semibold border-2 hover:bg-purple-50 hover:border-purple-600"
                >
                  <div className="flex flex-col items-center gap-1">
                    <GraduationCap className="w-8 h-8" />
                    <span>I'm a Teacher</span>
                  </div>
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Class Details */}
          {step === 2 && (
            <form onSubmit={handleFinalSubmit} className="space-y-6">
              <div className="text-center mb-4">
                <p className="text-sm text-gray-600">
                  Setting up as: <span className="font-semibold text-indigo-600">{roleType === 'teacher' ? 'Teacher' : 'Student'}</span>
                </p>
              </div>

              <div className="space-y-3">
                <Label htmlFor="school" className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <School className="w-5 h-5 text-indigo-600" />
                  School Name
                </Label>
                <div className="relative">
                  <div className="relative">
                    <Input
                      id="school"
                      value={schoolName}
                      onChange={(e) => {
                        setSchoolName(e.target.value);
                        setShowSchoolDropdown(true);
                      }}
                      onFocus={() => setShowSchoolDropdown(true)}
                      placeholder="Type or select your school"
                      className="h-14 text-lg border-2 pr-10"
                      required
                    />
                    <ChevronDown 
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none"
                    />
                  </div>
                  
                  {showSchoolDropdown && filteredSchools.length > 0 && (
                    <div className="absolute z-50 w-full mt-2 bg-white border-2 border-gray-200 rounded-xl shadow-xl max-h-64 overflow-y-auto">
                      {filteredSchools.map((school) => (
                        <button
                          key={school}
                          type="button"
                          onClick={() => handleSchoolSelect(school)}
                          className="w-full px-4 py-3 text-left hover:bg-indigo-50 transition-colors border-b border-gray-100 last:border-b-0"
                        >
                          <span className="text-gray-900">{school}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <Label htmlFor="grade" className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Award className="w-5 h-5 text-indigo-600" />
                  Grade Level {roleType === 'teacher' ? '(Teaching)' : ''}
                </Label>
                <Select value={grade} onValueChange={setGrade} required>
                  <SelectTrigger className="h-14 text-lg border-2">
                    <SelectValue placeholder="Select grade" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">Grade 5</SelectItem>
                    <SelectItem value="6">Grade 6</SelectItem>
                    <SelectItem value="7">Grade 7</SelectItem>
                    <SelectItem value="8">Grade 8</SelectItem>
                    <SelectItem value="9">Grade 9</SelectItem>
                    <SelectItem value="10">Grade 10</SelectItem>
                    <SelectItem value="11">Grade 11</SelectItem>
                    <SelectItem value="12">Grade 12</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label htmlFor="class" className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Users className="w-5 h-5 text-indigo-600" />
                  Class Section {roleType === 'teacher' ? '(Teaching)' : ''}
                </Label>
                <Select value={classSection} onValueChange={setClassSection} required>
                  <SelectTrigger className="h-14 text-lg border-2">
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="A">Class A</SelectItem>
                    <SelectItem value="B">Class B</SelectItem>
                    <SelectItem value="C">Class C</SelectItem>
                    <SelectItem value="D">Class D</SelectItem>
                    <SelectItem value="E">Class E</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                type="submit"
                disabled={!schoolName || !grade || !classSection || updateMutation.isPending}
                className="w-full h-16 text-lg font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-xl hover:shadow-2xl transition-all"
              >
                {updateMutation.isPending ? (
                  <>
                    <Loader2 className="w-6 h-6 mr-2 animate-spin" />
                    Setting up...
                  </>
                ) : (
                  "Get Started"
                )}
              </Button>

              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setStep(1);
                  setRoleType("");
                }}
                className="w-full"
                disabled={updateMutation.isPending}
              >
                Back
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}