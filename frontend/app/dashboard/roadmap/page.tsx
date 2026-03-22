/**
 * Roadmap Page - 8-Week Learning Plan Management
 * Displays personalized roadmap with task tracking
 */
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Calendar, CheckCircle, Clock, BookOpen, Target, TrendingUp, RotateCcw } from 'lucide-react';
import Navigation from '@/components/Navigation';
import { RoadmapStep } from '@/components';
import { api } from '@/lib/api';
import { RoadmapResponse, TaskCompletion } from '@/types';

export default function RoadmapPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [roadmap, setRoadmap] = useState<RoadmapResponse | null>(null);
  const [completedTasks, setCompletedTasks] = useState<number[]>([]);
  const [currentWeek, setCurrentWeek] = useState(1);
  const [isUpdatingProgress, setIsUpdatingProgress] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const storedRoadmap = localStorage.getItem('currentRoadmap');
    if (storedRoadmap) {
      try {
        const roadmapData = JSON.parse(storedRoadmap);
        setRoadmap(roadmapData);
        // Calculate current week based on creation date or saved progress
        const createdDate = new Date(roadmapData.created_at);
        const weeksSinceCreation = Math.floor(
          (Date.now() - createdDate.getTime()) / (7 * 24 * 60 * 60 * 1000)
        );
        setCurrentWeek(Math.min(Math.max(1, weeksSinceCreation + 1), 8));
      } catch (err) {
        setError('Failed to load roadmap');
        router.push('/dashboard');
      }
    } else {
      router.push('/dashboard');
    }
  }, [router]);

  const handleTaskComplete = async (taskId: number, completed: boolean) => {
    if (!roadmap) return;

    const updatedCompletedTasks = completed
      ? [...completedTasks, taskId]
      : completedTasks.filter(id => id !== taskId);

    setCompletedTasks(updatedCompletedTasks);

    // Optimistically update UI, then sync with backend
    setIsUpdatingProgress(true);

    try {
      const taskCompletions: TaskCompletion[] = updatedCompletedTasks.map(id => ({
        task_id: id,
        completed: true,
        completed_at: new Date().toISOString(),
      }));

      await api.updateProgress(roadmap.id, taskCompletions);
    } catch (err) {
      // Revert optimistic update on error
      setCompletedTasks(completedTasks);
      setError('Failed to update progress');
    } finally {
      setIsUpdatingProgress(false);
    }
  };

  const calculateProgress = () => {
    if (!roadmap) return { completed: 0, total: 0, percentage: 0 };

    const totalTasks = roadmap.steps.reduce((sum, step) => sum + step.tasks.length, 0);
    const completedCount = completedTasks.length;

    return {
      completed: completedCount,
      total: totalTasks,
      percentage: totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0,
    };
  };

  const getTotalEstimatedHours = () => {
    if (!roadmap) return 0;
    return roadmap.steps.reduce(
      (sum, step) => sum + step.tasks.reduce((stepSum, task) => stepSum + task.estimated_hours, 0),
      0
    );
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="h-8 w-8 rounded-full bg-blue-600 animate-pulse mx-auto mb-4" />
            <p className="text-gray-600">Loading roadmap...</p>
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

  if (!roadmap) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <BookOpen className="h-12 w-12 text-blue-600 animate-pulse mx-auto mb-4" />
            <p className="text-gray-600">Loading your learning plan...</p>
          </div>
        </div>
      </div>
    );
  }

  const progress = calculateProgress();
  const totalHours = getTotalEstimatedHours();

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Your Learning Roadmap
              </h1>
              <p className="text-gray-600 mt-1">
                8-week personalized plan for <span className="font-medium text-blue-600">{roadmap.career_role}</span>
              </p>
            </div>
            <button
              onClick={() => router.push('/dashboard/analysis')}
              className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              View Analysis
            </button>
          </div>

          {/* Progress Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Target className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-lg font-bold text-gray-900">{progress.percentage}%</p>
                  <p className="text-xs text-gray-600">Complete</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-lg font-bold text-gray-900">
                    {progress.completed}/{progress.total}
                  </p>
                  <p className="text-xs text-gray-600">Tasks</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Calendar className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-lg font-bold text-gray-900">Week {currentWeek}</p>
                  <p className="text-xs text-gray-600">Current</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Clock className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-lg font-bold text-gray-900">{totalHours}h</p>
                  <p className="text-xs text-gray-600">Total</p>
                </div>
              </div>
            </div>
          </div>

          {/* Overall Progress Bar */}
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-medium text-gray-900">Overall Progress</h3>
              <span className="text-sm text-gray-600">
                {progress.completed} of {progress.total} tasks completed
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-blue-500 to-green-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${progress.percentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Roadmap Steps */}
        <div className="space-y-6">
          {roadmap.steps.map((step) => (
            <RoadmapStep
              key={step.week}
              step={step}
              completedTasks={completedTasks}
              onTaskComplete={handleTaskComplete}
              isCurrentWeek={step.week === currentWeek}
            />
          ))}
        </div>

        {/* Completion Call to Action */}
        {progress.percentage === 100 && (
          <div className="mt-8 bg-gradient-to-r from-green-500 to-blue-600 rounded-lg p-8 text-center text-white">
            <div className="flex items-center justify-center gap-2 mb-4">
              <CheckCircle className="h-8 w-8" />
              <h2 className="text-2xl font-bold">Congratulations! 🎉</h2>
            </div>
            <p className="text-green-100 mb-6">
              You&apos;ve completed your learning roadmap for {roadmap.career_role}!
              You&apos;re now ready to take on new challenges and advance your career.
            </p>
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => router.push('/dashboard')}
                className="bg-white hover:bg-gray-100 text-green-600 px-6 py-3 rounded-lg font-medium transition-colors"
              >
                Explore New Paths
              </button>
              <button className="border border-white hover:bg-white hover:text-green-600 text-white px-6 py-3 rounded-lg font-medium transition-colors">
                Download Certificate
              </button>
            </div>
          </div>
        )}

        {/* Next Steps */}
        {progress.percentage < 100 && (
          <div className="mt-8 bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              Keep Going! Next Steps
            </h3>
            <div className="text-sm text-gray-600">
              <p className="mb-2">
                Focus on Week {currentWeek} tasks to stay on track with your learning goals.
              </p>
              <p>
                Remember: Consistency is key. Try to spend at least 30 minutes daily on your roadmap activities.
              </p>
            </div>
          </div>
        )}

        {/* Progress Update Status */}
        {isUpdatingProgress && (
          <div className="fixed bottom-4 right-4 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Updating progress...
          </div>
        )}
      </main>
    </div>
  );
}