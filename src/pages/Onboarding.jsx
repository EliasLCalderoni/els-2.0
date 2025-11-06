import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { GraduationCap, School, Award, Loader2, Users, ChevronDown } from "lucide-react";
import { toast } from "sonner";

export default function Onboarding() {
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
      toast.success("Welcome to EduFlow!");
      window.location.href = "/";
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!schoolName || !grade || !classSection) {
      toast.error("Please fill in all fields");
      return;
    }

    updateMutation.mutate({
      school_name: schoolName,
      grade: grade,
      class_section: classSection,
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
              Welcome to EduFlow
            </CardTitle>
            <p className="text-gray-600 mt-2 text-lg">
              Let's set up your account
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-8 p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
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
              <p className="text-xs text-gray-500">
                Start typing to filter schools in Heidelberg area
              </p>
            </div>

            <div className="space-y-3">
              <Label htmlFor="grade" className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Award className="w-5 h-5 text-indigo-600" />
                Grade Level
              </Label>
              <Select value={grade} onValueChange={setGrade} required>
                <SelectTrigger className="h-14 text-lg border-2">
                  <SelectValue placeholder="Select your grade" />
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
                Class Section
              </Label>
              <Select value={classSection} onValueChange={setClassSection} required>
                <SelectTrigger className="h-14 text-lg border-2">
                  <SelectValue placeholder="Select your class" />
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
                <>
                  <GraduationCap className="w-6 h-6 mr-2" />
                  Get Started
                </>
              )}
            </Button>
          </form>

          <div className="text-center">
            <p className="text-sm text-gray-500">
              Your information is private to your school
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}