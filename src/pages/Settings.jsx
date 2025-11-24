import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { School, Award, Users, ChevronDown, Loader2, Save, AlertTriangle, Upload, X, Palette, RotateCcw, GraduationCap, Languages } from "lucide-react";
import { toast } from "sonner";
import { getTranslation } from "@/components/utils/translations";

// Helper function to calculate contrasting text color
const getContrastColor = (hexColor) => {
  if (!hexColor) return '#ffffff';
  // Remove # if present
  const hex = hexColor.replace('#', '');
  // Convert to RGB
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  // Calculate luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  // Return black for light backgrounds, white for dark backgrounds
  return luminance > 0.5 ? '#000000' : '#ffffff';
};

export default function Settings() {
  const [schoolName, setSchoolName] = useState("");
  const [grade, setGrade] = useState("");
  const [classSection, setClassSection] = useState("");
  const [showSchoolDropdown, setShowSchoolDropdown] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState("dark");
  const [selectedBackground, setSelectedBackground] = useState("");
  const [blurBackground, setBlurBackground] = useState(false);
  const [uploadingBackground, setUploadingBackground] = useState(false);
  
  // Custom accent color
  const [accentColor, setAccentColor] = useState('#ef4444');
  
  // Language preference
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  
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
      setSelectedBackground(user.background_image || "");
      setBlurBackground(user.blur_background || false);
      
      // Load custom accent color if it exists
      if (user.accent_color) {
        setAccentColor(user.accent_color);
      }
      
      // Load language preference
      if (user.language) {
        setSelectedLanguage(user.language);
      }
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
      const lang = user?.language || 'en';
      toast.success(getTranslation(lang, 'settingsUpdated'));
      setShowEditForm(false);
    },
  });

  const themeUpdateMutation = useMutation({
    mutationFn: async (data) => {
      await base44.auth.updateMe(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      const lang = user?.language || 'en';
      toast.success(getTranslation(lang, 'themeUpdated'));
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const lang = user?.language || 'en';
    if (!schoolName || !grade || !classSection) {
      toast.error(getTranslation(lang, 'fillAllFields'));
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
    themeUpdateMutation.mutate({ theme });
  };

  const handleBackgroundUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingBackground(true);
    const lang = user?.language || 'en';
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setSelectedBackground(file_url);
      themeUpdateMutation.mutate({ background_image: file_url });
      toast.success(getTranslation(lang, 'backgroundUploaded'));
    } catch (error) {
      toast.error(getTranslation(lang, 'uploadFailed'));
    } finally {
      setUploadingBackground(false);
    }
  };

  const handleRemoveBackground = () => {
    setSelectedBackground("");
    themeUpdateMutation.mutate({ background_image: "" });
    const lang = user?.language || 'en';
    toast.success(getTranslation(lang, 'backgroundRemoved'));
  };

  const handleBlurToggle = (checked) => {
    setBlurBackground(checked);
    themeUpdateMutation.mutate({ blur_background: checked });
  };

  const handleAccentColorChange = (value) => {
    setAccentColor(value);
  };

  const handleSaveAccentColor = () => {
    themeUpdateMutation.mutate({ accent_color: accentColor });
  };

  const handleResetAccentColor = () => {
    const defaultAccent = '#ef4444';
    setAccentColor(defaultAccent);
    themeUpdateMutation.mutate({ accent_color: defaultAccent });
  };

  const handleLanguageChange = (language) => {
    setSelectedLanguage(language);
    themeUpdateMutation.mutate({ language }, {
      onSuccess: () => {
        toast.success(getTranslation(language, 'languageUpdated'));
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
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

  const theme = user?.theme || 'dark';
  const lang = user?.language || 'en';
  const t = (key) => getTranslation(lang, key);
  
  const themeStyles = {
    dark: { bg: '#0a0a0a', card: '#1a1a1a', border: '#3f3f46', text: '#ffffff', textSecondary: '#a1a1aa' },
    medium: { bg: '#27272a', card: '#3f3f46', border: '#52525b', text: '#fafafa', textSecondary: '#d4d4d8' },
    light: { bg: '#f9fafb', card: '#ffffff', border: '#e5e7eb', text: '#111827', textSecondary: '#6b7280' }
  };
  
  const style = themeStyles[theme];
  const accent = user?.accent_color || '#ef4444';

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: style.bg }}>
        <Loader2 className="w-8 h-8 animate-spin text-red-500" />
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen p-6 md:p-8 relative overflow-hidden" 
      style={{ 
        backgroundColor: style.bg,
        backgroundImage: selectedBackground ? `url(${selectedBackground})` : 'none',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      {selectedBackground && blurBackground && (
        <div className="absolute inset-0 z-0 backdrop-blur-md" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}></div>
      )}
      <div className="max-w-2xl mx-auto relative z-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2" style={{ color: style.text }}>{t('settingsTitle')}</h1>
          <p style={{ color: style.textSecondary }}>{t('settingsDescription')}</p>
        </div>

        {/* Language Selector */}
        <Card className="border shadow-xl mb-6" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2" style={{ color: style.text }}>
              <Languages className="w-5 h-5" />
              {t('languagePreference')}
            </CardTitle>
            <p className="text-sm mt-1" style={{ color: style.textSecondary }}>
              {t('languagePreferenceDescription')}
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Label htmlFor="language-select" className="text-base font-medium" style={{ color: style.text }}>
                {t('selectLanguage')}
              </Label>
              <Select value={selectedLanguage} onValueChange={handleLanguageChange}>
                <SelectTrigger 
                  id="language-select"
                  className="h-12 text-base border-2" 
                  style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">{t('english')}</SelectItem>
                  <SelectItem value="de">{t('german')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Theme Selector */}
        <Card className="border shadow-xl mb-6" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <CardHeader>
            <CardTitle className="text-xl" style={{ color: style.text }}>{t('themePreference')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <button
                onClick={() => handleThemeChange('light')}
                className={`p-4 rounded-lg border-2 transition-all ${selectedTheme === 'light' ? 'ring-2 ring-red-500' : ''}`}
                style={{ borderColor: selectedTheme === 'light' ? '#ef4444' : style.border, backgroundColor: selectedTheme === 'light' ? (theme === 'light' ? '#fee2e2' : style.bg) : 'transparent' }}
              >
                <div className="w-full h-20 rounded bg-white border border-gray-200 mb-2"></div>
                <p className="text-sm font-medium" style={{ color: style.text }}>{t('light')}</p>
              </button>

              <button
                onClick={() => handleThemeChange('medium')}
                className={`p-4 rounded-lg border-2 transition-all ${selectedTheme === 'medium' ? 'ring-2 ring-red-500' : ''}`}
                style={{ borderColor: selectedTheme === 'medium' ? '#ef4444' : style.border, backgroundColor: selectedTheme === 'medium' ? (theme === 'light' ? '#fee2e2' : style.bg) : 'transparent' }}
              >
                <div className="w-full h-20 rounded bg-zinc-700 mb-2"></div>
                <p className="text-sm font-medium" style={{ color: style.text }}>{t('medium')}</p>
              </button>

              <button
                onClick={() => handleThemeChange('dark')}
                className={`p-4 rounded-lg border-2 transition-all ${selectedTheme === 'dark' ? 'ring-2 ring-red-500' : ''}`}
                style={{ borderColor: selectedTheme === 'dark' ? '#ef4444' : style.border, backgroundColor: selectedTheme === 'dark' ? (theme === 'light' ? '#fee2e2' : style.bg) : 'transparent' }}
              >
                <div className="w-full h-20 rounded bg-black mb-2"></div>
                <p className="text-sm font-medium" style={{ color: style.text }}>{t('dark')}</p>
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Accent Color Customization */}
        <Card className="border shadow-xl mb-6" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2" style={{ color: style.text }}>
              <Palette className="w-5 h-5" />
              {t('accentColor')}
            </CardTitle>
            <p className="text-sm mt-1" style={{ color: style.textSecondary }}>
              {t('accentColorDescription')}
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex gap-4 items-center">
                <div className="space-y-2">
                  <Label htmlFor="accent-color" className="text-base font-medium" style={{ color: style.text }}>
                    {t('chooseYourColor')}
                  </Label>
                  <Input
                    id="accent-color"
                    type="color"
                    value={accentColor}
                    onChange={(e) => handleAccentColorChange(e.target.value)}
                    className="h-16 w-24 cursor-pointer"
                  />
                </div>
                
                <div className="flex-1 space-y-3">
                  <div className="p-4 rounded-lg border-2" style={{ backgroundColor: accentColor, borderColor: style.border }}>
                    <p className="text-lg font-bold" style={{ color: getContrastColor(accentColor) }}>
                      {t('activeCardPreview')}
                    </p>
                    <p className="text-sm" style={{ color: getContrastColor(accentColor) }}>
                      {t('activeCardPreviewDescription')}
                    </p>
                  </div>
                  
                  <div className="flex gap-2 items-center p-3 rounded-lg border" style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}>
                    <GraduationCap className="w-6 h-6" style={{ color: accentColor }} />
                    <span style={{ color: style.text }}>{t('iconLogoColor')}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t" style={{ borderColor: style.border }}>
              <Button
                onClick={handleResetAccentColor}
                variant="outline"
                className="flex-1"
                disabled={themeUpdateMutation.isPending}
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                {t('resetToRed')}
              </Button>
              <Button
                onClick={handleSaveAccentColor}
                disabled={themeUpdateMutation.isPending}
                className="flex-1"
                style={{ backgroundColor: accentColor, color: getContrastColor(accentColor) }}
              >
                {themeUpdateMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {t('saving')}
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    {t('saveAccentColor')}
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Background Upload */}
        <Card className="border shadow-xl mb-6" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <CardHeader>
            <CardTitle className="text-xl" style={{ color: style.text }}>{t('customBackground')}</CardTitle>
            <p className="text-sm mt-1" style={{ color: style.textSecondary }}>
              {t('customBackgroundDescription')}
            </p>
          </CardHeader>
          <CardContent>
            {selectedBackground ? (
              <div className="space-y-4">
                <div className="relative aspect-video rounded-lg overflow-hidden border-2" style={{ borderColor: style.border }}>
                  <img
                    src={selectedBackground}
                    alt="Current background"
                    className="w-full h-full object-cover"
                  />
                  <Button
                    onClick={handleRemoveBackground}
                    className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white"
                    size="sm"
                  >
                    <X className="w-4 h-4 mr-1" />
                    {t('remove')}
                  </Button>
                </div>

                {/* Blur Toggle */}
                <div className="flex items-center justify-between p-4 rounded-lg border" style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}>
                  <div className="flex-1">
                    <Label htmlFor="blur-toggle" className="text-base font-medium cursor-pointer" style={{ color: style.text }}>
                      {t('blurBackground')}
                    </Label>
                    <p className="text-sm mt-1" style={{ color: style.textSecondary }}>
                      {t('blurBackgroundDescription')}
                    </p>
                  </div>
                  <Switch
                    id="blur-toggle"
                    checked={blurBackground}
                    onCheckedChange={handleBlurToggle}
                  />
                </div>
              </div>
            ) : (
              <div className="border-2 border-dashed rounded-lg p-8 text-center" style={{ borderColor: style.border }}>
                <Upload className="w-12 h-12 mx-auto mb-4" style={{ color: style.textSecondary }} />
                <p className="mb-4" style={{ color: style.text }}>
                  {uploadingBackground ? t('uploading') : t('uploadBackgroundImage')}
                </p>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleBackgroundUpload}
                  disabled={uploadingBackground}
                  className="max-w-xs mx-auto"
                  style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}
                />
                <p className="text-sm mt-4" style={{ color: style.textSecondary }}>
                  {t('recommendedResolution')}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <CardHeader>
            <CardTitle className="text-xl" style={{ color: style.text }}>{t('academicInformation')}</CardTitle>
          </CardHeader>
          <CardContent>
            {!showEditForm ? (
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-start justify-between py-3 border-b" style={{ borderColor: style.border }}>
                    <div>
                      <p className="text-sm font-medium flex items-center gap-2" style={{ color: style.textSecondary }}>
                        <School className="w-4 h-4" />
                        {t('schoolName')}
                      </p>
                      <p className="text-base mt-1" style={{ color: style.text }}>{user?.school_name}</p>
                    </div>
                  </div>

                  <div className="flex items-start justify-between py-3 border-b" style={{ borderColor: style.border }}>
                    <div>
                      <p className="text-sm font-medium flex items-center gap-2" style={{ color: style.textSecondary }}>
                        <Award className="w-4 h-4" />
                        {t('gradeLevel')}
                      </p>
                      <p className="text-base mt-1" style={{ color: style.text }}>{t('grade')} {user?.grade}</p>
                    </div>
                  </div>

                  <div className="flex items-start justify-between py-3 border-b" style={{ borderColor: style.border }}>
                    <div>
                      <p className="text-sm font-medium flex items-center gap-2" style={{ color: style.textSecondary }}>
                        <Users className="w-4 h-4" />
                        {t('classSection')}
                      </p>
                      <p className="text-base mt-1" style={{ color: style.text }}>{t('class')} {user?.class_section}</p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 space-y-4">
                  <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-amber-900">{t('importantNotice')}</p>
                      <p className="text-sm text-amber-700 mt-1">
                        {t('importantNoticeDescription')}
                      </p>
                    </div>
                  </div>

                  <Button
                    onClick={() => setShowEditForm(true)}
                    variant="outline"
                    className="w-full h-12 text-base font-medium border-2"
                    style={{ borderColor: style.border, color: style.text }}
                  >
                    {t('changeSchoolGradeClass')}
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-3">
                  <Label htmlFor="school" className="text-base font-semibold flex items-center gap-2" style={{ color: style.text }}>
                    <School className="w-5 h-5 text-red-600" />
                    {t('schoolName')}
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
                        style={{ backgroundColor: style.card, borderColor: style.border, color: style.text }}
                        required
                      />
                      <ChevronDown 
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 pointer-events-none"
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
                            className="w-full px-4 py-3 text-left hover:opacity-80 transition-colors border-b last:border-b-0"
                            style={{ borderColor: style.border }}
                          >
                            <span style={{ color: style.text }}>{school}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="grade" className="text-base font-semibold flex items-center gap-2" style={{ color: style.text }}>
                    <Award className="w-5 h-5 text-red-600" />
                    {t('gradeLevel')}
                  </Label>
                  <Select value={grade} onValueChange={setGrade} required>
                    <SelectTrigger className="h-12 text-base border-2" style={{ backgroundColor: style.card, borderColor: style.border, color: style.text }}>
                      <SelectValue placeholder="Select your grade" />
                    </SelectTrigger>
                    <SelectContent style={{ backgroundColor: style.card, borderColor: style.border }}>
                      <SelectItem value="5">{t('grade')} 5</SelectItem>
                      <SelectItem value="6">{t('grade')} 6</SelectItem>
                      <SelectItem value="7">{t('grade')} 7</SelectItem>
                      <SelectItem value="8">{t('grade')} 8</SelectItem>
                      <SelectItem value="9">{t('grade')} 9</SelectItem>
                      <SelectItem value="10">{t('grade')} 10</SelectItem>
                      <SelectItem value="11">{t('grade')} 11</SelectItem>
                      <SelectItem value="12">{t('grade')} 12</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="class" className="text-base font-semibold flex items-center gap-2" style={{ color: style.text }}>
                    <Users className="w-5 h-5 text-red-600" />
                    {t('classSection')}
                  </Label>
                  <Select value={classSection} onValueChange={setClassSection} required>
                    <SelectTrigger className="h-12 text-base border-2" style={{ backgroundColor: style.card, borderColor: style.border, color: style.text }}>
                      <SelectValue placeholder="Select your class" />
                    </SelectTrigger>
                    <SelectContent style={{ backgroundColor: style.card, borderColor: style.border }}>
                      <SelectItem value="A">{t('class')} A</SelectItem>
                      <SelectItem value="B">{t('class')} B</SelectItem>
                      <SelectItem value="C">{t('class')} C</SelectItem>
                      <SelectItem value="D">{t('class')} D</SelectItem>
                      <SelectItem value="E">{t('class')} E</SelectItem>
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
                  >
                    {t('cancel')}
                  </Button>
                  <Button
                    type="submit"
                    disabled={!schoolName || !grade || !classSection || updateMutation.isPending}
                    className="flex-1 h-12 text-base font-semibold bg-red-600 hover:bg-red-700 text-white"
                  >
                    {updateMutation.isPending ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        {t('saving')}
                      </>
                    ) : (
                      <>
                        <Save className="w-5 h-5 mr-2" />
                        {t('saveChanges')}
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
            <CardTitle className="text-xl" style={{ color: style.text }}>{t('accountInformation')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b" style={{ borderColor: style.border }}>
              <div>
                <p className="text-sm font-medium" style={{ color: style.textSecondary }}>{t('email')}</p>
                <p className="text-base" style={{ color: style.text }}>{user?.email}</p>
              </div>
            </div>
            <div className="flex justify-between items-center py-3 border-b" style={{ borderColor: style.border }}>
              <div>
                <p className="text-sm font-medium" style={{ color: style.textSecondary }}>{t('fullName')}</p>
                <p className="text-base" style={{ color: style.text }}>{user?.full_name}</p>
              </div>
            </div>
            <div className="flex justify-between items-center py-3">
              <div>
                <p className="text-sm font-medium" style={{ color: style.textSecondary }}>{t('role')}</p>
                <p className="text-base capitalize" style={{ color: style.text }}>{user?.role_type || t('student')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}