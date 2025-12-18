import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Upload, Monitor, Smartphone, Loader2, Trash2, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";

export default function WelcomeBgManager({ theme, style, accent, getContrastColor }) {
  const [uploadingMobile, setUploadingMobile] = useState(false);
  const [uploadingDesktop, setUploadingDesktop] = useState(false);
  const [generatingAI, setGeneratingAI] = useState(false);

  const queryClient = useQueryClient();

  // Fetch AppSettings
  const { data: settings, isLoading } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => {
      const list = await base44.entities.AppSettings.list();
      return list[0] || null;
    },
  });

  // Mutation to update/create settings
  const updateSettingsMutation = useMutation({
    mutationFn: async (data) => {
      if (settings?.id) {
        return await base44.entities.AppSettings.update(settings.id, data);
      } else {
        return await base44.entities.AppSettings.create(data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appSettings'] });
      toast.success('Settings updated!');
    },
  });

  const handleUploadMobile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingMobile(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      await updateSettingsMutation.mutateAsync({
        welcome_bg_mobile_url: file_url,
        updated_by: (await base44.auth.me()).email
      });
      toast.success('Mobile background uploaded!');
    } catch (error) {
      toast.error('Failed to upload mobile background');
    } finally {
      setUploadingMobile(false);
    }
  };

  const handleUploadDesktop = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingDesktop(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      await updateSettingsMutation.mutateAsync({
        welcome_bg_desktop_url: file_url,
        updated_by: (await base44.auth.me()).email
      });
      toast.success('Desktop background uploaded!');
    } catch (error) {
      toast.error('Failed to upload desktop background');
    } finally {
      setUploadingDesktop(false);
    }
  };

  const handleToggleDesktopBlur = async (enabled) => {
    await updateSettingsMutation.mutateAsync({
      welcome_bg_desktop_blur_enabled: enabled,
      updated_by: (await base44.auth.me()).email
    });
  };

  const handleToggleMobileBlur = async (enabled) => {
    await updateSettingsMutation.mutateAsync({
      welcome_bg_mobile_blur_enabled: enabled,
      updated_by: (await base44.auth.me()).email
    });
  };

  const handleDesktopBlurIntensity = async (value) => {
    await updateSettingsMutation.mutateAsync({
      welcome_bg_desktop_blur_px: value[0],
      updated_by: (await base44.auth.me()).email
    });
  };

  const handleMobileBlurIntensity = async (value) => {
    await updateSettingsMutation.mutateAsync({
      welcome_bg_mobile_blur_px: value[0],
      updated_by: (await base44.auth.me()).email
    });
  };

  const handleToggleAIFill = async (enabled) => {
    await updateSettingsMutation.mutateAsync({
      welcome_bg_ai_fill_enabled: enabled,
      updated_by: (await base44.auth.me()).email
    });
  };

  const handleGenerateAIExtension = async (isMobile) => {
    const imageUrl = isMobile ? settings?.welcome_bg_mobile_url : settings?.welcome_bg_desktop_url;
    if (!imageUrl) {
      toast.error('Please upload an image first');
      return;
    }

    setGeneratingAI(true);
    try {
      // Use AI to extend the image to better fit different screen sizes
      const prompt = `Extend this background image outward to create a seamless, natural continuation of the existing style, colors, and patterns. Make it suitable for use as a full-screen background that works on all device sizes.`;
      
      const { url } = await base44.integrations.Core.GenerateImage({
        prompt,
        existing_image_urls: [imageUrl]
      });

      if (isMobile) {
        await updateSettingsMutation.mutateAsync({
          welcome_bg_mobile_url: url,
          updated_by: (await base44.auth.me()).email
        });
      } else {
        await updateSettingsMutation.mutateAsync({
          welcome_bg_desktop_url: url,
          updated_by: (await base44.auth.me()).email
        });
      }

      toast.success('AI-extended background generated!');
    } catch (error) {
      toast.error('Failed to generate AI extension');
    } finally {
      setGeneratingAI(false);
    }
  };

  const handleRemoveBackground = async (isMobile) => {
    if (isMobile) {
      await updateSettingsMutation.mutateAsync({
        welcome_bg_mobile_url: null,
        updated_by: (await base44.auth.me()).email
      });
    } else {
      await updateSettingsMutation.mutateAsync({
        welcome_bg_desktop_url: null,
        updated_by: (await base44.auth.me()).email
      });
    }
    toast.success('Background removed!');
  };

  if (isLoading) {
    return (
      <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
        <CardContent className="p-12 text-center">
          <Loader2 className="w-8 h-8 mx-auto animate-spin" style={{ color: accent }} />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2" style={{ color: style.text }}>
          <ImageIcon className="w-5 h-5" />
          Welcome Page Background
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Desktop Background */}
        <div className="space-y-4 p-4 rounded-lg border" style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}>
          <div className="flex items-center gap-2 mb-3">
            <Monitor className="w-5 h-5" style={{ color: accent }} />
            <h3 className="font-semibold" style={{ color: style.text }}>Desktop / Laptop Background</h3>
          </div>

          {settings?.welcome_bg_desktop_url && (
            <div className="relative rounded-lg overflow-hidden border" style={{ borderColor: style.border }}>
              <img 
                src={settings.welcome_bg_desktop_url} 
                alt="Desktop background preview"
                className="w-full h-32 object-cover"
                style={{
                  filter: settings.welcome_bg_desktop_blur_enabled ? `blur(${settings.welcome_bg_desktop_blur_px || 0}px)` : 'none'
                }}
              />
              <Button
                size="sm"
                variant="destructive"
                onClick={() => handleRemoveBackground(false)}
                className="absolute top-2 right-2"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          )}

          <div>
            <input
              type="file"
              accept="image/*"
              onChange={handleUploadDesktop}
              className="hidden"
              id="desktop-bg-upload"
            />
            <Button
              onClick={() => document.getElementById('desktop-bg-upload').click()}
              disabled={uploadingDesktop}
              style={{ backgroundColor: accent, color: getContrastColor(accent) }}
              className="w-full"
            >
              {uploadingDesktop ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Desktop Background
                </>
              )}
            </Button>
          </div>

          <div className="flex items-center justify-between">
            <Label style={{ color: style.text }}>Enable Blur</Label>
            <Switch
              checked={settings?.welcome_bg_desktop_blur_enabled || false}
              onCheckedChange={handleToggleDesktopBlur}
            />
          </div>

          {settings?.welcome_bg_desktop_blur_enabled && (
            <div className="space-y-2">
              <Label style={{ color: style.text }}>Blur Intensity: {settings?.welcome_bg_desktop_blur_px || 0}px</Label>
              <Slider
                value={[settings?.welcome_bg_desktop_blur_px || 0]}
                onValueChange={handleDesktopBlurIntensity}
                min={0}
                max={20}
                step={1}
              />
            </div>
          )}

          {settings?.welcome_bg_ai_fill_enabled && settings?.welcome_bg_desktop_url && (
            <Button
              onClick={() => handleGenerateAIExtension(false)}
              disabled={generatingAI}
              variant="outline"
              className="w-full"
            >
              {generatingAI ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating AI Extension...
                </>
              ) : (
                <>
                  <ImageIcon className="w-4 h-4 mr-2" />
                  Generate AI-Extended Background
                </>
              )}
            </Button>
          )}
        </div>

        {/* Mobile Background */}
        <div className="space-y-4 p-4 rounded-lg border" style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}>
          <div className="flex items-center gap-2 mb-3">
            <Smartphone className="w-5 h-5" style={{ color: accent }} />
            <h3 className="font-semibold" style={{ color: style.text }}>Mobile / Phone Background</h3>
          </div>

          {settings?.welcome_bg_mobile_url && (
            <div className="relative rounded-lg overflow-hidden border" style={{ borderColor: style.border }}>
              <img 
                src={settings.welcome_bg_mobile_url} 
                alt="Mobile background preview"
                className="w-full h-32 object-cover"
                style={{
                  filter: settings.welcome_bg_mobile_blur_enabled ? `blur(${settings.welcome_bg_mobile_blur_px || 0}px)` : 'none'
                }}
              />
              <Button
                size="sm"
                variant="destructive"
                onClick={() => handleRemoveBackground(true)}
                className="absolute top-2 right-2"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          )}

          <div>
            <input
              type="file"
              accept="image/*"
              onChange={handleUploadMobile}
              className="hidden"
              id="mobile-bg-upload"
            />
            <Button
              onClick={() => document.getElementById('mobile-bg-upload').click()}
              disabled={uploadingMobile}
              style={{ backgroundColor: accent, color: getContrastColor(accent) }}
              className="w-full"
            >
              {uploadingMobile ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Mobile Background
                </>
              )}
            </Button>
          </div>

          <div className="flex items-center justify-between">
            <Label style={{ color: style.text }}>Enable Blur</Label>
            <Switch
              checked={settings?.welcome_bg_mobile_blur_enabled || false}
              onCheckedChange={handleToggleMobileBlur}
            />
          </div>

          {settings?.welcome_bg_mobile_blur_enabled && (
            <div className="space-y-2">
              <Label style={{ color: style.text }}>Blur Intensity: {settings?.welcome_bg_mobile_blur_px || 0}px</Label>
              <Slider
                value={[settings?.welcome_bg_mobile_blur_px || 0]}
                onValueChange={handleMobileBlurIntensity}
                min={0}
                max={20}
                step={1}
              />
            </div>
          )}

          {settings?.welcome_bg_ai_fill_enabled && settings?.welcome_bg_mobile_url && (
            <Button
              onClick={() => handleGenerateAIExtension(true)}
              disabled={generatingAI}
              variant="outline"
              className="w-full"
            >
              {generatingAI ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating AI Extension...
                </>
              ) : (
                <>
                  <ImageIcon className="w-4 h-4 mr-2" />
                  Generate AI-Extended Background
                </>
              )}
            </Button>
          )}
        </div>

        {/* AI Fill Option */}
        <div className="p-4 rounded-lg border" style={{ borderColor: style.border, backgroundColor: theme === 'light' ? '#f9fafb' : style.bg }}>
          <div className="flex items-center justify-between">
            <div>
              <Label style={{ color: style.text }}>AI Fill Missing Space</Label>
              <p className="text-xs mt-1" style={{ color: style.textSecondary }}>
                Use AI to extend backgrounds for better screen fit
              </p>
            </div>
            <Switch
              checked={settings?.welcome_bg_ai_fill_enabled || false}
              onCheckedChange={handleToggleAIFill}
            />
          </div>
        </div>

        <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
          <p className="text-sm text-blue-900">
            <strong>Note:</strong> Backgrounds use auto-fit mode (cover) to fill screens without stretching. Mobile background shows on screens &lt;768px wide.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}