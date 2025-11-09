
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { School, Award, Users, ChevronDown, Loader2, Save, AlertTriangle, Sun, Moon, Sparkles } from "lucide-react";
import { toast } from "sonner";

export default function Settings() {
  const [schoolName, setSchoolName] = useState("");
  const [grade, setGrade] = useState("");
  const [classSection, setClassSection] = useState("");
  const [showSchoolDropdown, setShowSchoolDropdown] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState("dark");
  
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
      setSelectedTheme(user.theme || "dark");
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

  const themeUpdateMutation = useMutation({
    mutationFn: async (theme) => {
      await base44.auth.updateMe({ theme });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      toast.success("Theme updated!");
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

  const handleThemeChange = (theme) => {
    setSelectedTheme(theme);
    themeUpdateMutation.mutate(theme);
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

  const theme = user?.theme || 'dark';
  const themeStyles = {
    dark: { bg: '#0a0a0a', card: '#1a1a1a', border: '#3f3f46', text: '#ffffff', textSecondary: '#a1a1aa' },
    medium: { bg: '#27272a', card: '#3f3f46', border: '#52525b', text: '#fafafa', textSecondary: '#d4d4d8' },
    light: { bg: '#f9fafb', card: '#ffffff', border: '#e5e7eb', text: '#111827', textSecondary: '#6b7280' }
  };
  const style = themeStyles[theme];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: style.bg }}>
        <Loader2 className="w-8 h-8 animate-spin text-red-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 md:p-8 relative overflow-hidden" style={{ backgroundColor: style.bg }}>
      {/* Angel background */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none flex items-center justify-center">
        <div className="text-[50rem] leading-none">👼</div>
      </div>

      <div className="max-w-2xl mx-auto relative z-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2" style={{ color: style.text }}>Settings</h1>
          <p style={{ color: style.textSecondary }}>Manage your account settings and preferences</p>
        </div>

        {/* Theme Selector */}
        <Card className="border shadow-xl mb-6" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <CardHeader>
            <CardTitle className="text-xl" style={{ color: style.text }}>Theme Preference</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <button
                onClick={() => handleThemeChange('light')}
                className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-all ${selectedTheme === 'light' ? 'border-red-500' : ''}`}
                style={{ borderColor: selectedTheme === 'light' ? '#ef4444' : style.border, backgroundColor: selectedTheme === 'light' ? (theme === 'light' ? '#fee2e2' : style.bg) : 'transparent' }}
              >
                <Sun className="w-8 h-8 mb-2" style={{ color: selectedTheme === 'light' ? '#ef4444' : style.textSecondary }}/>
                <p className="text-sm font-medium" style={{ color: selectedTheme === 'light' ? '#ef4444' : style.text }}>Light</p>
              </button>

              <button
                onClick={() => handleThemeChange('medium')}
                className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-all ${selectedTheme === 'medium' ? 'border-red-500' : ''}`}
                style={{ borderColor: selectedTheme === 'medium' ? '#ef4444' : style.border, backgroundColor: selectedTheme === 'medium' ? (theme === 'light' ? '#fee2e2' : style.bg) : 'transparent' }}
              >
                <Sparkles className="w-8 h-8 mb-2" style={{ color: selectedTheme === 'medium' ? '#ef4444' : style.textSecondary }}/>
                <p className="text-sm font-medium" style={{ color: selectedTheme === 'medium' ? '#ef4444' : style.text }}>Medium</p>
              </button>

              <button
                onClick={() => handleThemeChange('dark')}
                className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-all ${selectedTheme === 'dark' ? 'border-red-500' : ''}`}
                style={{ borderColor: selectedTheme === 'dark' ? '#ef4444' : style.border, backgroundColor: selectedTheme === 'dark' ? (theme === 'light' ? '#fee2e2' : style.bg) : 'transparent' }}
              >
                <Moon className="w-8 h-8 mb-2" style={{ color: selectedTheme === 'dark' ? '#ef4444' : style.textSecondary }}/>
                <p className="text-sm font-medium" style={{ color: selectedTheme === 'dark' ? '#ef4444' : style.text }}>Dark</p>
              </button>
            </div>
          </CardContent>
        </Card>

        <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <CardHeader>
            <CardTitle className="text-xl" style={{ color: style.text }}>Academic Information</CardTitle>
          </CardHeader>
          <CardContent>
            {!showEditForm ? (
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-start justify-between py-3 border-b" style={{ borderColor: style.border }}>
                    <div>
                      <p className="text-sm font-medium flex items-center gap-2" style={{ color: style.textSecondary }}>
                        <School className="w-4 h-4" />
                        School Name
                      </p>
                      <p className="text-base mt-1" style={{ color: style.text }}>{user?.school_name}</p>
                    </div>
                  </div>

                  <div className="flex items-start justify-between py-3 border-b" style={{ borderColor: style.border }}>
                    <div>
                      <p className="text-sm font-medium flex items-center gap-2" style={{ color: style.textSecondary }}>
                        <Award className="w-4 h-4" />
                        Grade Level
                      </p>
                      <p className="text-base mt-1" style={{ color: style.text }}>Grade {user?.grade}</p>
                    </div>
                  </div>

                  <div className="flex items-start justify-between py-3 border-b" style={{ borderColor: style.border }}>
                    <div>
                      <p className="text-sm font-medium flex items-center gap-2" style={{ color: style.textSecondary }}>
                        <Users className="w-4 h-4" />
                        Class Section
                      </p>
                      <p className="text-base mt-1" style={{ color: style.text }}>Class {user?.class_section}</p>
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
                    style={{ borderColor: style.border, color: style.text, backgroundColor: style.card }}
                  >
                    Change School, Grade and Class
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-3">
                  <Label htmlFor="school" className="text-base font-semibold" style={{ color: style.text }}>
                    <School className="w-5 h-5 text-red-600 inline-block align-middle mr-2" />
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
                        style={{ borderColor: style.border, backgroundColor: style.card, color: style.text }}
                      />
                      <ChevronDown 
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none"
                        style={{ color: style.textSecondary }}
                      />
                    </div>
                    
                    {showSchoolDropdown && filteredSchools.length > 0 && (
                      <div className="absolute z-50 w-full mt-2 border-2 rounded-xl shadow-xl max-h-64 overflow-y-auto" style={{ backgroundColor: style.card, borderColor: style.border }}>
                        {filteredSchools.map((school) => (
                          <button
                            key={school}
                            type="button"
                            onClick={() => handleSchoolSelect(school)}
                            className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors border-b last:border-b-0"
                            style={{ borderColor: style.border, color: style.text }}
                          >
                            <span style={{ color: style.text }}>{school}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="grade" className="text-base font-semibold" style={{ color: style.text }}>
                    <Award className="w-5 h-5 text-red-600 inline-block align-middle mr-2" />
                    Grade Level
                  </Label>
                  <Select value={grade} onValueChange={setGrade} required>
                    <SelectTrigger className="h-12 text-base border-2" style={{ borderColor: style.border, backgroundColor: style.card, color: style.text }}>
                      <SelectValue placeholder="Select your grade" />
                    </SelectTrigger>
                    <SelectContent style={{ backgroundColor: style.card, borderColor: style.border }}>
                      <SelectItem value="5" style={{ color: style.text }}>Grade 5</SelectItem>
                      <SelectItem value="6" style={{ color: style.text }}>Grade 6</SelectItem>
                      <SelectItem value="7" style={{ color: style.text }}>Grade 7</SelectItem>
                      <SelectItem value="8" style={{ color: style.text }}>Grade 8</SelectItem>
                      <SelectItem value="9" style={{ color: style.text }}>Grade 9</SelectItem>
                      <SelectItem value="10" style={{ color: style.text }}>Grade 10</SelectItem>
                      <SelectItem value="11" style={{ color: style.text }}>Grade 11</SelectItem>
                      <SelectItem value="12" style={{ color: style.text }}>Grade 12</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="class" className="text-base font-semibold" style={{ color: style.text }}>
                    <Users className="w-5 h-5 text-red-600 inline-block align-middle mr-2" />
                    Class Section
                  </Label>
                  <Select value={classSection} onValueChange={setClassSection} required>
                    <SelectTrigger className="h-12 text-base border-2" style={{ borderColor: style.border, backgroundColor: style.card, color: style.text }}>
                      <SelectValue placeholder="Select your class" />
                    </SelectTrigger>
                    <SelectContent style={{ backgroundColor: style.card, borderColor: style.border }}>
                      <SelectItem value="A" style={{ color: style.text }}>Class A</SelectItem>
                      <SelectItem value="B" style={{ color: style.text }}>Class B</SelectItem>
                      <SelectItem value="C" style={{ color: style.text }}>Class C</SelectItem>
                      <SelectItem value="D" style={{ color: style.text }}>Class D</SelectItem>
                      <SelectItem value="E" style={{ color: style.text }}>Class E</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="pt-4 border-t flex gap-3" style={{ borderColor: style.border }}>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCancelEdit}
                    disabled={updateMutation.isPending}
                    className="flex-1 h-12 text-base font-medium"
                    style={{ borderColor: style.border, color: style.text, backgroundColor: style.card }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={!schoolName || !grade || !classSection || updateMutation.isPending}
                    className="flex-1 h-12 text-base font-semibold bg-red-600 hover:bg-red-700 text-white"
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

        <Card className="border shadow-xl mt-6" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <CardHeader>
            <CardTitle className="text-xl" style={{ color: style.text }}>Account Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b" style={{ borderColor: style.border }}>
              <div>
                <p className="text-sm font-medium" style={{ color: style.textSecondary }}>Email</p>
                <p className="text-base" style={{ color: style.text }}>{user?.email}</p>
              </div>
            </div>
            <div className="flex justify-between items-center py-3 border-b" style={{ borderColor: style.border }}>
              <div>
                <p className="text-sm font-medium" style={{ color: style.textSecondary }}>Full Name</p>
                <p className="text-base" style={{ color: style.text }}>{user?.full_name}</p>
              </div>
            </div>
            <div className="flex justify-between items-center py-3">
              <div>
                <p className="text-sm font-medium" style={{ color: style.textSecondary }}>Role</p>
                <p className="text-base capitalize" style={{ color: style.text }}>{user?.role_type || 'Student'}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
