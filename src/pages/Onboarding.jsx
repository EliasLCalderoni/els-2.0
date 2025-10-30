import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { GraduationCap, User, School, Award, Loader2, Users } from "lucide-react";
import { toast } from "sonner";

export default function Onboarding() {
  const [role, setRole] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [grade, setGrade] = useState("");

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
    
    if (!schoolName || !grade || !role) {
      toast.error("Please fill in all fields");
      return;
    }

    updateMutation.mutate({
      school_name: schoolName,
      grade: grade,
      teacher_mode: role === "teacher",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/20" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-48 translate-x-48 blur-3xl" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/10 rounded-full translate-y-48 -translate-x-48 blur-3xl" />

      <Card className="relative w-full max-w-2xl border-0 shadow-2xl bg-white/95 backdrop-blur">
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
            {/* Role Selection */}
            <div className="space-y-3">
              <Label className="text-lg font-semibold text-gray-900">I am a...</Label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setRole("student")}
                  className={`p-6 rounded-2xl border-2 transition-all duration-300 ${
                    role === "student"
                      ? "border-indigo-600 bg-indigo-50 shadow-lg scale-105"
                      : "border-gray-200 hover:border-gray-300 hover:shadow-md"
                  }`}
                >
                  <User className={`w-12 h-12 mx-auto mb-3 ${
                    role === "student" ? "text-indigo-600" : "text-gray-400"
                  }`} />
                  <div className="font-semibold text-lg text-gray-900">Student</div>
                  <div className="text-sm text-gray-600 mt-1">Access courses and activities</div>
                </button>

                <button
                  type="button"
                  onClick={() => setRole("teacher")}
                  className={`p-6 rounded-2xl border-2 transition-all duration-300 ${
                    role === "teacher"
                      ? "border-purple-600 bg-purple-50 shadow-lg scale-105"
                      : "border-gray-200 hover:border-gray-300 hover:shadow-md"
                  }`}
                >
                  <Users className={`w-12 h-12 mx-auto mb-3 ${
                    role === "teacher" ? "text-purple-600" : "text-gray-400"
                  }`} />
                  <div className="font-semibold text-lg text-gray-900">Teacher</div>
                  <div className="text-sm text-gray-600 mt-1">Manage classes and students</div>
                </button>
              </div>
            </div>

            {/* School Name */}
            <div className="space-y-3">
              <Label htmlFor="school" className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <School className="w-5 h-5 text-indigo-600" />
                School Name
              </Label>
              <Input
                id="school"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="Enter your school name"
                className="h-14 text-lg border-2"
                required
              />
            </div>

            {/* Grade */}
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
                  {role === "teacher" && <SelectItem value="teacher">Teacher (All Grades)</SelectItem>}
                </SelectContent>
              </Select>
            </div>

            <Button
              type="submit"
              disabled={!role || !schoolName || !grade || updateMutation.isPending}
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