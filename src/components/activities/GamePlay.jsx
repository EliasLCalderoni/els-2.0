import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { X, Clock, Trophy, CheckCircle2, XCircle } from "lucide-react";

export default function GamePlay({ activity, onExit }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(activity.time_limit || null);
  const [gameComplete, setGameComplete] = useState(false);
  const [startTime] = useState(Date.now());

  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const submitAttemptMutation = useMutation({
    mutationFn: (data) => base44.entities.ActivityAttempt.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attempts'] });
    },
  });

  useEffect(() => {
    if (timeRemaining && timeRemaining > 0 && !gameComplete) {
      const timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleGameComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [timeRemaining, gameComplete]);

  const questions = activity.questions || [];
  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const maxScore = questions.reduce((sum, q) => sum + (q.points || 10), 0);

  const handleAnswerSelect = (index) => {
    if (showResult) return;
    
    setSelectedAnswer(index);
    const correct = index === question.correct_answer;
    setIsCorrect(correct);
    
    if (correct) {
      setScore(score + (question.points || 10));
    }
    
    setShowResult(true);
  };

  const handleNextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
      setShowResult(false);
      setIsCorrect(false);
    } else {
      handleGameComplete();
    }
  };

  const handleGameComplete = () => {
    setGameComplete(true);
    
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);
    
    submitAttemptMutation.mutate({
      activity_id: activity.id,
      activity_title: activity.title,
      student_name: user?.full_name || 'Anonymous',
      school: 'My School',
      score: score,
      max_score: maxScore,
      time_taken: timeTaken,
      completed_at: new Date().toISOString()
    });
  };

  if (!question || questions.length === 0) {
    return (
      <div className="min-h-screen bg-[var(--background)] p-4 md:p-8 flex items-center justify-center">
        <Card className="border-none shadow-lg max-w-md">
          <CardContent className="p-8 text-center">
            <p className="text-[var(--text-secondary)] mb-4">
              This activity has no questions yet.
            </p>
            <Button onClick={onExit}>Go Back</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (gameComplete) {
    const percentage = ((score / maxScore) * 100).toFixed(1);

    return (
      <div className="min-h-screen bg-[var(--background)] p-4 md:p-8 flex items-center justify-center">
        <Card className="border-none shadow-xl max-w-2xl w-full">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <div className="w-24 h-24 mx-auto mb-4 bg-gradient-to-br from-[var(--primary)] to-[var(--primary-light)] rounded-full flex items-center justify-center">
                <Trophy className="w-12 h-12 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-[var(--text-primary)] mb-2">
                Activity Complete!
              </h2>
              <p className="text-[var(--text-secondary)]">{activity.title}</p>
            </div>

            <div className="space-y-6 mb-8">
              <div className="p-6 bg-gray-50 rounded-xl">
                <div className="text-center">
                  <div className="text-5xl font-bold text-[var(--primary)] mb-2">
                    {score}/{maxScore}
                  </div>
                  <div className="text-2xl font-semibold text-[var(--text-secondary)]">
                    {percentage}%
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-blue-50 rounded-xl text-center">
                  <div className="text-sm text-blue-600 mb-1">Questions</div>
                  <div className="text-2xl font-bold text-blue-900">{questions.length}</div>
                </div>
                <div className="p-4 bg-green-50 rounded-xl text-center">
                  <div className="text-sm text-green-600 mb-1">Correct</div>
                  <div className="text-2xl font-bold text-green-900">
                    {questions.filter((q, i) => {
                      return score >= (q.points || 10) * (i + 1);
                    }).length}
                  </div>
                </div>
              </div>
            </div>

            <Button 
              onClick={onExit}
              className="w-full bg-[var(--primary)] hover:bg-[var(--primary-light)]"
              size="lg"
            >
              Back to Activities
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)] p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" onClick={onExit}>
            <X className="w-4 h-4 mr-2" />
            Exit
          </Button>
          
          <div className="flex items-center gap-4">
            {timeRemaining !== null && (
              <Badge variant="outline" className="text-lg px-4 py-2">
                <Clock className="w-4 h-4 mr-2" />
                {Math.floor(timeRemaining / 60)}:{String(timeRemaining % 60).padStart(2, '0')}
              </Badge>
            )}
            <Badge className="bg-[var(--primary)] text-lg px-4 py-2">
              Score: {score}/{maxScore}
            </Badge>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-[var(--text-secondary)]">
              Question {currentQuestion + 1} of {questions.length}
            </span>
            <span className="text-sm font-medium text-[var(--primary)]">
              {Math.round(progress)}%
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <Card className="border-none shadow-xl">
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-8">
              {question.question}
            </h2>

            <div className="space-y-4">
              {question.options?.map((option, index) => {
                const isSelected = selectedAnswer === index;
                const isCorrectAnswer = index === question.correct_answer;
                
                let buttonClass = "w-full p-6 text-left rounded-xl border-2 transition-all duration-200 ";
                
                if (!showResult) {
                  buttonClass += isSelected 
                    ? "border-[var(--primary)] bg-[var(--primary)]/10" 
                    : "border-gray-200 hover:border-gray-300 hover:bg-gray-50";
                } else {
                  if (isCorrectAnswer) {
                    buttonClass += "border-green-500 bg-green-50";
                  } else if (isSelected && !isCorrect) {
                    buttonClass += "border-red-500 bg-red-50";
                  } else {
                    buttonClass += "border-gray-200 bg-gray-50";
                  }
                }

                return (
                  <button
                    key={index}
                    onClick={() => handleAnswerSelect(index)}
                    className={buttonClass}
                    disabled={showResult}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-lg">{option}</span>
                      {showResult && isCorrectAnswer && (
                        <CheckCircle2 className="w-6 h-6 text-green-600" />
                      )}
                      {showResult && isSelected && !isCorrect && (
                        <XCircle className="w-6 h-6 text-red-600" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {showResult && (
              <div className="mt-8">
                {isCorrect ? (
                  <div className="p-4 bg-green-50 rounded-xl border border-green-200">
                    <div className="flex items-center gap-3 text-green-800">
                      <CheckCircle2 className="w-6 h-6" />
                      <span className="font-semibold text-lg">Correct! +{question.points || 10} points</span>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-red-50 rounded-xl border border-red-200">
                    <div className="flex items-center gap-3 text-red-800">
                      <XCircle className="w-6 h-6" />
                      <span className="font-semibold text-lg">Incorrect</span>
                    </div>
                  </div>
                )}

                <Button
                  onClick={handleNextQuestion}
                  className="w-full mt-4 bg-[var(--primary)] hover:bg-[var(--primary-light)]"
                  size="lg"
                >
                  {currentQuestion < questions.length - 1 ? 'Next Question' : 'Finish'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}