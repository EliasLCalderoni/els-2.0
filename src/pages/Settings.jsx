
import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Settings as SettingsIcon, Palette, Shield, Save, Users, LogOut, Lock } from "lucide-react";
import { toast } from "sonner";

const TEACHER_CODE = "BananaFling1!";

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
  const [teacherCode, setTeacherCode] = useState("");
  const [bannerImage, setBannerImage] = useState(user?.banner_image || '');
  const [uploadingBanner, setUploadingBanner] = useState(false);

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
      banner_image: bannerImage,
    });
  };

  const handleTeacherModeToggle = () => {
    if (!teacherMode) {
      // Enabling teacher mode - require code
      if (teacherCode !== TEACHER_CODE) {
        toast.error("Incorrect teacher access code");
        return;
      }
      setTeacherMode(true);
      setTeacherCode("");
      toast.success("Teacher mode enabled!");
    } else {
      // Disabling teacher mode - no code needed
      setTeacherMode(false);
    }
  };

  const handleBannerUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingBanner(true);
    try {
      // Ensure base44.integrations.Core.UploadFile is available and correctly configured
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setBannerImage(file_url);
      toast.success('Banner uploaded successfully!');
    } catch (error) {
      console.error("Banner upload error:", error);
      toast.error('Failed to upload banner');
    } finally {
      setUploadingBanner(false);
    }
  };

  const presetColors = [
    { name: 'Indigo', primary: '#4F46E5', accent: '#FF6B6B' },
    { name: 'Purple', primary: '#8B5CF6', accent: '#F59E0B' },
    { name: 'Blue', primary: '#3B82F6', accent: '#10B981' },
    { name: 'Green', primary: '#10B981', accent: '#8B5CF6' },
    { name: 'Pink', primary: '#EC4899', accent: '#F59E0B' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[var(--primary)] to-[var(--primary-light)] flex items-center justify-center shadow-lg">
            <SettingsIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
            <p className="text-gray-600">Customize your experience</p>
          </div>
        </div>

        <div className="space-y-6">
          <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
            <CardHeader className="border-b border-gray-100">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Users className="w-5 h-5 text-[var(--primary)]" />
                Account Mode
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-5 rounded-xl bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100">
                  <div className="flex-1">
                    <Label htmlFor="teacher-mode" className="font-semibold text-lg text-gray-900">
                      Teacher Mode
                    </Label>
                    <p className="text-sm text-gray-600 mt-1">
                      Access homework management, test creation, and student progress tracking
                    </p>
                  </div>
                  <Switch
                    id="teacher-mode"
                    checked={teacherMode}
                    onCheckedChange={() => {}}
                    disabled
                    className="data-[state=checked]:bg-[var(--primary)]"
                  />
                </div>

                {!teacherMode && (
                  <div className="space-y-3">
                    <Label htmlFor="teacher-code" className="text-sm font-medium text-gray-700">
                      Enter Teacher Access Code
                    </Label>
                    <div className="flex gap-3">
                      <div className="relative flex-1">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                          id="teacher-code"
                          type="password"
                          value={teacherCode}
                          onChange={(e) => setTeacherCode(e.target.value)}
                          placeholder="Enter code to enable teacher mode"
                          className="pl-10"
                        />
                      </div>
                      <Button
                        onClick={handleTeacherModeToggle}
                        className="bg-[var(--primary)] hover:bg-[var(--primary-light)]"
                      >
                        Enable
                      </Button>
                    </div>
                  </div>
                )}

                {teacherMode && (
                  <Button
                    onClick={handleTeacherModeToggle}
                    variant="outline"
                    className="w-full"
                  >
                    Disable Teacher Mode
                  </Button>
                )}
              </div>

              <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
                <p className="text-xs text-amber-800">
                  <strong>Note:</strong> You'll need to save settings and the page will reload to apply changes
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
            <CardHeader className="border-b border-gray-100">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Palette className="w-5 h-5 text-[var(--primary)]" />
                Dashboard Banner
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-3">
                <Label htmlFor="banner" className="text-sm font-medium text-gray-700">
                  Custom Banner Image
                </Label>
                {bannerImage && (
                  <div className="relative rounded-lg overflow-hidden border-2 border-[var(--border)] mb-3">
                    <img 
                      src={bannerImage} 
                      alt="Banner preview" 
                      className="w-full h-32 object-cover"
                    />
                    <Button
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() => setBannerImage('')}
                    >
                      Remove
                    </Button>
                  </div>
                )}
                <Input
                  id="banner"
                  type="file"
                  accept="image/*"
                  onChange={handleBannerUpload}
                  disabled={uploadingBanner}
                  className="cursor-pointer"
                />
                {uploadingBanner && (
                  <p className="text-sm text-[var(--primary)]">Uploading...</p>
                )}
                <p className="text-xs text-[var(--text-secondary)]">
                  Upload an image to personalize your dashboard. Recommended size: 1200x300px
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
            <CardHeader className="border-b border-gray-100">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Palette className="w-5 h-5 text-[var(--primary)]" />
                Theme Customization
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div>
                <Label className="mb-4 block text-sm font-medium text-gray-700">Quick Presets</Label>
                <div className="grid grid-cols-5 gap-3">
                  {presetColors.map((preset) => (
                    <button
                      key={preset.name}
                      onClick={() => {
                        setPrimaryColor(preset.primary);
                        setAccentColor(preset.accent);
                      }}
                      className="group relative aspect-square rounded-2xl border-2 hover:scale-105 transition-all duration-200 overflow-hidden"
                      style={{
                        borderColor: primaryColor === preset.primary ? preset.primary : '#E5E7EB',
                        background: `linear-gradient(135deg, ${preset.primary} 50%, ${preset.accent} 50%)`
                      }}
                    >
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                      <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 text-xs font-semibold text-white drop-shadow-lg">
                        {preset.name}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label htmlFor="primary-color" className="text-sm font-medium text-gray-700">
                    Primary Color
                  </Label>
                  <div className="flex gap-3 items-center">
                    <Input
                      id="primary-color"
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-16 h-16 cursor-pointer rounded-xl border-2"
                    />
                    <Input
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="flex-1 font-mono text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="accent-color" className="text-sm font-medium text-gray-700">
                    Accent Color
                  </Label>
                  <div className="flex gap-3 items-center">
                    <Input
                      id="accent-color"
                      type="color"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="w-16 h-16 cursor-pointer rounded-xl border-2"
                    />
                    <Input
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="flex-1 font-mono text-sm"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
            <CardHeader className="border-b border-gray-100">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Shield className="w-5 h-5 text-[var(--primary)]" />
                Privacy & Information
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-3">
                <Label htmlFor="school" className="text-sm font-medium text-gray-700">
                  School Name
                </Label>
                <Input
                  id="school"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="Enter your school name"
                  className="text-base"
                />
              </div>

              <div className="flex items-center justify-between p-5 rounded-xl bg-gray-50 border border-gray-200">
                <div>
                  <Label htmlFor="anonymous" className="font-semibold text-gray-900">
                    Anonymous on Leaderboard
                  </Label>
                  <p className="text-sm text-gray-600 mt-1">
                    Show as "Anonymous" on public leaderboards
                  </p>
                </div>
                <Switch
                  id="anonymous"
                  checked={anonymousLeaderboard}
                  onCheckedChange={setAnonymousLeaderboard}
                  className="data-[state=checked]:bg-[var(--primary)]"
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button
              onClick={handleSave}
              disabled={updateMutation.isPending}
              className="flex-1 h-12 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg"
              size="lg"
            >
              <Save className="w-5 h-5 mr-2" />
              {updateMutation.isPending ? 'Saving...' : 'Save Settings'}
            </Button>

            <Button
              onClick={() => base44.auth.logout()}
              variant="outline"
              size="lg"
              className="h-12 border-2 hover:bg-red-50 hover:border-red-300 hover:text-red-700"
            >
              <LogOut className="w-5 h-5 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
