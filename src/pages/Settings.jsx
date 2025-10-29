
import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings as SettingsIcon, Palette, Shield, Save, Users, LogOut, Lock, Image as ImageIcon, Globe } from "lucide-react";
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
  const [language, setLanguage] = useState(user?.language || 'en');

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
      language: language,
    });
  };

  const handleTeacherModeToggle = () => {
    if (!teacherMode) {
      if (teacherCode !== TEACHER_CODE) {
        toast.error("Incorrect teacher access code");
        return;
      }
      setTeacherMode(true);
      setTeacherCode("");
      toast.success("Teacher mode enabled!");
    } else {
      setTeacherMode(false);
    }
  };

  const handleBannerUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingBanner(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setBannerImage(file_url);
      toast.success('Banner uploaded successfully!');
    } catch (error) {
      toast.error('Failed to upload banner');
    } finally {
      setUploadingBanner(false);
    }
  };

  const handleLogout = async () => {
    if (confirm('Are you sure you want to logout?')) {
      try {
        await base44.auth.logout();
        // If logout is successful, the backend should redirect or clear session.
        // For frontend-only redirect, use: window.location.href = '/login';
        // As a fallback or if backend handles redirect, a reload is fine.
        window.location.reload(); 
      } catch (error) {
        // If logout fails, force reload to login page
        window.location.reload();
      }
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
            <p className="text-gray-600">Manage your account and preferences</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Account Information */}
          <Card className="border-0 shadow-lg bg-white/90 backdrop-blur">
            <CardHeader className="border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Users className="w-5 h-5 text-[var(--primary)]" />
                Account Information
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm text-gray-600">Name</Label>
                  <p className="text-lg font-semibold text-gray-900 mt-1">{user?.full_name || 'Not set'}</p>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Email</Label>
                  <p className="text-lg font-semibold text-gray-900 mt-1">{user?.email}</p>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">School</Label>
                  <p className="text-lg font-semibold text-gray-900 mt-1">{user?.school_name || 'Not set'}</p>
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Grade</Label>
                  <p className="text-lg font-semibold text-gray-900 mt-1">{user?.grade ? `Grade ${user.grade}` : 'Not set'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account & Access */}
          <Card className="border-0 shadow-xl bg-white/90 backdrop-blur">
            <CardHeader className="border-b border-gray-100 bg-gradient-to-r from-indigo-50 to-purple-50">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Users className="w-5 h-5 text-[var(--primary)]" />
                Account & Access
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="school" className="text-sm font-semibold text-gray-700">
                  School Name
                </Label>
                <Input
                  id="school"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="Enter your school name"
                  className="h-11"
                />
              </div>

              <div className="pt-3 border-t border-gray-100">
                <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100">
                  <div className="flex-1">
                    <Label htmlFor="teacher-mode" className="font-semibold text-gray-900 cursor-pointer">
                      Teacher Mode
                    </Label>
                    <p className="text-xs text-gray-600 mt-1">
                      Manage homework, tests & student progress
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
                  <div className="space-y-2 mt-3">
                    <Label htmlFor="teacher-code" className="text-xs font-medium text-gray-600">
                      Teacher Access Code
                    </Label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                          id="teacher-code"
                          type="password"
                          value={teacherCode}
                          onChange={(e) => setTeacherCode(e.target.value)}
                          placeholder="Enter code"
                          className="pl-10 h-10"
                        />
                      </div>
                      <Button
                        onClick={handleTeacherModeToggle}
                        size="sm"
                        className="bg-[var(--primary)] hover:bg-[var(--primary-light)] h-10"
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
                    size="sm"
                    className="w-full mt-3"
                  >
                    Disable Teacher Mode
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Privacy Settings */}
          <Card className="border-0 shadow-xl bg-white/90 backdrop-blur">
            <CardHeader className="border-b border-gray-100 bg-gradient-to-r from-green-50 to-emerald-50">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Shield className="w-5 h-5 text-green-600" />
                Privacy & Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-5">
              <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 border border-gray-200">
                <div className="flex-1">
                  <Label htmlFor="anonymous" className="font-semibold text-gray-900 cursor-pointer">
                    Anonymous Mode
                  </Label>
                  <p className="text-xs text-gray-600 mt-1">
                    Hide your name on public leaderboards
                  </p>
                </div>
                <Switch
                  id="anonymous"
                  checked={anonymousLeaderboard}
                  onCheckedChange={setAnonymousLeaderboard}
                  className="data-[state=checked]:bg-[var(--primary)]"
                />
              </div>

              <div className="space-y-2 pt-3 border-t border-gray-100">
                <Label htmlFor="language" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  Language
                </Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">🇬🇧 English</SelectItem>
                    <SelectItem value="de">🇩🇪 Deutsch</SelectItem>
                    <SelectItem value="es">🇪🇸 Español</SelectItem>
                    <SelectItem value="fr">🇫🇷 Français</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-500">
                  Changes will apply after saving
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Dashboard Banner */}
          <Card className="border-0 shadow-xl bg-white/90 backdrop-blur">
            <CardHeader className="border-b border-gray-100 bg-gradient-to-r from-pink-50 to-rose-50">
              <CardTitle className="flex items-center gap-2 text-lg">
                <ImageIcon className="w-5 h-5 text-pink-600" />
                Dashboard Banner
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                {bannerImage && (
                  <div className="relative rounded-xl overflow-hidden border-2 border-[var(--border)] shadow-md">
                    <img 
                      src={bannerImage} 
                      alt="Banner preview" 
                      className="w-full h-40 object-cover"
                    />
                    <Button
                      variant="destructive"
                      size="sm"
                      className="absolute top-3 right-3 shadow-lg"
                      onClick={() => setBannerImage('')}
                    >
                      Remove
                    </Button>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <Input
                    id="banner"
                    type="file"
                    accept="image/*"
                    onChange={handleBannerUpload}
                    disabled={uploadingBanner}
                    className="cursor-pointer h-11"
                  />
                  {uploadingBanner && (
                    <div className="text-sm text-[var(--primary)] font-medium whitespace-nowrap">
                      Uploading...
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  <ImageIcon className="w-3 h-3" />
                  Upload a custom banner image (recommended: 1200x300px)
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Theme Customization */}
          <Card className="border-0 shadow-xl bg-white/90 backdrop-blur">
            <CardHeader className="border-b border-gray-100 bg-gradient-to-r from-purple-50 to-indigo-50">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Palette className="w-5 h-5 text-purple-600" />
                Theme Customization
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div>
                <Label className="mb-4 block text-sm font-semibold text-gray-700">Quick Presets</Label>
                <div className="grid grid-cols-5 gap-3">
                  {presetColors.map((preset) => (
                    <button
                      key={preset.name}
                      onClick={() => {
                        setPrimaryColor(preset.primary);
                        setAccentColor(preset.accent);
                      }}
                      className="group relative aspect-square rounded-2xl border-2 hover:scale-105 transition-all duration-200 overflow-hidden shadow-md hover:shadow-xl"
                      style={{
                        borderColor: primaryColor === preset.primary ? preset.primary : '#E5E7EB',
                        background: `linear-gradient(135deg, ${preset.primary} 50%, ${preset.accent} 50%)`
                      }}
                    >
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                      <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 text-xs font-bold text-white drop-shadow-lg">
                        {preset.name}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-gray-100">
                <div className="space-y-3">
                  <Label htmlFor="primary-color" className="text-sm font-semibold text-gray-700">
                    Primary Color
                  </Label>
                  <div className="flex gap-3 items-center">
                    <Input
                      id="primary-color"
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-20 h-20 cursor-pointer rounded-xl border-2 p-1"
                    />
                    <Input
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="flex-1 font-mono text-sm h-11"
                      placeholder="#4F46E5"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="accent-color" className="text-sm font-semibold text-gray-700">
                    Accent Color
                  </Label>
                  <div className="flex gap-3 items-center">
                    <Input
                      id="accent-color"
                      type="color"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="w-20 h-20 cursor-pointer rounded-xl border-2 p-1"
                    />
                    <Input
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="flex-1 font-mono text-sm h-11"
                      placeholder="#FF6B6B"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <Button
              onClick={handleSave}
              disabled={updateMutation.isPending}
              className="flex-1 h-14 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white text-lg font-semibold shadow-xl hover:shadow-2xl transition-all"
              size="lg"
            >
              <Save className="w-5 h-5 mr-2" />
              {updateMutation.isPending ? 'Saving...' : 'Save Settings'}
            </Button>

            <Button
              onClick={handleLogout}
              variant="outline"
              size="lg"
              className="h-14 border-2 hover:bg-red-50 hover:border-red-300 hover:text-red-700 px-8 shadow-md"
            >
              <LogOut className="w-5 h-5 mr-2" />
              Logout
            </Button>
          </div>

          <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
            <p className="text-xs text-blue-800 text-center">
              <strong>Note:</strong> Changes will be applied after saving. The page will reload automatically.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
