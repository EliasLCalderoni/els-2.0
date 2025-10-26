import React from "react";
import { Progress } from "@/components/ui/progress";
import { Trophy, Target, Zap } from "lucide-react";

export default function ActivitiesProgress({ attempts }) {
  if (!attempts || attempts.length === 0) {
    return (
      <div className="text-center py-8">
        <Trophy className="w-12 h-12 mx-auto mb-3 text-gray-300" />
        <p className="text-gray-500">No activities completed yet</p>
        <p className="text-sm text-gray-400 mt-1">Start playing to track your progress!</p>
      </div>
    );
  }

  // Calculate statistics
  const totalScore = attempts.reduce((sum, a) => sum + a.score, 0);
  const totalMaxScore = attempts.reduce((sum, a) => sum + a.max_score, 0);
  const averagePercentage = totalMaxScore > 0 ? (totalScore / totalMaxScore) * 100 : 0;
  
  // Get recent attempts
  const recentAttempts = [...attempts]
    .sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at))
    .slice(0, 5);

  const getGradeColor = (percentage) => {
    if (percentage >= 90) return 'text-green-600';
    if (percentage >= 80) return 'text-blue-600';
    if (percentage >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 90) return 'bg-green-500';
    if (percentage >= 80) return 'bg-blue-500';
    if (percentage >= 70) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="space-y-6">
      {/* Overall Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl">
          <Trophy className="w-6 h-6 mx-auto mb-2 text-purple-600" />
          <div className="text-2xl font-bold text-purple-900">{attempts.length}</div>
          <div className="text-xs text-purple-600 font-medium">Completed</div>
        </div>
        
        <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl">
          <Target className="w-6 h-6 mx-auto mb-2 text-blue-600" />
          <div className={`text-2xl font-bold ${getGradeColor(averagePercentage)}`}>
            {averagePercentage.toFixed(1)}%
          </div>
          <div className="text-xs text-blue-600 font-medium">Average</div>
        </div>
        
        <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-xl">
          <Zap className="w-6 h-6 mx-auto mb-2 text-green-600" />
          <div className="text-2xl font-bold text-green-900">{totalScore}</div>
          <div className="text-xs text-green-600 font-medium">Total Points</div>
        </div>
      </div>

      {/* Recent Attempts */}
      <div className="space-y-3">
        <h3 className="font-semibold text-gray-900 text-sm">Recent Activities</h3>
        {recentAttempts.map((attempt, index) => {
          const percentage = (attempt.score / attempt.max_score) * 100;
          return (
            <div key={index} className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700 truncate flex-1">
                  {attempt.activity_title}
                </span>
                <span className={`text-sm font-bold ml-2 ${getGradeColor(percentage)}`}>
                  {attempt.score}/{attempt.max_score}
                </span>
              </div>
              <div className="relative">
                <Progress 
                  value={percentage} 
                  className="h-2"
                />
                <style jsx>{`
                  :global(.bg-primary) {
                    ${getProgressColor(percentage)};
                  }
                `}</style>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}