import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { GraduationCap, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { getTranslation } from "@/components/utils/translations";
import { getTheme } from "@/components/utils/theme";

export default function OnboardingGate({ user }) {
  const [formData, setFormData] = useState({
    school_id: "",
    grade_id: "",
    class_id: "",
    abschluss_type: ""
  });

  const queryClient = useQueryClient();
  const lang = user?.language || 'en';
  const t = (key) => getTranslation(lang, key);
  const theme = user?.theme || 'dark';
  const themeTokens = getTheme(theme);
  const accent = user?.accent_color || '#ef4444';

  const { data: schools = [] } = useQuery({
    queryKey: ['schools'],
    queryFn: () => base44.entities.School.list(),
    initialData: [],
  });

  const { data: grades = [] } = useQuery({
    queryKey: ['grades', formData.school_id],
    queryFn: async () => {
      if (!formData.school_id) return [];
      return await base44.entities.Grade.filter({ school_id: formData.school_id });
    },
    initialData: [],
    enabled: !!formData.school_id,
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes', formData.school_id, formData.grade_id],
    queryFn: async () => {
      if (!formData.school_id || !formData.grade_id) return [];
      return await base44.entities.Class.filter({ 
        school_id: formData.school_id,
        grade_id: formData.grade_id 
      });
    },
    initialData: [],
    enabled: !!formData.school_id && !!formData.grade_id,
  });

  const updateUserMutation = useMutation({
    mutationFn: async (data) => {
      await base44.auth.updateMe(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      toast.success(t('settingsUpdated'));
    },
  });

  const handleSubmit = () => {
    if (!formData.school_id || !formData.grade_id || !formData.class_id || !formData.abschluss_type) {
      toast.error(t('fillAllFields'));
      return;
    }

    const selectedSchool = schools.find(s => s.id === formData.school_id);
    updateUserMutation.mutate({
      school_id: formData.school_id,
      grade_id: formData.grade_id,
      class_id: formData.class_id,
      abschluss_type: formData.abschluss_type,
      school_name: selectedSchool?.name || ""
    });
  };

  const style = {
    bg: themeTokens.bgPrimary,
    card: themeTokens.bgCard,
    border: themeTokens.borderPrimary,
    text: themeTokens.textPrimary,
    textSecondary: themeTokens.textSecondary,
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: style.bg }}>
      <div className="max-w-md w-full">
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg" style={{ backgroundColor: accent }}>
              <GraduationCap className="w-7 h-7 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: style.text }}>
            {t('welcome')} {user?.full_name}
          </h1>
          <div className="flex items-center justify-center gap-2 p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
            <AlertCircle className="w-5 h-5 text-yellow-500" />
            <p className="text-sm text-yellow-600 dark:text-yellow-400">
              {t('fillAllFields')}
            </p>
          </div>
        </div>

        <div className="p-6 rounded-xl border shadow-2xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label style={{ color: style.text }}>{t('selectYourSchool')} *</Label>
              <Select 
                value={formData.school_id} 
                onValueChange={(value) => setFormData({ ...formData, school_id: value, grade_id: "", class_id: "" })}
              >
                <SelectTrigger style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}>
                  <SelectValue placeholder={t('selectYourSchool')} />
                </SelectTrigger>
                <SelectContent>
                  {schools.map(school => (
                    <SelectItem key={school.id} value={school.id}>
                      {school.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label style={{ color: style.text }}>{t('selectYourGrade')} *</Label>
              <Select 
                value={formData.grade_id} 
                onValueChange={(value) => setFormData({ ...formData, grade_id: value, class_id: "" })}
                disabled={!formData.school_id}
              >
                <SelectTrigger style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}>
                  <SelectValue placeholder={t('selectYourGrade')} />
                </SelectTrigger>
                <SelectContent>
                  {grades.map(grade => (
                    <SelectItem key={grade.id} value={grade.id}>
                      {grade.name || `Grade ${grade.grade_number}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label style={{ color: style.text }}>{t('selectYourClass')} *</Label>
              <Select 
                value={formData.class_id} 
                onValueChange={(value) => setFormData({ ...formData, class_id: value })}
                disabled={!formData.grade_id}
              >
                <SelectTrigger style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}>
                  <SelectValue placeholder={t('selectYourClass')} />
                </SelectTrigger>
                <SelectContent>
                  {classes.map(cls => (
                    <SelectItem key={cls.id} value={cls.id}>
                      {cls.name || `Class ${cls.section}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label style={{ color: style.text }}>Abschluss Type *</Label>
              <Select 
                value={formData.abschluss_type} 
                onValueChange={(value) => setFormData({ ...formData, abschluss_type: value })}
              >
                <SelectTrigger style={{ backgroundColor: style.bg, borderColor: style.border, color: style.text }}>
                  <SelectValue placeholder="Select Abschluss" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="abitur">Abitur</SelectItem>
                  <SelectItem value="realschulabschluss">Realschulabschluss</SelectItem>
                  <SelectItem value="hauptschulabschluss">Hauptschulabschluss</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={handleSubmit}
              disabled={updateUserMutation.isPending}
              className="w-full mt-6"
              style={{ backgroundColor: accent, color: '#ffffff' }}
            >
              {updateUserMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {t('saving')}
                </>
              ) : (
                t('saveChanges')
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}