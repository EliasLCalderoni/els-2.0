import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { GraduationCap, School, Award, Loader2, Users, ChevronDown, BookOpen, Brain, Eye, Headphones, Hand, FileText } from "lucide-react";

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [roleType, setRoleType] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [grade, setGrade] = useState("");
  const [classSection, setClassSection] = useState("");
  const [showSchoolDropdown, setShowSchoolDropdown] = useState(false);
  const [learningStyle, setLearningStyle] = useState("");
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [quizAnswers, setQuizAnswers] = useState({});

  const heidelbergSchools = [
    "Heidelberg College",
    "Bunsengymnasium Heidelberg",
    "Helmholtz-Gymnasium Heidelberg",
    "Kurfürst-Friedrich-Gymnasium Heidelberg",
    "Englisches Institut Heidelberg",
    "Geschwister-Scholl-Schule Heidelberg",
    "Marie-Baum-Schule Heidelberg",
    "Friedrich-Ebert-Gymnasium Heidelberg",
    "St. Raphael Gymnasium Heidelberg",
    "Elisabeth-von-Thadden-Schule Heidelberg",
    "Waldorf School Heidelberg",
    "Internationale Gesamtschule Heidelberg",
    "Johannes-Kepler-Realschule Heidelberg",
    "Willy-Hellpach-Schule Heidelberg"
  ];

  const filteredSchools = heidelbergSchools.filter(school =>
    school.toLowerCase().includes(schoolName.toLowerCase())
  );

  const availableSubjects = [
    "Mathematics",
    "English",
    "Science",
    "History",
    "Geography",
    "Physics",
    "Chemistry",
    "Biology",
    "Literature",
    "Computer Science",
    "Art",
    "Music"
  ];

  const learningStyles = [
    {
      value: "visual",
      icon: Eye,
      title: "Visual Learner",
      description: "I learn best through diagrams, charts, and images"
    },
    {
      value: "auditory",
      icon: Headphones,
      title: "Auditory Learner",
      description: "I learn best through listening and discussions"
    },
    {
      value: "kinesthetic",
      icon: Hand,
      title: "Kinesthetic Learner",
      description: "I learn best through hands-on activities and practice"
    },
    {
      value: "reading_writing",
      icon: FileText,
      title: "Reading/Writing Learner",
      description: "I learn best through reading and taking notes"
    }
  ];

  const quizQuestions = {
    Mathematics: [
      {
        id: "math1",
        question: "What is the value of x in: 2x + 5 = 15?",
        options: ["5", "10", "7.5", "20"],
        correct: "5",
        difficulty: "intermediate"
      },
      {
        id: "math2",
        question: "What is the area of a circle with radius 5?",
        options: ["25π", "10π", "5π", "50π"],
        correct: "25π",
        difficulty: "intermediate"
      }
    ],
    Science: [
      {
        id: "sci1",
        question: "What is the process by which plants make food?",
        options: ["Respiration", "Photosynthesis", "Digestion", "Fermentation"],
        correct: "Photosynthesis",
        difficulty: "beginner"
      },
      {
        id: "sci2",
        question: "What is the chemical symbol for water?",
        options: ["H2O", "CO2", "O2", "H2O2"],
        correct: "H2O",
        difficulty: "beginner"
      }
    ],
    English: [
      {
        id: "eng1",
        question: "What is a metaphor?",
        options: [
          "A direct comparison using 'like' or 'as'",
          "A comparison without using 'like' or 'as'",
          "An exaggeration",
          "Giving human qualities to non-human things"
        ],
        correct: "A comparison without using 'like' or 'as'",
        difficulty: "intermediate"
      },
      {
        id: "eng2",
        question: "Identify the verb in: 'She quickly ran to school.'",
        options: ["She", "quickly", "ran", "school"],
        correct: "ran",
        difficulty: "beginner"
      }
    ]
  };

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      await base44.auth.updateMe(data);
    },
    onSuccess: () => {
      window.location.href = "/";
    },
  });

  const handleRoleSelection = (role) => {
    setRoleType(role);
    setStep(2);
  };

  const handleBasicInfoSubmit = (e) => {
    e.preventDefault();
    if (!schoolName || !grade || !classSection) return;
    
    if (roleType === 'teacher') {
      // Teachers skip learning style and quiz
      updateMutation.mutate({
        school_name: schoolName,
        grade: grade,
        class_section: classSection,
        role_type: roleType,
        is_verified: true
      });
    } else {
      // Students continue to learning style
      setStep(3);
    }
  };

  const handleLearningStyleSubmit = () => {
    if (!learningStyle) return;
    setStep(4);
  };

  const handleSubjectsSubmit = () => {
    if (selectedSubjects.length === 0) return;
    setStep(5);
  };

  const handleQuizSubmit = () => {
    // Calculate knowledge assessment
    const knowledgeAssessment = {};
    
    selectedSubjects.forEach(subject => {
      const subjectQuestions = quizQuestions[subject] || [];
      let correctAnswers = 0;
      
      subjectQuestions.forEach(q => {
        if (quizAnswers[q.id] === q.correct) {
          correctAnswers++;
        }
      });
      
      const score = subjectQuestions.length > 0 
        ? (correctAnswers / subjectQuestions.length) * 100 
        : 0;
      
      let level = "beginner";
      if (score >= 70) level = "advanced";
      else if (score >= 40) level = "intermediate";
      
      knowledgeAssessment[subject] = {
        level,
        quiz_score: score,
        completed_at: new Date().toISOString()
      };
    });

    updateMutation.mutate({
      school_name: schoolName,
      grade: grade,
      class_section: classSection,
      role_type: roleType,
      learning_style: learningStyle,
      subjects_of_interest: selectedSubjects,
      knowledge_assessment: knowledgeAssessment,
      is_verified: true
    });
  };

  const handleSchoolSelect = (school) => {
    setSchoolName(school);
    setShowSchoolDropdown(false);
  };

  const toggleSubject = (subject) => {
    setSelectedSubjects(prev => 
      prev.includes(subject) 
        ? prev.filter(s => s !== subject)
        : [...prev, subject]
    );
  };

  const handleQuizAnswer = (questionId, answer) => {
    setQuizAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const getQuizProgress = () => {
    const totalQuestions = selectedSubjects.reduce((acc, subject) => 
      acc + (quizQuestions[subject]?.length || 0), 0
    );
    const answeredQuestions = Object.keys(quizAnswers).length;
    return { answered: answeredQuestions, total: totalQuestions };
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 relative overflow-hidden">
      {/* Red roses on dim vines background */}
      <div className="absolute inset-0 opacity-15 pointer-events-none">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="roseGrad">
              <stop offset="0%" stopColor="#dc2626" stopOpacity="1"/>
              <stop offset="100%" stopColor="#7f1d1d" stopOpacity="0.6"/>
            </radialGradient>
          </defs>
          
          <path d="M 100,0 Q 150,200 100,400 T 100,800" stroke="#374151" strokeWidth="3" fill="none" opacity="0.4"/>
          <path d="M 300,0 Q 350,200 300,400 T 300,800" stroke="#374151" strokeWidth="3" fill="none" opacity="0.4"/>
          <path d="M 500,0 Q 550,200 500,400 T 500,800" stroke="#374151" strokeWidth="3" fill="none" opacity="0.4"/>
          <path d="M 700,0 Q 750,200 700,400 T 700,800" stroke="#374151" strokeWidth="3" fill="none" opacity="0.4"/>
          <path d="M 900,0 Q 950,200 900,400 T 900,800" stroke="#374151" strokeWidth="3" fill="none" opacity="0.4"/>
          
          <circle cx="100" cy="100" r="25" fill="url(#roseGrad)"/>
          <circle cx="300" cy="150" r="20" fill="url(#roseGrad)"/>
          <circle cx="500" cy="120" r="28" fill="url(#roseGrad)"/>
          <circle cx="700" cy="180" r="22" fill="url(#roseGrad)"/>
          <circle cx="900" cy="140" r="24" fill="url(#roseGrad)"/>
          
          <circle cx="120" cy="300" r="26" fill="url(#roseGrad)"/>
          <circle cx="320" cy="350" r="21" fill="url(#roseGrad)"/>
          <circle cx="520" cy="320" r="27" fill="url(#roseGrad)"/>
          <circle cx="720" cy="380" r="23" fill="url(#roseGrad)"/>
          
          <circle cx="90" cy="500" r="24" fill="url(#roseGrad)"/>
          <circle cx="290" cy="550" r="22" fill="url(#roseGrad)"/>
          <circle cx="490" cy="520" r="29" fill="url(#roseGrad)"/>
          <circle cx="690" cy="580" r="25" fill="url(#roseGrad)"/>
          <circle cx="890" cy="540" r="21" fill="url(#roseGrad)"/>
        </svg>
      </div>

      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60" />

      <Card className="relative w-full max-w-2xl border-0 shadow-2xl bg-zinc-900/95 backdrop-blur z-10 max-h-[90vh] overflow-y-auto">
        <CardHeader className="text-center space-y-4 pb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl flex items-center justify-center mx-auto shadow-lg">
            <GraduationCap className="w-12 h-12 text-white" />
          </div>
          <div>
            <CardTitle className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Welcome to ELS
            </CardTitle>
            <p className="text-sm text-gray-400 mt-1">Elevated Learning System</p>
            <p className="text-gray-300 mt-2 text-lg">
              {step === 1 && "Choose your role"}
              {step === 2 && "Enter your class details"}
              {step === 3 && "What's your learning style?"}
              {step === 4 && "Select your subjects"}
              {step === 5 && "Quick knowledge check"}
            </p>
          </div>

          {/* Step Indicator */}
          <div className="flex justify-center gap-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition-all ${
                  i === step ? 'bg-indigo-600 w-8' : i < step ? 'bg-green-500' : 'bg-gray-700'
                }`}
              />
            ))}
          </div>
        </CardHeader>

        <CardContent className="space-y-8 p-8">
          {/* Step 1: Choose Role */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <Users className="w-12 h-12 text-indigo-400 mx-auto" />
                <p className="text-gray-300">
                  Are you a student or a teacher?
                </p>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={() => handleRoleSelection('student')}
                  variant="outline"
                  className="w-full h-20 text-lg font-semibold border-2 hover:bg-zinc-800 hover:border-indigo-600 text-gray-200 border-zinc-700"
                >
                  <div className="flex flex-col items-center gap-1">
                    <BookOpen className="w-8 h-8 text-indigo-400" />
                    <span>I'm a Student</span>
                  </div>
                </Button>

                <Button
                  onClick={() => handleRoleSelection('teacher')}
                  variant="outline"
                  className="w-full h-20 text-lg font-semibold border-2 hover:bg-zinc-800 hover:border-purple-600 text-gray-200 border-zinc-700"
                >
                  <div className="flex flex-col items-center gap-1">
                    <GraduationCap className="w-8 h-8 text-purple-400" />
                    <span>I'm a Teacher</span>
                  </div>
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Class Details */}
          {step === 2 && (
            <form onSubmit={handleBasicInfoSubmit} className="space-y-6">
              <div className="text-center mb-4">
                <p className="text-sm text-gray-300">
                  Setting up as: <span className="font-semibold text-indigo-400">{roleType === 'teacher' ? 'Teacher' : 'Student'}</span>
                </p>
              </div>

              <div className="space-y-3">
                <Label htmlFor="school" className="text-lg font-semibold text-gray-200 flex items-center gap-2">
                  <School className="w-5 h-5 text-indigo-400" />
                  School Name
                </Label>
                <div className="relative">
                  <div className="relative">
                    <Input
                      id="school"
                      value={schoolName}
                      onChange={(e) => {
                        setSchoolName(e.target.value);
                        setShowSchoolDropdown(true);
                      }}
                      onFocus={() => setShowSchoolDropdown(true)}
                      placeholder="Type or select your school"
                      className="h-14 text-lg border-2 pr-10 bg-zinc-800 text-gray-100 placeholder:text-gray-400 border-zinc-700 focus:border-indigo-500"
                      required
                    />
                    <ChevronDown 
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none"
                    />
                  </div>
                  
                  {showSchoolDropdown && filteredSchools.length > 0 && (
                    <div className="absolute z-50 w-full mt-2 bg-zinc-800 border-2 border-zinc-700 rounded-xl shadow-xl max-h-64 overflow-y-auto">
                      {filteredSchools.map((school) => (
                        <button
                          key={school}
                          type="button"
                          onClick={() => handleSchoolSelect(school)}
                          className="w-full px-4 py-3 text-left hover:bg-zinc-700 transition-colors border-b border-zinc-700 last:border-b-0"
                        >
                          <span className="text-gray-100">{school}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <Label htmlFor="grade" className="text-lg font-semibold text-gray-200 flex items-center gap-2">
                  <Award className="w-5 h-5 text-indigo-400" />
                  Grade Level {roleType === 'teacher' ? '(Teaching)' : ''}
                </Label>
                <Select value={grade} onValueChange={setGrade} required>
                  <SelectTrigger className="h-14 text-lg border-2 bg-zinc-800 text-gray-100 placeholder:text-gray-400 border-zinc-700 focus:border-indigo-500">
                    <SelectValue placeholder="Select grade" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-800 border-zinc-700 text-gray-100">
                    <SelectItem value="5">Grade 5</SelectItem>
                    <SelectItem value="6">Grade 6</SelectItem>
                    <SelectItem value="7">Grade 7</SelectItem>
                    <SelectItem value="8">Grade 8</SelectItem>
                    <SelectItem value="9">Grade 9</SelectItem>
                    <SelectItem value="10">Grade 10</SelectItem>
                    <SelectItem value="11">Grade 11</SelectItem>
                    <SelectItem value="12">Grade 12</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label htmlFor="class" className="text-lg font-semibold text-gray-200 flex items-center gap-2">
                  <Users className="w-5 h-5 text-indigo-400" />
                  Class Section {roleType === 'teacher' ? '(Teaching)' : ''}
                </Label>
                <Select value={classSection} onValueChange={setClassSection} required>
                  <SelectTrigger className="h-14 text-lg border-2 bg-zinc-800 text-gray-100 placeholder:text-gray-400 border-zinc-700 focus:border-indigo-500">
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-800 border-zinc-700 text-gray-100">
                    <SelectItem value="A">Class A</SelectItem>
                    <SelectItem value="B">Class B</SelectItem>
                    <SelectItem value="C">Class C</SelectItem>
                    <SelectItem value="D">Class D</SelectItem>
                    <SelectItem value="E">Class E</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                type="submit"
                disabled={!schoolName || !grade || !classSection || updateMutation.isPending}
                className="w-full h-16 text-lg font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-xl hover:shadow-2xl transition-all text-white"
              >
                {updateMutation.isPending ? (
                  <>
                    <Loader2 className="w-6 h-6 mr-2 animate-spin" />
                    Setting up...
                  </>
                ) : (
                  roleType === 'teacher' ? "Complete Setup" : "Continue"
                )}
              </Button>

              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setStep(1);
                  setRoleType("");
                }}
                className="w-full text-gray-400 hover:bg-zinc-800 hover:text-gray-200"
                disabled={updateMutation.isPending}
              >
                Back
              </Button>
            </form>
          )}

          {/* Step 3: Learning Style */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <Brain className="w-12 h-12 text-indigo-400 mx-auto" />
                <p className="text-gray-300">
                  Understanding how you learn best helps us personalize your experience
                </p>
              </div>

              <div className="space-y-3">
                {learningStyles.map((style) => {
                  const Icon = style.icon;
                  return (
                    <button
                      key={style.value}
                      onClick={() => setLearningStyle(style.value)}
                      className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                        learningStyle === style.value
                          ? 'border-indigo-600 bg-indigo-950/50'
                          : 'border-zinc-700 hover:border-zinc-600 hover:bg-zinc-800'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <Icon className={`w-6 h-6 mt-1 ${learningStyle === style.value ? 'text-indigo-400' : 'text-gray-400'}`} />
                        <div className="flex-1">
                          <h3 className={`font-semibold ${learningStyle === style.value ? 'text-indigo-400' : 'text-gray-200'}`}>
                            {style.title}
                          </h3>
                          <p className="text-sm text-gray-400 mt-1">{style.description}</p>
                        </div>
                        {learningStyle === style.value && (
                          <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center">
                            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              <Button
                onClick={handleLearningStyleSubmit}
                disabled={!learningStyle}
                className="w-full h-16 text-lg font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white"
              >
                Continue
              </Button>

              <Button
                type="button"
                variant="ghost"
                onClick={() => setStep(2)}
                className="w-full text-gray-400 hover:bg-zinc-800 hover:text-gray-200"
              >
                Back
              </Button>
            </div>
          )}

          {/* Step 4: Select Subjects */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <BookOpen className="w-12 h-12 text-indigo-400 mx-auto" />
                <p className="text-gray-300">
                  Which subjects are you most interested in?
                </p>
                <p className="text-sm text-gray-400">
                  Select at least one subject to continue
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {availableSubjects.map((subject) => (
                  <button
                    key={subject}
                    onClick={() => toggleSubject(subject)}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      selectedSubjects.includes(subject)
                        ? 'border-indigo-600 bg-indigo-950/50'
                        : 'border-zinc-700 hover:border-zinc-600 hover:bg-zinc-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`font-medium ${selectedSubjects.includes(subject) ? 'text-indigo-400' : 'text-gray-300'}`}>
                        {subject}
                      </span>
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                        selectedSubjects.includes(subject)
                          ? 'bg-indigo-600 border-indigo-600'
                          : 'border-zinc-600'
                      }`}>
                        {selectedSubjects.includes(subject) && (
                          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              <Button
                onClick={handleSubjectsSubmit}
                disabled={selectedSubjects.length === 0}
                className="w-full h-16 text-lg font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white"
              >
                Continue to Quiz
              </Button>

              <Button
                type="button"
                variant="ghost"
                onClick={() => setStep(3)}
                className="w-full text-gray-400 hover:bg-zinc-800 hover:text-gray-200"
              >
                Back
              </Button>
            </div>
          )}

          {/* Step 5: Knowledge Quiz */}
          {step === 5 && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <Brain className="w-12 h-12 text-indigo-400 mx-auto" />
                <p className="text-gray-300">
                  Quick knowledge check
                </p>
                <p className="text-sm text-gray-400">
                  This helps us understand your current level and recommend appropriate content
                </p>
              </div>

              <div className="space-y-6">
                {selectedSubjects.map((subject) => {
                  const questions = quizQuestions[subject] || [];
                  if (questions.length === 0) return null;

                  return (
                    <div key={subject} className="space-y-4">
                      <h3 className="text-lg font-semibold text-indigo-400">{subject}</h3>
                      {questions.map((question) => (
                        <div key={question.id} className="p-4 rounded-xl border-2 border-zinc-700 bg-zinc-800/50">
                          <p className="text-gray-200 mb-3">{question.question}</p>
                          <RadioGroup
                            value={quizAnswers[question.id] || ""}
                            onValueChange={(value) => handleQuizAnswer(question.id, value)}
                          >
                            {question.options.map((option, idx) => (
                              <div key={idx} className="flex items-center space-x-2 p-2 rounded hover:bg-zinc-700/50">
                                <RadioGroupItem value={option} id={`${question.id}-${idx}`} />
                                <Label htmlFor={`${question.id}-${idx}`} className="text-gray-300 cursor-pointer flex-1">
                                  {option}
                                </Label>
                              </div>
                            ))}
                          </RadioGroup>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg bg-zinc-800 border border-zinc-700">
                <span className="text-gray-300">Quiz Progress</span>
                <span className="text-indigo-400 font-semibold">
                  {getQuizProgress().answered} / {getQuizProgress().total} answered
                </span>
              </div>

              <Button
                onClick={handleQuizSubmit}
                disabled={getQuizProgress().answered < getQuizProgress().total || updateMutation.isPending}
                className="w-full h-16 text-lg font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white"
              >
                {updateMutation.isPending ? (
                  <>
                    <Loader2 className="w-6 h-6 mr-2 animate-spin" />
                    Completing Setup...
                  </>
                ) : (
                  "Complete Setup"
                )}
              </Button>

              <Button
                type="button"
                variant="ghost"
                onClick={() => setStep(4)}
                className="w-full text-gray-400 hover:bg-zinc-800 hover:text-gray-200"
                disabled={updateMutation.isPending}
              >
                Back
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}