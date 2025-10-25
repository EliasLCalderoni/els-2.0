import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function GenerateActivityForm({ homework, onCancel, onSuccess }) {
  const [selectedHomework, setSelectedHomework] = useState("");
  const [title, setTitle] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [questionCount, setQuestionCount] = useState(5);

  const generateMutation = useMutation({
    mutationFn: async (data) => {
      const hw = homework.find(h => h.id === selectedHomework);
      if (!hw || !hw.content_text) {
        throw new Error("Selected homework has no content");
      }

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `Generate ${questionCount} multiple choice questions based on this educational content:

${hw.content_text}

Difficulty: ${difficulty}
Subject: ${hw.class_name}

Return a JSON object with this structure:
{
  "questions": [
    {
      "question": "question text",
      "options": ["option1", "option2", "option3", "option4"],
      "correct_answer": 0,
      "points": 10
    }
  ]
}

Make questions ${difficulty === 'easy' ? 'straightforward and direct' : difficulty === 'medium' ? 'moderately challenging' : 'complex and thought-provoking'}.`,
        response_json_schema: {
          type: "object",
          properties: {
            questions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  question: { type: "string" },
                  options: { type: "array", items: { type: "string" } },
                  correct_answer: { type: "number" },
                  points: { type: "number" }
                }
              }
            }
          }
        }
      });

      return await base44.entities.Activity.create({
        title: title || `${hw.title} Practice`,
        description: `Practice questions for ${hw.title}`,
        subject: hw.class_name,
        difficulty: difficulty,
        homework_id: hw.id,
        questions: response.questions,
        time_limit: questionCount * 30
      });
    },
    onSuccess: () => {
      toast.success("Activity generated successfully!");
      onSuccess();
    },
    onError: (error) => {
      toast.error("Failed to generate activity: " + error.message);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedHomework) {
      toast.error("Please select homework");
      return;
    }
    generateMutation.mutate();
  };

  const homeworkWithContent = homework.filter(h => h.content_text && h.content_text.length > 50);

  return (
    <Card className="mb-6 border-none shadow-lg">
      <form onSubmit={handleSubmit}>
        <CardContent className="p-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="homework">Select Homework *</Label>
            <Select value={selectedHomework} onValueChange={setSelectedHomework}>
              <SelectTrigger>
                <SelectValue placeholder="Choose homework to generate from" />
              </SelectTrigger>
              <SelectContent>
                {homeworkWithContent.length === 0 ? (
                  <div className="p-4 text-sm text-[var(--text-secondary)]">
                    No homework with content available. Add content to homework first.
                  </div>
                ) : (
                  homeworkWithContent.map((hw) => (
                    <SelectItem key={hw.id} value={hw.id}>
                      {hw.title} - {hw.class_name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Activity Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Leave empty to auto-generate"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="difficulty">Difficulty</Label>
              <Select value={difficulty} onValueChange={setDifficulty}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="questions">Number of Questions</Label>
              <Input
                id="questions"
                type="number"
                min="3"
                max="20"
                value={questionCount}
                onChange={(e) => setQuestionCount(parseInt(e.target.value))}
              />
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-800">
              <Sparkles className="w-4 h-4 inline mr-2" />
              AI will generate practice questions based on the homework content
            </p>
          </div>
        </CardContent>

        <CardFooter className="flex justify-end gap-3 px-6 pb-6">
          <Button type="button" variant="outline" onClick={onCancel} disabled={generateMutation.isPending}>
            <X className="w-4 h-4 mr-2" />
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={generateMutation.isPending || !selectedHomework}
            className="bg-[var(--primary)] hover:bg-[var(--primary-light)]"
          >
            {generateMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Generate Activity
              </>
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}