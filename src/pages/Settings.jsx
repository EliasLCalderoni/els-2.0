import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Settings as SettingsIcon, Palette, Shield, Save, Users, LogOut } from "lucide-react";
import { toast } from "sonner";

export default function Settings() {
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const [primaryColor, setPrimaryColor] = useState(user?.primary_color || '#4F46E5');
  const [accentColor, setAccentColor] = useState(user?.accent_color || '#FF6B6B');
  const [anonymousLeaderboard, setAnonymousLeaderboard] = useState(user?.anonymous_leaderboard || false);
  const [schoolName, setSchoolName] = useState(user?.school_name || '');
  const [teacherMode, setTeacherMode] = useState(user?.teacher_mode || false);

  const updateMutation = useMutation({
    mutationFn: (data) => base44.auth.updateMe(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      toast.success('Settings saved successfully!');
      window.location.reload();
    },
  });

  const handleSave = () => {
    updateMutation.mutate({
      primary_color: primaryColor,
      accent_color: accentColor,
      anonymous_leaderboard: anonymousLeaderboard,
      school_name: schoolName,
      teacher_mode: teacherMode,
    });
  };

  const presetColors = [
    { name: 'Indigo', primary: '#4F46E5', accent: '#FF6B6B' },
    { name: 'Purple', primary: '#8B5CF6', accent: '#F59E0B' },
    { name: 'Blue', primary: '#3B82F6', accent: '#10B981' },
    { name: 'Green', primary: '#10B981', accent: '#8B5CF6' },
    { name: 'Pink', primary: '#EC4899', accent: '#F59E0B' },
  ];

  return (
    <div className="min-h-screen bg-[var(--background)] p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <SettingsIcon className="w-8 h-8 text-[var(--primary)]" />
          <div>
            <h1 className="text-3xl font-bold text-[var(--text-primary)]">Settings</h1>
            <p className="text-[var(--text-secondary)]">Customize your experience</p>
          </div>
        </div>

        <div className="space-y-6">
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Account Mode
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-100">
                <div>
                  <Label htmlFor="teacher-mode" className="font-semibold text-lg">Teacher Mode</Label>
                  <p className="text-sm text-[var(--text-secondary)] mt-1">
                    Enable to access homework management, test creation, and student progress tracking
                  </p>
                </div>
                <Switch
                  id="teacher-mode"
                  checked={teacherMode}
                  onCheckedChange={setTeacherMode}
                  className="data-[state=checked]:bg-[var(--primary)]"
                />
              </div>
              <p className="text-xs text-[var(--text-secondary)] bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                <strong>Note:</strong> You'll need to save settings and the page will reload to switch modes
              </p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="w-5 h-5" />
                Theme Customization
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label className="mb-3 block">Quick Presets</Label>
                <div className="grid grid-cols-5 gap-3">
                  {presetColors.map((preset) => (
                    <button
                      key={preset.name}
                      onClick={() => {
                        setPrimaryColor(preset.primary);
                        setAccentColor(preset.accent);
                      }}
                      className="p-3 rounded-xl border-2 hover:shadow-md transition-all"
                      style={{
                        borderColor: primaryColor === preset.primary ? preset.primary : '#E5E7EB',
                        background: `linear-gradient(135deg, ${preset.primary} 50%, ${preset.accent} 50%)`
                      }}
                    >
                      <div className="text-xs font-medium text-white text-center mt-8">
                        {preset.name}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="primary-color">Primary Color</Label>
                  <div className="flex gap-3 items-center">
                    <Input
                      id="primary-color"
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-20 h-12 cursor-pointer"
                    />
                    <Input
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="flex-1"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="accent-color">Accent Color</Label>
                  <div className="flex gap-3 items-center">
                    <Input
                      id="accent-color"
                      type="color"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="w-20 h-12 cursor-pointer"
                    />
                    <Input
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="flex-1"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Privacy & Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="school">School Name</Label>
                <Input
                  id="school"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="Enter your school name"
                />
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg bg-gray-50">
                <div>
                  <Label htmlFor="anonymous" className="font-semibold">Anonymous on Leaderboard</Label>
                  <p className="text-sm text-[var(--text-secondary)] mt-1">
                    Show as "Anonymous" on public leaderboards
                  </p>
                </div>
                <Switch
                  id="anonymous"
                  checked={anonymousLeaderboard}
                  onCheckedChange={setAnonymousLeaderboard}
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button
              onClick={handleSave}
              disabled={updateMutation.isPending}
              className="flex-1 bg-[var(--success)] hover:bg-[var(--success)]/90"
              size="lg"
            >
              <Save className="w-4 h-4 mr-2" />
              {updateMutation.isPending ? 'Saving...' : 'Save Settings'}
            </Button>

            <Button
              onClick={() => base44.auth.logout()}
              variant="outline"
              size="lg"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}