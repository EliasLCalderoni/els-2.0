import React, { useState } from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Save } from "lucide-react";

export default function TeacherHomeworkForm({ homework, onSubmit, onCancel, isLoading }) {
  const [formData, setFormData] = useState(homework || {
    title: "",
    description: "",
    content_text: "",
    class_name: "",
    due_date: "",
    status: "pending",
    priority: "medium",
    assigned_to: ""
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Card className="mb-6 border-none shadow-lg">
      <form onSubmit={handleSubmit}>
        <CardContent className="p-6 space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Assignment Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Chapter 5: Photosynthesis"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="class_name">Class *</Label>
              <Input
                id="class_name"
                value={formData.class_name}
                onChange={(e) => setFormData({ ...formData, class_name: e.target.value })}
                placeholder="Biology"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Short Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Brief overview of the assignment..."
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="content_text">Full Content / Reading Material</Label>
            <Textarea
              id="content_text"
              value={formData.content_text}
              onChange={(e) => setFormData({ ...formData, content_text: e.target.value })}
              placeholder="Paste the full text content here. This will be used to generate practice activities and study materials..."
              rows={8}
              className="font-mono text-sm"
            />
            <p className="text-xs text-[var(--text-secondary)]">
              This content will be used to generate AI-powered practice questions and summaries
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="due_date">Due Date *</Label>
              <Input
                id="due_date"
                type="date"
                value={formData.due_date}
                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select
                value={formData.priority}
                onValueChange={(value) => setFormData({ ...formData, priority: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="assigned_to">Assign to Student (Optional)</Label>
              <Input
                id="assigned_to"
                value={formData.assigned_to}
                onChange={(e) => setFormData({ ...formData, assigned_to: e.target.value })}
                placeholder="student@email.com"
              />
              <p className="text-xs text-[var(--text-secondary)]">Leave empty for all students</p>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex justify-end gap-3 px-6 pb-6">
          <Button type="button" variant="outline" onClick={onCancel}>
            <X className="w-4 h-4 mr-2" />
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={isLoading}
            className="bg-[var(--success)] hover:bg-[var(--success)]/90"
          >
            <Save className="w-4 h-4 mr-2" />
            {homework ? 'Update' : 'Create'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}