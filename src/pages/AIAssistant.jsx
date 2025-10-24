import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Sparkles, Send, Loader2 } from "lucide-react";
import { format } from "date-fns";

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hi! I'm your AI learning assistant. I can help you:\n\n• Plan your study schedule\n• Create study strategies\n• Organize your homework and tests\n• Suggest learning techniques\n• Answer questions about your courses\n\nWhat would you like help with today?"
    }
  ]);
  const [input, setInput] = useState("");

  const { data: homework } = useQuery({
    queryKey: ['homework'],
    queryFn: () => base44.entities.Homework.list('-due_date'),
    initialData: [],
  });

  const { data: tests } = useQuery({
    queryKey: ['tests'],
    queryFn: () => base44.entities.Test.list('-date'),
    initialData: [],
  });

  const { data: schedules } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => base44.entities.Schedule.list(),
    initialData: [],
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (userMessage) => {
      const context = `
Current date: ${format(new Date(), 'MMMM d, yyyy')}

Student's upcoming homework (${homework.filter(h => h.status !== 'completed').length}):
${homework.filter(h => h.status !== 'completed').slice(0, 5).map(h => 
  `- ${h.title} (${h.class_name}) - Due: ${format(new Date(h.due_date), 'MMM d')}`
).join('\n')}

Upcoming tests (${tests.filter(t => t.status === 'upcoming').length}):
${tests.filter(t => t.status === 'upcoming').slice(0, 5).map(t => 
  `- ${t.title} (${t.class_name}) - ${format(new Date(t.date), 'MMM d')}`
).join('\n')}

Weekly schedule (${schedules.length} classes):
${schedules.slice(0, 10).map(s => 
  `- ${s.class_name}: ${s.day_of_week} ${s.start_time}-${s.end_time}`
).join('\n')}
      `;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `You are a helpful AI study assistant for students. Use the following context about the student's schedule and assignments to provide personalized advice.

${context}

Student's question: ${userMessage}

Provide helpful, encouraging, and actionable advice. Be concise but thorough. If relevant, reference specific homework, tests, or schedule items.`,
      });

      return response;
    },
    onSuccess: (response) => {
      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
    },
  });

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setInput("");
    
    sendMessageMutation.mutate(userMessage);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)] p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-[var(--primary)] to-[var(--primary-light)] rounded-xl flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-[var(--text-primary)]">
              AI Study Assistant
            </h1>
          </div>
          <p className="text-[var(--text-secondary)] ml-13">
            Get personalized help with your studies
          </p>
        </div>

        <Card className="border-none shadow-lg h-[calc(100vh-250px)] flex flex-col">
          <CardContent className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-4 rounded-2xl ${
                    message.role === 'user'
                      ? 'bg-[var(--primary)] text-white'
                      : 'bg-gray-100 text-[var(--text-primary)]'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{message.content}</p>
                </div>
              </div>
            ))}

            {sendMessageMutation.isPending && (
              <div className="flex justify-start">
                <div className="bg-gray-100 p-4 rounded-2xl">
                  <Loader2 className="w-5 h-5 animate-spin text-[var(--primary)]" />
                </div>
              </div>
            )}
          </CardContent>

          <div className="p-6 border-t border-[var(--border)]">
            <div className="flex gap-3">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything about your studies..."
                disabled={sendMessageMutation.isPending}
                className="flex-1"
              />
              <Button
                onClick={handleSend}
                disabled={!input.trim() || sendMessageMutation.isPending}
                className="bg-[var(--primary)] hover:bg-[var(--primary-light)]"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}