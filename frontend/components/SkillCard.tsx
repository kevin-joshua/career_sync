/**
 * SkillCard Component
 * Displays individual skill information with scores and gap analysis
 */
'use client';

import { TrendingUp, TrendingDown, Minus, CheckCircle2, AlertTriangle } from 'lucide-react';
import { SkillGap, SkillLevel } from '@/types';

export interface SkillCardProps {
  skillGap: SkillGap;
  showDetails?: boolean;
}

export default function SkillCard({ skillGap, showDetails = true }: SkillCardProps) {
  const { skill, scores, gap, level } = skillGap;
  const { user_score, benchmark_score } = scores;

  const getGapIcon = (level: SkillLevel) => {
    switch (level) {
      case SkillLevel.STRONG:
        return <CheckCircle2 className="h-5 w-5 text-green-600" />;
      case SkillLevel.MODERATE:
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      case SkillLevel.WEAK:
        return <TrendingDown className="h-5 w-5 text-red-600" />;
      default:
        return <Minus className="h-5 w-5 text-gray-400" />;
    }
  };

  const getGapColor = (level: SkillLevel) => {
    switch (level) {
      case SkillLevel.STRONG:
        return 'border-green-200 bg-green-50';
      case SkillLevel.MODERATE:
        return 'border-yellow-200 bg-yellow-50';
      case SkillLevel.WEAK:
        return 'border-red-200 bg-red-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  const getLevelText = (level: SkillLevel) => {
    switch (level) {
      case SkillLevel.STRONG:
        return 'Strong';
      case SkillLevel.MODERATE:
        return 'Needs Development';
      case SkillLevel.WEAK:
        return 'Critical Gap';
      default:
        return 'Unknown';
    }
  };

  const getScorePercentage = (score: number) => Math.round((score / 10) * 100);

  return (
    <div className={`bg-white rounded-lg border-2 p-4 ${getGapColor(level)}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            {getGapIcon(level)}
            <h3 className="font-medium text-gray-900">{skill}</h3>
          </div>
          <p className={`text-sm mt-1 ${
            level === SkillLevel.STRONG ? 'text-green-700' :
            level === SkillLevel.MODERATE ? 'text-yellow-700' : 'text-red-700'
          }`}>
            {getLevelText(level)}
          </p>
        </div>
        {gap > 0 && (
          <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full">
            -{gap.toFixed(1)}
          </span>
        )}
      </div>

      {showDetails && (
        <>
          {/* Score Bars */}
          <div className="space-y-3 mb-4">
            {/* User Score */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-medium text-gray-600">Your Score</span>
                <span className="text-xs text-gray-900">{user_score.toFixed(1)}/10</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${getScorePercentage(user_score)}%` }}
                />
              </div>
            </div>

            {/* Target Score */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-medium text-gray-600">Target Score</span>
                <span className="text-xs text-gray-900">{benchmark_score.toFixed(1)}/10</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${getScorePercentage(benchmark_score)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Progress Indicator */}
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-500">
              {getScorePercentage(user_score)}% of target achieved
            </span>
            {level === SkillLevel.STRONG ? (
              <TrendingUp className="h-4 w-4 text-green-600" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-600" />
            )}
          </div>
        </>
      )}
    </div>
  );
}