import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { School, Award, Users, ChevronDown, Loader2, Save, AlertTriangle, Upload, X, Languages } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "@/utils/translations";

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
  const [selectedLanguage, setSelectedLanguage] = useState("de");
  
  const queryClient = useQueryClient();

  const { data: user, isLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { t } = useTranslation(user?.language || 'de');

  useEffect(() => {
    if (user) {
      setSchoolName(user.school_name || "");
      setGrade(user.grade || "");
      setClassSection(user.class_section || "");
      setSelectedTheme(user.theme || "dark");
      setSelectedBackground(user.background_image || "");
      setBlurBackground(user.blur_background || false);
      setSelectedLanguage(user.language || "de");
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
      toast.success(t('settingsUpdated'));
      setShowEditForm(false);
    },
  });

  const themeUpdateMutation = useMutation({
    mutationFn: async (data) => {
      await base44.auth.updateMe(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      toast.success(t('themeUpdated'));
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
    themeUpdateMutation.mutate({ theme });
  };

  const handleLanguageChange = (language) => {
    setSelectedLanguage(language);
    themeUpdateMutation.mutate({ language });
    toast.success(t('languageUpdated'));
  };

  const handleBackgroundUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingBackground(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setSelectedBackground(file_url);
      themeUpdateMutation.mutate({ background_image: file_url });
      toast.success(t('backgroundUploaded'));
    } catch (error) {
      toast.error("Failed to upload background");
    } finally {
      setUploadingBackground(false);
    }
  };

  const handleRemoveBackground = () => {
    setSelectedBackground("");
    themeUpdateMutation.mutate({ background_image: "" });
    toast.success(t('backgroundRemoved'));
  };

  const handleBlurToggle = (checked) => {
    setBlurBackground(checked);
    themeUpdateMutation.mutate({ blur_background: checked });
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
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => handleLanguageChange('de')}
                className={`p-4 rounded-lg border-2 transition-all ${selectedLanguage === 'de' ? 'ring-2 ring-red-500' : ''}`}
                style={{ borderColor: selectedLanguage === 'de' ? '#ef4444' : style.border, backgroundColor: selectedLanguage === 'de' ? (theme === 'light' ? '#fee2e2' : style.bg) : 'transparent' }}
              >
                <div className="text-4xl mb-2">🇩🇪</div>
                <p className="text-sm font-medium" style={{ color: style.text }}>{t('german')}</p>
              </button>

              <button
                onClick={() => handleLanguageChange('en')}
                className={`p-4 rounded-lg border-2 transition-all ${selectedLanguage === 'en' ? 'ring-2 ring-red-500' : ''}`}
                style={{ borderColor: selectedLanguage === 'en' ? '#ef4444' : style.border, backgroundColor: selectedLanguage === 'en' ? (theme === 'light' ? '#fee2e2' : style.bg) : 'transparent' }}
              >
                <div className="text-4xl mb-2">🇬🇧</div>
                <p className="text-sm font-medium" style={{ color: style.text }}>{t('english')}</p>
              </button>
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
                <p className="text-sm font-medium" style={{ color: style.text }}>{t('lightTheme')}</p>
              </button>

              <button
                onClick={() => handleThemeChange('medium')}
                className={`p-4 rounded-lg border-2 transition-all ${selectedTheme === 'medium' ? 'ring-2 ring-red-500' : ''}`}
                style={{ borderColor: selectedTheme === 'medium' ? '#ef4444' : style.border, backgroundColor: selectedTheme === 'medium' ? (theme === 'light' ? '#fee2e2' : style.bg) : 'transparent' }}
              >
                <div className="w-full h-20 rounded bg-zinc-700 mb-2"></div>
                <p className="text-sm font-medium" style={{ color: style.text }}>{t('mediumTheme')}</p>
              </button>

              <button
                onClick={() => handleThemeChange('dark')}
                className={`p-4 rounded-lg border-2 transition-all ${selectedTheme === 'dark' ? 'ring-2 ring-red-500' : ''}`}
                style={{ borderColor: selectedTheme === 'dark' ? '#ef4444' : style.border, backgroundColor: selectedTheme === 'dark' ? (theme === 'light' ? '#fee2e2' : style.bg) : 'transparent' }}
              >
                <div className="w-full h-20 rounded bg-black mb-2"></div>
                <p className="text-sm font-medium" style={{ color: style.text }}>{t('darkTheme')}</p>
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Background Upload */}
        <Card className="border shadow-xl mb-6" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <CardHeader>
            <CardTitle className="text-xl" style={{ color: style.text }}>{t('customBackground')}</CardTitle>
            <p className="text-sm mt-1" style={{ color: style.textSecondary }}>
              {t('customBackgroundDesc')}
            </p>
          </CardHeader>
          <CardContent>
            {selectedBackground ? (
              <div className="space-y-4">
                <div className="relative aspect-video rounded-lg overflow-hidden border-2" style={{ borderColor: style.border }}>
                  <img
                    src={selectedBackground}
                    alt={t('currentBackground')}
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
                      {t('blurBackgroundDesc')}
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
                  {uploadingBackground ? t('uploading') : t('uploadBackground')}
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
            <CardTitle className="text-xl" style={{ color: style.text }}>{t('academicInfo')}</CardTitle>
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
                        {t('changeWarning')}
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
                        placeholder={t('typeOrSelectSchool')}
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
                      <SelectValue placeholder={t('selectGrade')} />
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
                      <SelectValue placeholder={t('selectClass')} />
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
                        {t('loading')}
                      </>
                    ) : (
                      <>
                        <Save className="w-5 h-5 mr-2" />
                        {t('save')}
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
            <CardTitle className="text-xl" style={{ color: style.text }}>{t('accountInfo')}</CardTitle>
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
                <p className="text-base capitalize" style={{ color: style.text }}>
                  {user?.role_type === 'teacher' ? t('teacher') : t('student')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}