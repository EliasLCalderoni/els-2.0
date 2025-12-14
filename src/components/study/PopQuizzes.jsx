import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Loader2, Brain, CheckCircle2, XCircle, Upload } from "lucide-react";
import { toast } from "sonner";
import { getTheme } from "@/components/utils/theme";

export default function PopQuizzes({ user, theme, onBack }) {
  const [mode, setMode] = useState('select');
  const [sourceType, setSourceType] = useState('homework');
  const [selectedHomework, setSelectedHomework] = useState('');
  const [customText, setCustomText] = useState('');
  const [quiz, setQuiz] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);

  const { data: homework = [] } = useQuery({
    queryKey: ['homework', user?.school_id, user?.grade_id, user?.class_id],
    queryFn: async () => {
      if (!user?.school_id || !user?.grade_id || !user?.class_id) return [];
      return await base44.entities.Homework.filter({
        school_id: user.school_id,
        grade_id: user.grade_id,
        class_id: user.class_id
      });
    },
    initialData: [],
    enabled: !!user?.school_id,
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

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingFile(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      await generateQuizFromFile(file_url);
    } catch (error) {
      toast.error("Failed to process file");
      setUploadingFile(false);
    }
  };

  const generateQuizFromFile = async (fileUrl) => {
    setMode('generating');
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Create a 5-question multiple choice quiz from this content. Include the question, 4 options, the correct answer, and a brief explanation. Make it educational and appropriate for student practice.`,
        file_urls: [fileUrl],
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
                  correct: { type: "string" },
                  explanation: { type: "string" }
                }
              }
            }
          }
        }
      });
      
      setQuiz(result);
      setMode('quiz');
      setCurrentQuestion(0);
      setAnswers({});
      setShowResults(false);
      toast.success(`Quiz created with ${result.questions?.length || 0} questions!`);
    } catch (error) {
      toast.error("Failed to generate quiz");
      setMode('select');
    } finally {
      setUploadingFile(false);
    }
  };

  const generateQuiz = async () => {
    let contentToProcess = customText;

    if (sourceType === 'homework' && selectedHomework) {
      const hw = homework.find(h => h.id === selectedHomework);
      if (!hw) {
        toast.error("Please select a homework assignment");
        return;
      }
      contentToProcess = `${hw.title}\n\n${hw.description || ''}\n\n${hw.content_text || ''}`;
    }

    if (!contentToProcess.trim()) {
      toast.error("Please provide some content to generate a quiz from");
      return;
    }

    setMode('generating');
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Create a 5-question multiple choice quiz from this content. Include the question, 4 options (labeled A, B, C, D), the correct answer letter, and a brief explanation for why that answer is correct. Make questions educational and test understanding.\n\nContent:\n${contentToProcess}`,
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
                  correct: { type: "string" },
                  explanation: { type: "string" }
                }
              }
            }
          }
        }
      });
      
      setQuiz(result);
      setMode('quiz');
      setCurrentQuestion(0);
      setAnswers({});
      setShowResults(false);
      toast.success(`Quiz created with ${result.questions?.length || 0} questions!`);
    } catch (error) {
      toast.error("Failed to generate quiz");
      setMode('select');
    }
  };

  const submitQuiz = () => {
    setShowResults(true);
    const correctCount = quiz.questions.filter((q, i) => answers[i] === q.correct).length;
    toast.success(`You got ${correctCount} out of ${quiz.questions.length} correct!`);
  };

  if (mode === 'generating') {
    return (
      <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
        <CardContent className="p-12 text-center">
          <Loader2 className="w-16 h-16 mx-auto mb-4 animate-spin" style={{ color: accent }} />
          <p className="text-lg" style={{ color: style.text }}>Generating quiz...</p>
          <p className="text-sm mt-2" style={{ color: style.textSecondary }}>
            AI is creating practice questions for you
          </p>
        </CardContent>
      </Card>
    );
  }

  if (mode === 'quiz' && quiz) {
    const allAnswered = quiz.questions.every((_, i) => answers[i] !== undefined);
    
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={onBack} style={{ color: style.textSecondary }}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Study Partner
        </Button>

        <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <CardHeader className="border-b" style={{ borderColor: style.border }}>
            <div className="flex items-center justify-between">
              <CardTitle style={{ color: style.text }}>Practice Quiz</CardTitle>
              <span className="text-sm" style={{ color: style.textSecondary }}>
                {Object.keys(answers).length} / {quiz.questions.length} answered
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-8">
            {quiz.questions.map((q, index) => {
              const isCorrect = showResults && answers[index] === q.correct;
              const isIncorrect = showResults && answers[index] && answers[index] !== q.correct;
              
              return (
                <div key={index} className="space-y-4">
                  <div className="flex items-start gap-3">
                    <span 
                      className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold"
                      style={{ 
                        backgroundColor: `${accent}20`,
                        color: accent
                      }}
                    >
                      {index + 1}
                    </span>
                    <div className="flex-1">
                      <p className="font-medium mb-4" style={{ color: style.text }}>
                        {q.question}
                      </p>
                      <RadioGroup
                        value={answers[index]}
                        onValueChange={(value) => !showResults && setAnswers({ ...answers, [index]: value })}
                        disabled={showResults}
                      >
                        {q.options.map((option, optIndex) => {
                          const optionLetter = String.fromCharCode(65 + optIndex);
                          const isThisCorrect = showResults && q.correct === optionLetter;
                          const isThisSelected = answers[index] === optionLetter;
                          
                          return (
                            <div 
                              key={optIndex}
                              className="flex items-center space-x-3 p-3 rounded-lg border"
                              style={{ 
                                borderColor: isThisCorrect ? '#22c55e' : isThisSelected && isIncorrect ? '#ef4444' : style.border,
                                backgroundColor: isThisCorrect ? '#22c55e20' : isThisSelected && isIncorrect ? '#ef444420' : 'transparent'
                              }}
                            >
                              <RadioGroupItem value={optionLetter} id={`q${index}-${optIndex}`} />
                              <Label 
                                htmlFor={`q${index}-${optIndex}`}
                                className="flex-1 cursor-pointer"
                                style={{ color: style.text }}
                              >
                                <span className="font-medium mr-2">{optionLetter}.</span>
                                {option}
                              </Label>
                              {showResults && isThisCorrect && (
                                <CheckCircle2 className="w-5 h-5 text-green-600" />
                              )}
                              {showResults && isThisSelected && isIncorrect && (
                                <XCircle className="w-5 h-5 text-red-600" />
                              )}
                            </div>
                          );
                        })}
                      </RadioGroup>
                      {showResults && q.explanation && (
                        <div className="mt-4 p-4 rounded-lg" style={{ backgroundColor: style.bg }}>
                          <p className="text-sm font-medium mb-1" style={{ color: style.text }}>
                            Explanation:
                          </p>
                          <p className="text-sm" style={{ color: style.textSecondary }}>
                            {q.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="flex gap-3 pt-4 border-t" style={{ borderColor: style.border }}>
              {!showResults ? (
                <Button
                  onClick={submitQuiz}
                  disabled={!allAnswered}
                  className="w-full"
                  style={{ backgroundColor: accent, color: getContrastColor(accent) }}
                >
                  Submit Quiz
                </Button>
              ) : (
                <>
                  <Button
                    onClick={() => {
                      setMode('select');
                      setQuiz(null);
                      setAnswers({});
                      setShowResults(false);
                    }}
                    variant="outline"
                    className="flex-1"
                  >
                    New Quiz
                  </Button>
                  <Button
                    onClick={() => {
                      setAnswers({});
                      setShowResults(false);
                    }}
                    className="flex-1"
                    style={{ backgroundColor: accent, color: getContrastColor(accent) }}
                  >
                    Retry Quiz
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={onBack} style={{ color: style.textSecondary }}>
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Study Partner
      </Button>

      <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
        <CardHeader>
          <CardTitle className="flex items-center gap-3" style={{ color: style.text }}>
            <Brain className="w-6 h-6" style={{ color: accent }} />
            Pop Quizzes
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <label className="text-sm font-medium" style={{ color: style.text }}>
              Choose Source
            </label>
            <Select value={sourceType} onValueChange={setSourceType}>
              <SelectTrigger style={{ backgroundColor: style.input, borderColor: style.border, color: style.text }}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="homework">From Homework</SelectItem>
                <SelectItem value="custom">Custom Text</SelectItem>
                <SelectItem value="upload">Upload File</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {sourceType === 'homework' && (
            <div className="space-y-4">
              <label className="text-sm font-medium" style={{ color: style.text }}>
                Select Homework
              </label>
              <Select value={selectedHomework} onValueChange={setSelectedHomework}>
                <SelectTrigger style={{ backgroundColor: style.input, borderColor: style.border, color: style.text }}>
                  <SelectValue placeholder="Choose a homework assignment" />
                </SelectTrigger>
                <SelectContent>
                  {homework.map(hw => (
                    <SelectItem key={hw.id} value={hw.id}>
                      {hw.title} - {hw.class_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {sourceType === 'custom' && (
            <div className="space-y-4">
              <label className="text-sm font-medium" style={{ color: style.text }}>
                Enter Study Material
              </label>
              <Textarea
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Paste your notes, textbook content, or study material here..."
                className="h-48"
                style={{ backgroundColor: style.input, borderColor: style.border, color: style.text }}
              />
            </div>
          )}

          {sourceType === 'upload' && (
            <div className="space-y-4">
              <label className="text-sm font-medium" style={{ color: style.text }}>
                Upload Document
              </label>
              <div className="border-2 border-dashed rounded-lg p-8 text-center" style={{ borderColor: style.border }}>
                <Upload className="w-12 h-12 mx-auto mb-4" style={{ color: style.textSecondary }} />
                <input
                  type="file"
                  onChange={handleFileUpload}
                  disabled={uploadingFile}
                  className="hidden"
                  id="quiz-upload"
                  accept=".pdf,.txt,.doc,.docx"
                />
                <label htmlFor="quiz-upload" className="cursor-pointer">
                  <p style={{ color: style.text }}>
                    {uploadingFile ? 'Processing...' : 'Click to upload study material'}
                  </p>
                  <p className="text-sm mt-2" style={{ color: style.textSecondary }}>
                    PDF, TXT, DOC, DOCX
                  </p>
                </label>
              </div>
            </div>
          )}

          <Button
            onClick={generateQuiz}
            disabled={
              (sourceType === 'homework' && !selectedHomework) ||
              (sourceType === 'custom' && !customText.trim())
            }
            className="w-full"
            style={{ backgroundColor: accent, color: getContrastColor(accent) }}
          >
            <Brain className="w-5 h-5 mr-2" />
            Generate Quiz
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}