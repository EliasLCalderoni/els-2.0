import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, ChevronDown, ChevronUp, Sparkles, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { getTranslation } from "@/components/utils/translations";
import { getTheme } from "@/components/utils/theme";

export default function CreateHomeworkModal({ open, onClose, user, theme, onSuccess }) {
  const [showOptional, setShowOptional] = useState(false);
  const [generatingAI, setGeneratingAI] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  
  const [formData, setFormData] = useState({
    title: "",
    due_date: "",
    class_name: "",
    grade_id: user?.grade_id || "",
    class_id: user?.class_id || "",
    description: "",
    priority: "medium",
    estimated_time: "",
    file_url: ""
  });

  const queryClient = useQueryClient();
  const lang = user?.language || 'en';
  const t = (key) => getTranslation(lang, key);

  const { data: grades = [] } = useQuery({
    queryKey: ['grades', user?.school_id],
    queryFn: async () => {
      if (!user?.school_id) return [];
      return await base44.entities.Grade.filter({ school_id: user.school_id });
    },
    initialData: [],
    enabled: !!user?.school_id,
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes', user?.school_id, formData.grade_id],
    queryFn: async () => {
      if (!user?.school_id || !formData.grade_id) return [];
      return await base44.entities.Class.filter({ 
        school_id: user.school_id,
        grade_id: formData.grade_id 
      });
    },
    initialData: [],
    enabled: !!user?.school_id && !!formData.grade_id,
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      return await base44.entities.Homework.create({
        ...data,
        school_id: user?.school_id,
        created_by_teacher_id: user?.id,
        status: 'pending'
      });
    },
    onSuccess: (newHomework) => {
      queryClient.invalidateQueries({ queryKey: ['homework'] });
      toast.success(t('assignmentCreated'));
      onSuccess?.(newHomework);
      onClose();
      resetForm();
    },
  });

  const themeTokens = getTheme(theme);
  const style = {
    bg: themeTokens.bgPrimary,
    card: themeTokens.bgCard,
    border: themeTokens.borderPrimary,
    text: themeTokens.textPrimary,
    textSecondary: themeTokens.textSecondary,
    input: themeTokens.bgInput
  };
  const accent = user?.accent_color || '#ef4444';

  const getContrastColor = (hexColor) => {
    if (!hexColor) return '#ffffff';
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '#000000' : '#ffffff';
  };

  const resetForm = () => {
    setFormData({
      title: "",
      due_date: "",
      class_name: "",
      grade_id: user?.grade_id || "",
      class_id: user?.class_id || "",
      description: "",
      priority: "medium",
      estimated_time: "",
      file_url: ""
    });
    setShowOptional(false);
  };

  const handleAIAssist = async () => {
    if (!formData.title) {
      toast.error("Please enter a homework title first");
      return;
    }

    setGeneratingAI(true);
    try {
      const prompt = `You are helping a teacher create homework instructions. 
      
Title: ${formData.title}
Subject: ${formData.class_name}
Current description: ${formData.description || "None provided yet"}

Generate clear, concise homework instructions that are:
- Age-appropriate for grade ${formData.grade_id || 'high school'}
- Actionable and specific
- Include expected deliverables
- Professional but friendly tone

Return ONLY the homework description text, nothing else.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        add_context_from_internet: false
      });

      setFormData(prev => ({ ...prev, description: response }));
      toast.success("AI instructions generated! You can edit them.");
    } catch (error) {
      toast.error("Failed to generate instructions");
    } finally {
      setGeneratingAI(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingFile(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData(prev => ({ ...prev, file_url }));
      toast.success(t('fileAttached'));
    } catch (error) {
      toast.error(t('uploadFailed'));
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.title || !formData.due_date || !formData.class_name || !formData.grade_id || !formData.class_id) {
      toast.error(t('fillAllFields'));
      return;
    }

    createMutation.mutate(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent 
        className="max-w-2xl max-h-[90vh] overflow-y-auto"
        style={{ backgroundColor: style.card, borderColor: style.border }}
      >
        <DialogHeader>
          <DialogTitle style={{ color: style.text }}>{t('createHomework')}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Required Fields */}
          <div className="space-y-4 p-4 rounded-lg border-2" style={{ borderColor: accent, backgroundColor: theme === 'light' ? '#fee2e2' : 'rgba(239, 68, 68, 0.1)' }}>
            <Label className="text-sm font-semibold" style={{ color: style.text }}>Required Information</Label>
            
            <div className="space-y-2">
              <Label htmlFor="title" style={{ color: style.text }}>{t('homeworkTitle')} *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Chapter 5 Reading Assignment"
                required
                style={{ backgroundColor: style.input, borderColor: style.border, color: style.text }}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="grade" style={{ color: style.text }}>{t('grade')} *</Label>
                <Select value={formData.grade_id} onValueChange={(v) => setFormData({ ...formData, grade_id: v, class_id: "" })}>
                  <SelectTrigger style={{ backgroundColor: style.input, borderColor: style.border, color: style.text }}>
                    <SelectValue placeholder={t('selectYourGrade')} />
                  </SelectTrigger>
                  <SelectContent>
                    {grades.map(grade => (
                      <SelectItem key={grade.id} value={grade.id}>
                        {t('grade')} {grade.grade_number}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="class" style={{ color: style.text }}>{t('class')} *</Label>
                <Select value={formData.class_id} onValueChange={(v) => setFormData({ ...formData, class_id: v })}>
                  <SelectTrigger style={{ backgroundColor: style.input, borderColor: style.border, color: style.text }}>
                    <SelectValue placeholder={t('selectYourClass')} />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map(cls => (
                      <SelectItem key={cls.id} value={cls.id}>
                        {cls.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="subject" style={{ color: style.text }}>{t('subject')} *</Label>
                <Input
                  id="subject"
                  value={formData.class_name}
                  onChange={(e) => setFormData({ ...formData, class_name: e.target.value })}
                  placeholder="e.g., Mathematics"
                  required
                  style={{ backgroundColor: style.input, borderColor: style.border, color: style.text }}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="due_date" style={{ color: style.text }}>{t('dueDate')} *</Label>
                <Input
                  id="due_date"
                  type="datetime-local"
                  value={formData.due_date}
                  onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                  required
                  style={{ backgroundColor: style.input, borderColor: style.border, color: style.text }}
                />
              </div>
            </div>
          </div>

          {/* Optional Fields Toggle */}
          <Button
            type="button"
            variant="ghost"
            onClick={() => setShowOptional(!showOptional)}
            className="w-full justify-between"
            style={{ color: style.textSecondary }}
          >
            <span>Optional Details</span>
            {showOptional ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </Button>

          {/* Optional Fields */}
          {showOptional && (
            <div className="space-y-4 p-4 rounded-lg border" style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="description" style={{ color: style.text }}>{t('description')}</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleAIAssist}
                    disabled={generatingAI || !formData.title}
                    style={{ borderColor: style.border, color: accent }}
                  >
                    {generatingAI ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        AI Assist
                      </>
                    )}
                  </Button>
                </div>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Detailed instructions for students..."
                  className="h-32"
                  style={{ backgroundColor: style.input, borderColor: style.border, color: style.text }}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="priority" style={{ color: style.text }}>{t('priority')}</Label>
                  <Select value={formData.priority} onValueChange={(v) => setFormData({ ...formData, priority: v })}>
                    <SelectTrigger style={{ backgroundColor: style.input, borderColor: style.border, color: style.text }}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">{t('lowPriority')}</SelectItem>
                      <SelectItem value="medium">{t('mediumPriority')}</SelectItem>
                      <SelectItem value="high">{t('highPriority')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="estimated_time" style={{ color: style.text }}>Estimated Time (minutes)</Label>
                  <Input
                    id="estimated_time"
                    type="number"
                    value={formData.estimated_time}
                    onChange={(e) => setFormData({ ...formData, estimated_time: e.target.value })}
                    placeholder="30"
                    style={{ backgroundColor: style.input, borderColor: style.border, color: style.text }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label style={{ color: style.text }}>Attachment</Label>
                {formData.file_url ? (
                  <div className="flex items-center gap-2 p-3 rounded-lg border" style={{ borderColor: style.border, backgroundColor: style.input }}>
                    <span className="flex-1 text-sm truncate" style={{ color: style.text }}>
                      File attached
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setFormData({ ...formData, file_url: "" })}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="border-2 border-dashed rounded-lg p-4 text-center" style={{ borderColor: style.border }}>
                    <Input
                      type="file"
                      onChange={handleFileUpload}
                      disabled={uploadingFile}
                      className="hidden"
                      id="file-upload"
                    />
                    <label htmlFor="file-upload" className="cursor-pointer">
                      <Upload className="w-8 h-8 mx-auto mb-2" style={{ color: style.textSecondary }} />
                      <p className="text-sm" style={{ color: style.textSecondary }}>
                        {uploadingFile ? t('uploading') : 'Click to upload file'}
                      </p>
                    </label>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              {t('cancel')}
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isPending}
              style={{ backgroundColor: accent, color: getContrastColor(accent) }}
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {t('creating')}
                </>
              ) : (
                t('createAssignment')
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}