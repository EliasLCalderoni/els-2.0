
import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { GraduationCap, School, Award, Loader2, Users, ChevronDown, Mail, Lock, CheckCircle, LogIn, UserPlus, BookOpen } from "lucide-react";
import { toast } from "sonner";

export default function Onboarding() {
  const [mode, setMode] = useState(null); // 'login' or 'signup'
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [enteredCode, setEnteredCode] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [roleType, setRoleType] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [grade, setGrade] = useState("");
  const [classSection, setClassSection] = useState("");
  const [showSchoolDropdown, setShowSchoolDropdown] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [emailError, setEmailError] = useState("");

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

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      await base44.auth.updateMe(data);
    },
    onSuccess: () => {
      toast.success("Welcome to ELS!");
      window.location.href = "/";
    },
  });

  // Login - check if account exists
  const handleLogin = async () => {
    if (!email || !password) {
      toast.error("Please enter email and password");
      return;
    }

    setLoggingIn(true);
    setEmailError("");
    
    try {
      const users = await base44.entities.User.list();
      const userAccount = users.find(u => 
        u.email?.toLowerCase() === email.toLowerCase() && u.is_verified && u.app_password
      );
      
      if (!userAccount) {
        setEmailError("No account found. Please sign up first.");
        setLoggingIn(false);
        return;
      }

      if (userAccount.app_password !== password) {
        setEmailError("Invalid password");
        setLoggingIn(false);
        return;
      }

      // Update current session with the found user's data
      await base44.auth.updateMe({ 
        email: userAccount.email,
        school_name: userAccount.school_name,
        grade: userAccount.grade,
        class_section: userAccount.class_section,
        role_type: userAccount.role_type,
        is_verified: true,
        app_password: userAccount.app_password
      });
      
      window.location.href = "/";
    } catch (error) {
      setEmailError("Login failed - please try again");
    } finally {
      setLoggingIn(false);
    }
  };

  // Sign up - check if email exists with completed setup
  const sendVerificationCode = async () => {
    if (!email || !email.includes('@')) {
      toast.error("Please enter a valid email");
      return;
    }

    setSendingCode(true);
    setEmailError("");

    try {
      // Fetch ALL users from the system
      const allUsers = await base44.entities.User.list();
      
      // Normalize the entered email to lowercase for comparison
      const normalizedEmail = email.toLowerCase().trim();
      
      // Check if any user has this exact email with verified account and password set
      let emailExists = false;
      
      for (const user of allUsers) {
        if (user.email) {
          const userEmail = user.email.toLowerCase().trim();
          
          // If emails match AND user is verified AND has a password, email is taken
          if (userEmail === normalizedEmail && user.is_verified && user.app_password) {
            emailExists = true;
            break;
          }
        }
      }
      
      // If email exists in the system with a completed account, block signup
      if (emailExists) {
        setEmailError("This email is already registered. Please login instead.");
        setSendingCode(false);
        return;
      }

      // Email doesn't exist or account isn't complete - allow signup
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setVerificationCode(code);

      await base44.integrations.Core.SendEmail({
        to: email,
        subject: "ELS - Email Verification Code",
        body: `Hello,\n\nYour verification code for ELS (Elevated Learning System) is: ${code}\n\nThis code will be valid for this session.\n\nBest regards,\nELS Team`
      });
      
      await base44.auth.updateMe({ email: email, verification_code: code });
      toast.success("Verification code sent to your email!");
      setStep(2);
    } catch (error) {
      console.error("Signup error:", error);
      toast.error("Failed to send verification code");
    } finally {
      setSendingCode(false);
    }
  };

  const handleVerifyCode = () => {
    if (enteredCode === verificationCode) {
      toast.success("Email verified successfully!");
      setStep(3);
    } else {
      toast.error("Invalid verification code");
    }
  };

  const handleSetPassword = () => {
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setStep(4);
  };

  const handleRoleSelection = (role) => {
    setRoleType(role);
    setStep(5);
  };

  const handleFinalSubmit = (e) => {
    e.preventDefault();
    
    if (!schoolName || !grade || !classSection) {
      toast.error("Please fill in all fields");
      return;
    }

    updateMutation.mutate({
      email: email,
      school_name: schoolName,
      grade: grade,
      class_section: classSection,
      role_type: roleType,
      is_verified: true,
      app_password: password,
      verification_code: ""
    });
  };

  const handleSchoolSelect = (school) => {
    setSchoolName(school);
    setShowSchoolDropdown(false);
  };

  // Mode selection screen
  if (!mode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-48 translate-x-48 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/10 rounded-full translate-y-48 -translate-x-48 blur-3xl" />

        <Card className="relative w-full max-w-md border-0 shadow-2xl bg-white/95 backdrop-blur">
          <CardHeader className="text-center space-y-4 pb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl flex items-center justify-center mx-auto shadow-lg">
              <GraduationCap className="w-12 h-12 text-white" />
            </div>
            <div>
              <CardTitle className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Welcome to ELS
              </CardTitle>
              <p className="text-sm text-gray-500 mt-1">Elevated Learning System</p>
              <p className="text-gray-600 mt-2 text-lg">
                Get started with your account
              </p>
            </div>
          </CardHeader>

          <CardContent className="space-y-4 p-8">
            <Button
              onClick={() => setMode('login')}
              className="w-full h-16 text-lg font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
            >
              <LogIn className="w-6 h-6 mr-2" />
              Login
            </Button>

            <Button
              onClick={() => setMode('signup')}
              variant="outline"
              className="w-full h-16 text-lg font-semibold border-2"
            >
              <UserPlus className="w-6 h-6 mr-2" />
              Sign Up
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Login screen
  if (mode === 'login') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-48 translate-x-48 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/10 rounded-full translate-y-48 -translate-x-48 blur-3xl" />

        <Card className="relative w-full max-w-md border-0 shadow-2xl bg-white/95 backdrop-blur">
          <CardHeader className="text-center space-y-4 pb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl flex items-center justify-center mx-auto shadow-lg">
              <GraduationCap className="w-12 h-12 text-white" />
            </div>
            <div>
              <CardTitle className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Welcome Back
              </CardTitle>
              <p className="text-sm text-gray-500 mt-1">Elevated Learning System</p>
              <p className="text-gray-600 mt-2 text-lg">
                Login to your account
              </p>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 p-8">
            {emailError && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-800 font-medium">{emailError}</p>
              </div>
            )}

            <div className="space-y-3">
              <Label htmlFor="email" className="text-lg font-semibold text-gray-900">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setEmailError("");
                }}
                placeholder="your.email@example.com"
                className={`h-14 text-lg ${emailError ? 'border-red-500' : ''}`}
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="password" className="text-lg font-semibold text-gray-900">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setEmailError("");
                }}
                placeholder="Enter your password"
                className={`h-14 text-lg ${emailError ? 'border-red-500' : ''}`}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleLogin();
                  }
                }}
              />
            </div>

            <Button
              onClick={handleLogin}
              disabled={!email || !password || loggingIn}
              className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
            >
              {loggingIn ? (
                <>
                  <Loader2 className="w-6 h-6 mr-2 animate-spin" />
                  Logging in...
                </>
              ) : (
                <>
                  <LogIn className="w-6 h-6 mr-2" />
                  Login
                </>
              )}
            </Button>

            <Button
              variant="ghost"
              onClick={() => {
                setMode(null);
                setEmail("");
                setPassword("");
                setEmailError("");
              }}
              className="w-full"
            >
              Back to Start
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Signup flow
  const totalSteps = 5;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/20" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-48 translate-x-48 blur-3xl" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/10 rounded-full translate-y-48 -translate-x-48 blur-3xl" />

      <Card className="relative w-full max-w-md border-0 shadow-2xl bg-white/95 backdrop-blur">
        <CardHeader className="text-center space-y-4 pb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl flex items-center justify-center mx-auto shadow-lg">
            <GraduationCap className="w-12 h-12 text-white" />
          </div>
          <div>
            <CardTitle className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Create Account
            </CardTitle>
            <p className="text-sm text-gray-500 mt-1">Elevated Learning System</p>
            <p className="text-gray-600 mt-2 text-lg">
              {step === 1 && "Enter your email"}
              {step === 2 && "Verify your email"}
              {step === 3 && "Set up your password"}
              {step === 4 && "Choose your role"}
              {step === 5 && "Complete your profile"}
            </p>
          </div>

          {/* Step Indicator */}
          <div className="flex justify-center gap-2">
            {[...Array(totalSteps)].map((_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition-all ${
                  i + 1 === step ? 'bg-indigo-600 w-8' : i + 1 < step ? 'bg-green-500' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </CardHeader>

        <CardContent className="space-y-8 p-8">
          {/* Step 1: Enter Email */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <Mail className="w-12 h-12 text-indigo-600 mx-auto" />
                <p className="text-gray-600">
                  Enter your email address to get started
                </p>
              </div>

              {emailError && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-800 font-medium">{emailError}</p>
                </div>
              )}

              <div className="space-y-3">
                <Label htmlFor="email" className="text-lg font-semibold text-gray-900">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setEmailError("");
                  }}
                  placeholder="your.email@example.com"
                  className={`h-14 text-lg ${emailError ? 'border-red-500' : ''}`}
                />
              </div>

              <Button
                onClick={sendVerificationCode}
                disabled={!email || !email.includes('@') || sendingCode}
                className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
              >
                {sendingCode ? (
                  <>
                    <Loader2 className="w-6 h-6 mr-2 animate-spin" />
                    Checking...
                  </>
                ) : (
                  "Continue"
                )}
              </Button>

              <Button
                variant="ghost"
                onClick={() => {
                  setMode(null);
                  setEmail("");
                  setEmailError("");
                }}
                className="w-full"
              >
                Back to Start
              </Button>
            </div>
          )}

          {/* Step 2: Email Verification */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <Mail className="w-12 h-12 text-indigo-600 mx-auto" />
                <p className="text-gray-600">
                  We've sent a 6-digit code to<br />
                  <span className="font-semibold text-gray-900">{email}</span>
                </p>
              </div>

              <div className="space-y-3">
                <Label htmlFor="code" className="text-lg font-semibold text-gray-900">
                  Verification Code
                </Label>
                <Input
                  id="code"
                  type="text"
                  maxLength={6}
                  value={enteredCode}
                  onChange={(e) => setEnteredCode(e.target.value)}
                  placeholder="000000"
                  className="h-14 text-lg text-center tracking-widest"
                />
              </div>

              <Button
                onClick={handleVerifyCode}
                disabled={enteredCode.length !== 6}
                className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
              >
                Verify Email
              </Button>

              <Button
                variant="ghost"
                onClick={() => {
                  setStep(1);
                  setEnteredCode("");
                }}
                className="w-full"
              >
                Back
              </Button>
            </div>
          )}

          {/* Step 3: Set Password */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <Lock className="w-12 h-12 text-indigo-600 mx-auto" />
                <p className="text-gray-600">
                  Create a secure password for your account
                </p>
              </div>

              <div className="space-y-3">
                <Label htmlFor="password" className="text-lg font-semibold text-gray-900">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="h-14 text-lg"
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="confirmPassword" className="text-lg font-semibold text-gray-900">
                  Confirm Password
                </Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="h-14 text-lg"
                />
              </div>

              <Button
                onClick={handleSetPassword}
                disabled={!password || !confirmPassword}
                className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
              >
                Continue
              </Button>

              <Button
                variant="ghost"
                onClick={() => {
                  setStep(2);
                  setPassword("");
                  setConfirmPassword("");
                }}
                className="w-full"
              >
                Back
              </Button>
            </div>
          )}

          {/* Step 4: Choose Role */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <Users className="w-12 h-12 text-indigo-600 mx-auto" />
                <p className="text-gray-600">
                  Are you a student or a teacher?
                </p>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={() => handleRoleSelection('student')}
                  variant="outline"
                  className="w-full h-20 text-lg font-semibold border-2 hover:bg-indigo-50 hover:border-indigo-600"
                >
                  <div className="flex flex-col items-center gap-1">
                    <BookOpen className="w-8 h-8" />
                    <span>I'm a Student</span>
                  </div>
                </Button>

                <Button
                  onClick={() => handleRoleSelection('teacher')}
                  variant="outline"
                  className="w-full h-20 text-lg font-semibold border-2 hover:bg-purple-50 hover:border-purple-600"
                >
                  <div className="flex flex-col items-center gap-1">
                    <GraduationCap className="w-8 h-8" />
                    <span>I'm a Teacher</span>
                  </div>
                </Button>
              </div>

              <Button
                variant="ghost"
                onClick={() => setStep(3)}
                className="w-full"
              >
                Back
              </Button>
            </div>
          )}

          {/* Step 5: School Details */}
          {step === 5 && (
            <form onSubmit={handleFinalSubmit} className="space-y-6">
              <div className="text-center mb-4">
                <p className="text-sm text-gray-600">
                  Setting up as: <span className="font-semibold text-indigo-600">{roleType === 'teacher' ? 'Teacher' : 'Student'}</span>
                </p>
              </div>

              <div className="space-y-3">
                <Label htmlFor="school" className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <School className="w-5 h-5 text-indigo-600" />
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
                      className="h-14 text-lg border-2 pr-10"
                      required
                    />
                    <ChevronDown 
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none"
                    />
                  </div>
                  
                  {showSchoolDropdown && filteredSchools.length > 0 && (
                    <div className="absolute z-50 w-full mt-2 bg-white border-2 border-gray-200 rounded-xl shadow-xl max-h-64 overflow-y-auto">
                      {filteredSchools.map((school) => (
                        <button
                          key={school}
                          type="button"
                          onClick={() => handleSchoolSelect(school)}
                          className="w-full px-4 py-3 text-left hover:bg-indigo-50 transition-colors border-b border-gray-100 last:border-b-0"
                        >
                          <span className="text-gray-900">{school}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <Label htmlFor="grade" className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Award className="w-5 h-5 text-indigo-600" />
                  Grade Level {roleType === 'teacher' ? '(Teaching)' : ''}
                </Label>
                <Select value={grade} onValueChange={setGrade} required>
                  <SelectTrigger className="h-14 text-lg border-2">
                    <SelectValue placeholder="Select grade" />
                  </SelectTrigger>
                  <SelectContent>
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
                <Label htmlFor="class" className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Users className="w-5 h-5 text-indigo-600" />
                  Class Section {roleType === 'teacher' ? '(Teaching)' : ''}
                </Label>
                <Select value={classSection} onValueChange={setClassSection} required>
                  <SelectTrigger className="h-14 text-lg border-2">
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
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
                className="w-full h-16 text-lg font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-xl hover:shadow-2xl transition-all"
              >
                {updateMutation.isPending ? (
                  <>
                    <Loader2 className="w-6 h-6 mr-2 animate-spin" />
                    Setting up...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-6 h-6 mr-2" />
                    Complete Setup
                  </>
                )}
              </Button>

              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setStep(4);
                  setRoleType("");
                }}
                className="w-full"
                disabled={updateMutation.isPending}
              >
                Back
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
