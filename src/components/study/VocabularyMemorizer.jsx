import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Loader2, Upload, BookMarked, ChevronLeft, ChevronRight, RotateCw } from "lucide-react";
import { toast } from "sonner";
import { getTheme } from "@/components/utils/theme";

export default function VocabularyMemorizer({ user, theme, onBack }) {
  const [mode, setMode] = useState('select'); // 'select', 'generating', 'flashcards', 'practice'
  const [sourceType, setSourceType] = useState('homework');
  const [selectedHomework, setSelectedHomework] = useState('');
  const [customText, setCustomText] = useState('');
  const [flashcards, setFlashcards] = useState([]);
  const [currentCard, setCurrentCard] = useState(0);
  const [flipped, setFlipped] = useState(false);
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
      await generateFlashcardsFromFile(file_url);
    } catch (error) {
      toast.error("Failed to process file");
      setUploadingFile(false);
    }
  };

  const generateFlashcardsFromFile = async (fileUrl) => {
    setMode('generating');
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Extract vocabulary words and their definitions from this document. Return a JSON array of objects with 'word' and 'definition' properties. Extract 10-15 key vocabulary terms.`,
        file_urls: [fileUrl],
        response_json_schema: {
          type: "object",
          properties: {
            flashcards: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  word: { type: "string" },
                  definition: { type: "string" }
                }
              }
            }
          }
        }
      });
      
      setFlashcards(result.flashcards || []);
      setMode('flashcards');
      toast.success(`Created ${result.flashcards?.length || 0} flashcards!`);
    } catch (error) {
      toast.error("Failed to generate flashcards");
      setMode('select');
    } finally {
      setUploadingFile(false);
    }
  };

  const generateFlashcards = async () => {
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
      toast.error("Please provide some content to extract vocabulary from");
      return;
    }

    setMode('generating');
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Extract vocabulary words and their definitions from this text. Focus on key terms, concepts, and important vocabulary. Return a JSON array of objects with 'word' and 'definition' properties. Extract 10-15 key terms.\n\nText:\n${contentToProcess}`,
        response_json_schema: {
          type: "object",
          properties: {
            flashcards: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  word: { type: "string" },
                  definition: { type: "string" }
                }
              }
            }
          }
        }
      });
      
      setFlashcards(result.flashcards || []);
      setMode('flashcards');
      setCurrentCard(0);
      setFlipped(false);
      toast.success(`Created ${result.flashcards?.length || 0} flashcards!`);
    } catch (error) {
      toast.error("Failed to generate flashcards");
      setMode('select');
    }
  };

  const nextCard = () => {
    setFlipped(false);
    setCurrentCard((prev) => (prev + 1) % flashcards.length);
  };

  const prevCard = () => {
    setFlipped(false);
    setCurrentCard((prev) => (prev - 1 + flashcards.length) % flashcards.length);
  };

  if (mode === 'generating') {
    return (
      <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
        <CardContent className="p-12 text-center">
          <Loader2 className="w-16 h-16 mx-auto mb-4 animate-spin" style={{ color: accent }} />
          <p className="text-lg" style={{ color: style.text }}>Generating flashcards...</p>
          <p className="text-sm mt-2" style={{ color: style.textSecondary }}>
            AI is extracting vocabulary and creating study materials
          </p>
        </CardContent>
      </Card>
    );
  }

  if (mode === 'flashcards') {
    const card = flashcards[currentCard];
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={onBack} style={{ color: style.textSecondary }}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Study Partner
        </Button>

        <Card className="border shadow-xl" style={{ backgroundColor: style.card, borderColor: style.border }}>
          <CardHeader className="border-b" style={{ borderColor: style.border }}>
            <div className="flex items-center justify-between">
              <CardTitle style={{ color: style.text }}>Vocabulary Flashcards</CardTitle>
              <div className="flex items-center gap-3">
                <span className="text-sm" style={{ color: style.textSecondary }}>
                  {currentCard + 1} / {flashcards.length}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setMode('select');
                    setFlashcards([]);
                    setCurrentCard(0);
                  }}
                >
                  <RotateCw className="w-4 h-4 mr-2" />
                  New Set
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-8">
            <div 
              className="relative min-h-[300px] flex items-center justify-center cursor-pointer rounded-xl border-2 p-8 transition-all"
              style={{ 
                borderColor: accent,
                backgroundColor: flipped ? `${accent}10` : style.bg
              }}
              onClick={() => setFlipped(!flipped)}
            >
              <div className="text-center">
                <p className="text-sm font-medium mb-4" style={{ color: style.textSecondary }}>
                  {flipped ? 'Definition' : 'Word'}
                </p>
                <p className="text-2xl font-bold" style={{ color: style.text }}>
                  {flipped ? card.definition : card.word}
                </p>
                <p className="text-sm mt-6" style={{ color: style.textSecondary }}>
                  Click to flip
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between mt-6">
              <Button
                variant="outline"
                onClick={prevCard}
                disabled={flashcards.length <= 1}
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <Button
                variant="outline"
                onClick={() => setFlipped(!flipped)}
                style={{ borderColor: accent, color: accent }}
              >
                <RotateCw className="w-4 h-4 mr-2" />
                Flip Card
              </Button>
              <Button
                variant="outline"
                onClick={nextCard}
                disabled={flashcards.length <= 1}
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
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
            <BookMarked className="w-6 h-6" style={{ color: accent }} />
            Memorize Vocabulary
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
                Enter Text or Notes
              </label>
              <Textarea
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Paste your notes, vocabulary list, or study material here..."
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
                  id="vocab-upload"
                  accept=".pdf,.txt,.doc,.docx"
                />
                <label htmlFor="vocab-upload" className="cursor-pointer">
                  <p style={{ color: style.text }}>
                    {uploadingFile ? 'Processing...' : 'Click to upload notes or study material'}
                  </p>
                  <p className="text-sm mt-2" style={{ color: style.textSecondary }}>
                    PDF, TXT, DOC, DOCX
                  </p>
                </label>
              </div>
            </div>
          )}

          <Button
            onClick={generateFlashcards}
            disabled={
              (sourceType === 'homework' && !selectedHomework) ||
              (sourceType === 'custom' && !customText.trim())
            }
            className="w-full"
            style={{ backgroundColor: accent, color: getContrastColor(accent) }}
          >
            <BookMarked className="w-5 h-5 mr-2" />
            Generate Flashcards
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}