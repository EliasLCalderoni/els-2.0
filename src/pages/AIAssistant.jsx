import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Sparkles, Send, Loader2 } from "lucide-react";
import { format } from "date-fns";
import ReactMarkdown from 'react-markdown';

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hi! I'm your study assistant. I can help you plan your schedule, create study strategies, and answer questions about your coursework. What would you like help with?"
    }
  ]);
  const [input, setInput] = useState("");

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: homework } = useQuery({
    queryKey: ['homework'],
    queryFn: async () => {
      const allHomework = await base44.entities.Homework.list('-due_date');
      return allHomework.filter(h => !h.assigned_to || h.assigned_to === user?.email);
    },
    initialData: [],
    enabled: !!user,
  });

  const { data: tests } = useQuery({
    queryKey: ['tests'],
    queryFn: async () => {
      const allTests = await base44.entities.Test.list('-date');
      return allTests.filter(t => !t.assigned_to || t.assigned_to === user?.email);
    },
    initialData: [],
    enabled: !!user,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (userMessage) => {
      const context = `
Student: ${user?.full_name}
Date: ${format(new Date(), 'MMMM d, yyyy')}

Pending Homework (${homework.filter(h => h.status !== 'completed').length}):
${homework.filter(h => h.status !== 'completed').slice(0, 3).map(h => 
  `• ${h.title} - ${h.class_name} (Due: ${format(new Date(h.due_date), 'MMM d')})`
).join('\n')}

Upcoming Tests (${tests.filter(t => t.status === 'upcoming').length}):
${tests.filter(t => t.status === 'upcoming').slice(0, 3).map(t => 
  `• ${t.title} - ${t.class_name} (${format(new Date(t.date), 'MMM d')})`
).join('\n')}
      `;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `You are a helpful study assistant for high school students. Keep responses clear, concise, and actionable. Use bullet points when listing multiple items.

Context:
${context}

Student's question: ${userMessage}

Provide a focused, helpful response (3-5 sentences max unless more detail is specifically requested).`,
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
                  className={`max-w-[85%] p-4 rounded-2xl ${
                    message.role === 'user'
                      ? 'bg-[var(--primary)] text-white'
                      : 'bg-white border border-[var(--border)] text-[var(--text-primary)]'
                  }`}
                >
                  {message.role === 'user' ? (
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  ) : (
                    <ReactMarkdown
                      className="prose prose-sm max-w-none [&>p]:my-1 [&>ul]:my-2 [&>ul]:ml-4"
                      components={{
                        p: ({ children }) => <p className="leading-relaxed">{children}</p>,
                        ul: ({ children }) => <ul className="list-disc space-y-1">{children}</ul>,
                        ol: ({ children }) => <ol className="list-decimal space-y-1 ml-4">{children}</ol>,
                        li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                        strong: ({ children }) => <strong className="font-semibold text-[var(--text-primary)]">{children}</strong>,
                      }}
                    >
                      {message.content}
                    </ReactMarkdown>
                  )}
                </div>
              </div>
            ))}

            {sendMessageMutation.isPending && (
              <div className="flex justify-start">
                <div className="bg-white border border-[var(--border)] p-4 rounded-2xl">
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
                placeholder="Ask me anything..."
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