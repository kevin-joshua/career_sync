/**
 * RadarChart Component
 * Visualizes skill scores using a radar/spider chart with Recharts
 */
'use client';

import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend } from 'recharts';
import { SkillGap } from '@/types';

export interface RadarChartProps {
  skillGaps: SkillGap[];
  title?: string;
  className?: string;
}

export default function SkillRadarChart({ skillGaps, title = 'Skill Analysis', className = '' }: RadarChartProps) {
  // Transform skill gaps into chart data
  const chartData = skillGaps.map((gap) => ({
    skill: gap.skill.length > 15 ? `${gap.skill.substring(0, 15)}...` : gap.skill,
    userScore: Number(gap.scores.user_score.toFixed(1)),
    targetScore: Number(gap.scores.benchmark_score.toFixed(1)),
    fullSkillName: gap.skill, // Keep full name for tooltips
  }));

  // Custom tick formatter for better readability
  const formatTick = (value: string) => {
    if (value.length > 10) {
      return `${value.substring(0, 10)}...`;
    }
    return value;
  };

  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-6 ${className}`}>
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-sm text-gray-600">
          Compare your current skills (blue) with target requirements (green)
        </p>
      </div>

      {/* Chart */}
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={chartData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <PolarGrid
              gridType="polygon"
              radialLines={true}
              stroke="#e5e7eb"
            />
            <PolarAngleAxis
              dataKey="skill"
              tick={{ fontSize: 12, fill: '#6b7280' }}
              tickFormatter={formatTick}
            />
            <PolarRadiusAxis
              domain={[0, 10]}
              angle={90}
              tick={{ fontSize: 10, fill: '#9ca3af' }}
              tickCount={6}
            />
            <Radar
              name="Your Score"
              dataKey="userScore"
              stroke="#3b82f6"
              fill="#3b82f6"
              fillOpacity={0.1}
              strokeWidth={2}
              dot={{ r: 4, fill: '#3b82f6' }}
            />
            <Radar
              name="Target Score"
              dataKey="targetScore"
              stroke="#10b981"
              fill="#10b981"
              fillOpacity={0.1}
              strokeWidth={2}
              dot={{ r: 4, fill: '#10b981' }}
              strokeDasharray="5 5"
            />
            <Legend
              wrapperStyle={{
                paddingTop: '20px',
                fontSize: '14px',
              }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Summary Statistics */}
      <div className="mt-6 grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">
            {(chartData.reduce((sum, item) => sum + item.userScore, 0) / chartData.length).toFixed(1)}
          </div>
          <div className="text-sm text-gray-600">Average Score</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">
            {(chartData.reduce((sum, item) => sum + item.targetScore, 0) / chartData.length).toFixed(1)}
          </div>
          <div className="text-sm text-gray-600">Target Average</div>
        </div>
      </div>
    </div>
  );
}