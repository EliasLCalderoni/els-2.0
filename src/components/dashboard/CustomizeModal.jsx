import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function CustomizeModal({ open, onClose, currentBanner }) {
  const [uploading, setUploading] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState(currentBanner || "");
  const queryClient = useQueryClient();

  const cozyPresets = [
    {
      name: "Warm Fireplace",
      url: "https://images.unsplash.com/photo-1574594067927-c8629f9ed69b?q=80&w=2000",
      description: "Cozy fireplace with warm glow"
    },
    {
      name: "Rainy Window",
      url: "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?q=80&w=2000",
      description: "Rain drops on cozy window"
    },
    {
      name: "Coffee & Books",
      url: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?q=80&w=2000",
      description: "Warm coffee and open books"
    },
    {
      name: "Autumn Forest",
      url: "https://images.unsplash.com/photo-1511497584788-876760111969?q=80&w=2000",
      description: "Peaceful autumn woodland path"
    },
    {
      name: "Cozy Library",
      url: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?q=80&w=2000",
      description: "Warm library with wooden shelves"
    },
    {
      name: "Mountain Cabin",
      url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=2000",
      description: "Serene mountain view"
    },
    {
      name: "Sunset Garden",
      url: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?q=80&w=2000",
      description: "Golden hour in peaceful garden"
    },
    {
      name: "Candlelight Study",
      url: "https://images.unsplash.com/photo-1524678606370-a47ad25cb82a?q=80&w=2000",
      description: "Soft candlelight atmosphere"
    },
    {
      name: "Winter Snow",
      url: "https://images.unsplash.com/photo-1477601263568-180e2c6d046e?q=80&w=2000",
      description: "Peaceful snowy landscape"
    }
  ];

  const updateMutation = useMutation({
    mutationFn: (data) => base44.auth.updateMe(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      toast.success("Banner updated successfully!");
      onClose();
    },
  });

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setSelectedPreset(file_url);
      toast.success("Image uploaded!");
    } catch (error) {
      toast.error("Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = () => {
    updateMutation.mutate({ banner_image: selectedPreset });
  };

  const handleRemove = () => {
    updateMutation.mutate({ banner_image: "" });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold">Customize Your Dashboard</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Upload Custom Banner */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Upload Custom Banner</Label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-gray-400 transition-colors">
              <Input
                type="file"
                accept="image/*"
                onChange={handleUpload}
                disabled={uploading}
                className="cursor-pointer"
              />
              <p className="text-sm text-gray-500 mt-2">
                Recommended size: 1200x300px
              </p>
            </div>
          </div>

          {/* Cozy Presets */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Cozy & Calm Presets</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {cozyPresets.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => setSelectedPreset(preset.url)}
                  className={`relative group rounded-lg overflow-hidden border-2 transition-all ${
                    selectedPreset === preset.url
                      ? 'border-indigo-600 ring-2 ring-indigo-200'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="aspect-[4/1] relative">
                    <img
                      src={preset.url}
                      alt={preset.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors" />
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
                    <p className="text-xs font-medium text-white">{preset.name}</p>
                    <p className="text-xs text-white/80">{preset.description}</p>
                  </div>
                  {selectedPreset === preset.url && (
                    <div className="absolute top-2 right-2 bg-indigo-600 text-white rounded-full p-1">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Preview */}
          {selectedPreset && (
            <div className="space-y-3">
              <Label className="text-base font-semibold">Preview</Label>
              <div className="relative rounded-lg overflow-hidden border border-gray-200">
                <img
                  src={selectedPreset}
                  alt="Preview"
                  className="w-full h-32 object-cover"
                />
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-between gap-3 pt-4 border-t">
            <Button
              variant="outline"
              onClick={handleRemove}
              disabled={updateMutation.isPending || !currentBanner}
            >
              Remove Banner
            </Button>
            <div className="flex gap-3">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={updateMutation.isPending || uploading}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                {updateMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Changes'
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}