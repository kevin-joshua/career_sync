/**
 * Analysis Page - Results with Radar Chart and Gap Analysis
 * Shows assessment results, skill visualization, and AI insights
 */
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { ArrowRight, TrendingUp, Brain, Target, Star, AlertCircle } from 'lucide-react';
import Navigation from '@/components/Navigation';
import { RadarChart, SkillCard } from '@/components';
import { api } from '@/lib/api';
import { AssessmentResponse } from '@/types';

export default function AnalysisPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [assessmentResult, setAssessmentResult] = useState<AssessmentResponse | null>(null);
  const [isGeneratingRoadmap, setIsGeneratingRoadmap] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const storedResult = localStorage.getItem('assessmentResult');
    if (storedResult) {
      try {
        setAssessmentResult(JSON.parse(storedResult));
      } catch (err) {
        setError('Failed to load assessment results');
        router.push('/dashboard');
      }
    } else {
      router.push('/dashboard');
    }
  }, [router]);

  const generateRoadmap = async () => {
    if (!assessmentResult) return;

    setIsGeneratingRoadmap(true);
    setError(null);

    try {
      const roadmapResponse = await api.generateRoadmap(assessmentResult.id);

      // Store roadmap for roadmap page
      localStorage.setItem('currentRoadmap', JSON.stringify(roadmapResponse));

      // Navigate to roadmap page
      router.push('/dashboard/roadmap');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate roadmap');
      setIsGeneratingRoadmap(false);
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="h-8 w-8 rounded-full bg-blue-600 animate-pulse mx-auto mb-4" />
            <p className="text-gray-600">Loading analysis...</p>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    router.push('/login');
    return null;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-4" />
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={() => router.push('/dashboard')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!assessmentResult) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Brain className="h-12 w-12 text-blue-600 animate-pulse mx-auto mb-4" />
            <p className="text-gray-600">Loading your results...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Brain className="h-8 w-8 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900">Your Assessment Results</h1>
          </div>
          <p className="text-xl text-gray-600">
            Here&apos;s your skill analysis for <span className="font-semibold text-blue-600">{assessmentResult.career_role}</span>
          </p>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Target className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {Math.round(assessmentResult.readiness_score)}%
                </p>
                <p className="text-sm text-gray-600">Readiness Score</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {assessmentResult.gap_analysis.filter(g => g.level === 'strong').length}
                </p>
                <p className="text-sm text-gray-600">Strong Skills</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-orange-100 rounded-lg">
                <Star className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {assessmentResult.gap_analysis.filter(g => g.level !== 'strong').length}
                </p>
                <p className="text-sm text-gray-600">Growth Areas</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Radar Chart */}
          <div>
            <RadarChart
              skillGaps={assessmentResult.gap_analysis}
              title="Skill Profile Overview"
            />
          </div>

          {/* AI Insights */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Brain className="h-5 w-5 text-blue-600" />
              AI Insights
            </h3>

            <div className="space-y-6">
              {/* Main Insight */}
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Assessment Summary</h4>
                <p className="text-gray-700 text-sm leading-relaxed">
                  {assessmentResult.ai_insights.insight}
                </p>
              </div>

              {/* Strengths */}
              <div>
                <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-1">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  Your Strengths
                </h4>
                <p className="text-gray-700 text-sm leading-relaxed">
                  {assessmentResult.ai_insights.strengths_summary}
                </p>
              </div>

              {/* Focus Areas */}
              <div>
                <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-1">
                  <Target className="h-4 w-4 text-orange-600" />
                  Priority Focus Areas
                </h4>
                <ul className="space-y-1">
                  {assessmentResult.ai_insights.focus_areas.map((area, index) => (
                    <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                      <span className="text-orange-600 mt-1">•</span>
                      {area}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Skill Breakdown */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Detailed Skill Analysis</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {assessmentResult.gap_analysis.map((skillGap, index) => (
              <SkillCard key={index} skillGap={skillGap} showDetails={true} />
            ))}
          </div>
        </div>

        {/* Generate Roadmap CTA */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg p-8 text-center text-white">
          <h2 className="text-2xl font-bold mb-2">Ready for Your Learning Journey?</h2>
          <p className="text-blue-100 mb-6">
            Generate a personalized 8-week roadmap based on your assessment results.
            Get specific tasks, resources, and milestones to reach your career goals.
          </p>

          <button
            onClick={generateRoadmap}
            disabled={isGeneratingRoadmap}
            className="inline-flex items-center gap-2 bg-white hover:bg-gray-100 text-blue-600 px-8 py-3 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGeneratingRoadmap ? (
              <>
                <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                Generating Your Roadmap...
              </>
            ) : (
              <>
                Generate Learning Roadmap
                <ArrowRight className="h-5 w-5" />
              </>
            )}
          </button>

          <div className="mt-4 text-sm text-blue-100">
            ⚡ Powered by AI • 📚 Curated Resources • 🎯 Personalized Tasks
          </div>
        </div>
      </main>
    </div>
  );
}