import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings as SettingsIcon } from "lucide-react";

export default function Settings() {
  const [aiName, setAiName] = useState("Iris");
  const [answerQuality, setAnswerQuality] = useState("balanced");

  return (
    <div className="min-h-screen bg-[#faf6ea] p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 text-[#6B7D63]">
            <SettingsIcon size={32} />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        </div>

        <Card className="p-6 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="aiName">AI Assistant Name</Label>
            <Input
              id="aiName"
              value={aiName}
              onChange={(e) => setAiName(e.target.value)}
              placeholder="Enter AI name"
            />
            <p className="text-sm text-gray-500">
              Customize your AI assistant's name
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="quality">Answer Quality</Label>
            <Select value={answerQuality} onValueChange={setAnswerQuality}>
              <SelectTrigger id="quality">
                <SelectValue placeholder="Select quality" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fast">Fast (Quick responses)</SelectItem>
                <SelectItem value="balanced">Balanced (Recommended)</SelectItem>
                <SelectItem value="detailed">Detailed (Comprehensive)</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-sm text-gray-500">
              Choose between speed and detail in responses
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}