import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { School, Award, Users, ChevronDown, Loader2, Save, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

export default function Settings() {
  const [schoolName, setSchoolName] = useState("");
  const [grade, setGrade] = useState("");
  const [classSection, setClassSection] = useState("");
  const [showSchoolDropdown, setShowSchoolDropdown] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  
  const queryClient = useQueryClient();

  const { data: user, isLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  useEffect(() => {
    if (user) {
      setSchoolName(user.school_name || "");
      setGrade(user.grade || "");
      setClassSection(user.class_section || "");
    }
  }, [user]);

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
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      queryClient.invalidateQueries({ queryKey: ['homework'] });
      toast.success("Settings updated successfully!");
      setShowEditForm(false);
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

  const handleCancelEdit = () => {
    setSchoolName(user?.school_name || "");
    setGrade(user?.grade || "");
    setClassSection(user?.class_section || "");
    setShowEditForm(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a]">
        <Loader2 className="w-8 h-8 animate-spin text-red-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-6 md:p-8 relative overflow-hidden">
      {/* Angel background */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none flex items-center justify-center">
        <div className="text-[50rem] leading-none">👼</div>
      </div>

      <div className="max-w-2xl mx-auto relative z-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Settings</h1>
          <p className="text-gray-600">Manage your account settings and preferences</p>
        </div>

        <Card className="border border-gray-200 bg-white shadow-xl">
          <CardHeader>
            <CardTitle className="text-xl">Academic Information</CardTitle>
          </CardHeader>
          <CardContent>
            {!showEditForm ? (
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-start justify-between py-3 border-b">
                    <div>
                      <p className="text-sm font-medium text-gray-500 flex items-center gap-2">
                        <School className="w-4 h-4" />
                        School Name
                      </p>
                      <p className="text-base text-gray-900 mt-1">{user?.school_name}</p>
                    </div>
                  </div>

                  <div className="flex items-start justify-between py-3 border-b">
                    <div>
                      <p className="text-sm font-medium text-gray-500 flex items-center gap-2">
                        <Award className="w-4 h-4" />
                        Grade Level
                      </p>
                      <p className="text-base text-gray-900 mt-1">Grade {user?.grade}</p>
                    </div>
                  </div>

                  <div className="flex items-start justify-between py-3 border-b">
                    <div>
                      <p className="text-sm font-medium text-gray-500 flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        Class Section
                      </p>
                      <p className="text-base text-gray-900 mt-1">Class {user?.class_section}</p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 space-y-4">
                  <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-amber-900">Important Notice</p>
                      <p className="text-sm text-amber-700 mt-1">
                        Changing your school, grade, or class will update which homework assignments you can see. Only change these if you've switched classes.
                      </p>
                    </div>
                  </div>

                  <Button
                    onClick={() => setShowEditForm(true)}
                    variant="outline"
                    className="w-full h-12 text-base font-medium border-2 hover:bg-gray-50"
                  >
                    Change School, Grade and Class
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-3">
                  <Label htmlFor="school" className="text-base font-semibold text-gray-900 flex items-center gap-2">
                    <School className="w-5 h-5 text-red-600" />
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
                        className="h-12 text-base border-2 pr-10"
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
                            className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0"
                          >
                            <span className="text-gray-900">{school}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="grade" className="text-base font-semibold text-gray-900 flex items-center gap-2">
                    <Award className="w-5 h-5 text-red-600" />
                    Grade Level
                  </Label>
                  <Select value={grade} onValueChange={setGrade} required>
                    <SelectTrigger className="h-12 text-base border-2">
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
                  <Label htmlFor="class" className="text-base font-semibold text-gray-900 flex items-center gap-2">
                    <Users className="w-5 h-5 text-red-600" />
                    Class Section
                  </Label>
                  <Select value={classSection} onValueChange={setClassSection} required>
                    <SelectTrigger className="h-12 text-base border-2">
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

                <div className="pt-4 border-t flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCancelEdit}
                    disabled={updateMutation.isPending}
                    className="flex-1 h-12 text-base font-medium"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={!schoolName || !grade || !classSection || updateMutation.isPending}
                    className="flex-1 h-12 text-base font-semibold bg-red-600 hover:bg-red-700"
                  >
                    {updateMutation.isPending ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-5 h-5 mr-2" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>

        <Card className="border border-gray-200 bg-white shadow-xl mt-6">
          <CardHeader>
            <CardTitle className="text-xl">Account Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b">
              <div>
                <p className="text-sm font-medium text-gray-500">Email</p>
                <p className="text-base text-gray-900">{user?.email}</p>
              </div>
            </div>
            <div className="flex justify-between items-center py-3 border-b">
              <div>
                <p className="text-sm font-medium text-gray-500">Full Name</p>
                <p className="text-base text-gray-900">{user?.full_name}</p>
              </div>
            </div>
            <div className="flex justify-between items-center py-3">
              <div>
                <p className="text-sm font-medium text-gray-500">Role</p>
                <p className="text-base text-gray-900 capitalize">{user?.role_type || 'Student'}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}