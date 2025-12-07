import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { GraduationCap, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getTranslation } from "@/components/utils/translations";

export default function OnboardingModal({ user, schools }) {
  const [formData, setFormData] = useState({
    school_id: "",
    school_name: "",
    grade: "",
    class_section: "",
    abschluss_type: ""
  });

  const queryClient = useQueryClient();
  const lang = user?.language || 'en';
  const t = (key) => getTranslation(lang, key);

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
    if (!formData.school_id || !formData.grade || !formData.class_section || !formData.abschluss_type) {
      toast.error(t('fillAllFields'));
      return;
    }

    const selectedSchool = schools.find(s => s.id === formData.school_id);
    updateUserMutation.mutate({
      ...formData,
      school_name: selectedSchool?.name || formData.school_name
    });
  };

  // Only show modal if user hasn't completed onboarding
  const isOpen = !user?.school_id || !user?.grade || !user?.class_section || !user?.abschluss_type;

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent 
        className="max-w-md"
        onPointerDownOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-red-500 rounded-lg">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <DialogTitle className="text-2xl">Welcome to ELS!</DialogTitle>
          </div>
          <p className="text-sm text-gray-600">
            Please complete your profile to get started
          </p>
        </DialogHeader>
        
        <div className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label>School *</Label>
            <Select 
              value={formData.school_id} 
              onValueChange={(value) => setFormData({ ...formData, school_id: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select your school" />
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
            <Label>Grade *</Label>
            <Select 
              value={formData.grade} 
              onValueChange={(value) => setFormData({ ...formData, grade: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select your grade" />
              </SelectTrigger>
              <SelectContent>
                {['5', '6', '7', '8', '9', '10', '11', '12'].map(grade => (
                  <SelectItem key={grade} value={grade}>{grade}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Class Section *</Label>
            <Select 
              value={formData.class_section} 
              onValueChange={(value) => setFormData({ ...formData, class_section: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select your class" />
              </SelectTrigger>
              <SelectContent>
                {['A', 'B', 'C', 'D', 'E'].map(section => (
                  <SelectItem key={section} value={section}>{section}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Abschluss Type *</Label>
            <Select 
              value={formData.abschluss_type} 
              onValueChange={(value) => setFormData({ ...formData, abschluss_type: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select your Abschluss" />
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
            className="w-full bg-red-500 hover:bg-red-600 text-white"
          >
            {updateUserMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              'Get Started'
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}