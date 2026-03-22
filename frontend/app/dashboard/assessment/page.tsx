/**
 * Assessment Page - Skill Test Interface
 * Dynamic question rendering with different question types
 */
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { ArrowLeft, ArrowRight, CheckCircle, Clock, Brain } from 'lucide-react';
import Navigation from '@/components/Navigation';
import { api } from '@/lib/api';
import { Question, QuestionType, Answer } from '@/types';

export default function AssessmentPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [selectedCareer, setSelectedCareer] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load selected career and fetch questions on mount
  useEffect(() => {
    const career = localStorage.getItem('selectedCareer');
    if (!career) {
      router.push('/dashboard');
      return;
    }

    setSelectedCareer(career);
    fetchQuestions(career);
  }, [router]);

  const fetchQuestions = async (careerRole: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await api.generateQuestions(careerRole);
      setQuestions(response.questions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load questions');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswerChange = (value: string) => {
    setCurrentAnswer(value);
  };

  const handleNext = () => {
    if (!currentAnswer.trim()) return;

    // Save current answer
    const newAnswer: Answer = {
      question_id: questions[currentQuestionIndex].id,
      answer: currentAnswer,
    };

    const updatedAnswers = [...answers];
    const existingIndex = updatedAnswers.findIndex(a => a.question_id === newAnswer.question_id);

    if (existingIndex >= 0) {
      updatedAnswers[existingIndex] = newAnswer;
    } else {
      updatedAnswers.push(newAnswer);
    }

    setAnswers(updatedAnswers);

    // Move to next question or submit
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      // Load existing answer if going back
      const nextQuestionId = questions[currentQuestionIndex + 1].id;
      const existingAnswer = updatedAnswers.find(a => a.question_id === nextQuestionId);
      setCurrentAnswer(existingAnswer?.answer || '');
    } else {
      submitAssessment(updatedAnswers);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
      // Load existing answer
      const prevQuestionId = questions[currentQuestionIndex - 1].id;
      const existingAnswer = answers.find(a => a.question_id === prevQuestionId);
      setCurrentAnswer(existingAnswer?.answer || '');
    }
  };

  const submitAssessment = async (finalAnswers: Answer[]) => {
    if (!selectedCareer) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await api.submitAssessment(selectedCareer, finalAnswers);

      // Store assessment result for analysis page
      localStorage.setItem('assessmentResult', JSON.stringify(response));

      // Navigate to analysis page
      router.push('/dashboard/analysis');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit assessment');
      setIsSubmitting(false);
    }
  };

  if (status === 'loading' || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Brain className="h-12 w-12 text-blue-600 animate-pulse mx-auto mb-4" />
            <p className="text-gray-600">
              {isLoading ? 'Generating personalized questions...' : 'Loading...'}
            </p>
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
        <div className="max-w-2xl mx-auto px-4 py-12">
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

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-2xl mx-auto px-4 py-12">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
            <p className="text-yellow-600 mb-4">No questions available for this career path.</p>
            <button
              onClick={() => router.push('/dashboard')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
            >
              Choose Different Career
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <button
              onClick={() => router.push('/dashboard')}
              className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <ArrowLeft className="h-5 w-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {selectedCareer} Assessment
              </h1>
              <p className="text-gray-600">
                Question {currentQuestionIndex + 1} of {questions.length}
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-6">
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-blue-600">
                  {currentQuestionIndex + 1}
                </span>
              </div>
              <span className="text-sm text-gray-500">
                Assessing: {currentQuestion.skill}
              </span>
            </div>

            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              {currentQuestion.question}
            </h2>
          </div>

          {/* Answer Input */}
          <div className="mb-8">
            {currentQuestion.type === QuestionType.MCQ && currentQuestion.options ? (
              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => (
                  <label
                    key={index}
                    className="flex items-center p-4 bg-gray-50 hover:bg-gray-100 rounded-lg cursor-pointer border-2 border-transparent hover:border-blue-200 transition-colors"
                  >
                    <input
                      type="radio"
                      name="answer"
                      value={option}
                      checked={currentAnswer === option}
                      onChange={(e) => handleAnswerChange(e.target.value)}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="ml-3 text-gray-900">{option}</span>
                  </label>
                ))}
              </div>
            ) : currentQuestion.type === QuestionType.RATING ? (
              <div className="space-y-4">
                <div className="text-sm text-gray-600 mb-2">
                  Rate your skill level (1 = Beginner, 10 = Expert)
                </div>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => handleAnswerChange(rating.toString())}
                      className={`w-10 h-10 rounded-full border-2 transition-colors ${
                        currentAnswer === rating.toString()
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'border-gray-300 hover:border-blue-400 text-gray-700'
                      }`}
                    >
                      {rating}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Beginner</span>
                  <span>Expert</span>
                </div>
              </div>
            ) : (
              <textarea
                value={currentAnswer}
                onChange={(e) => handleAnswerChange(e.target.value)}
                placeholder="Share your experience, projects, or knowledge in this area..."
                className="w-full h-32 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
            )}
          </div>

          {/* Navigation */}
          <div className="flex justify-between">
            <button
              onClick={handlePrevious}
              disabled={currentQuestionIndex === 0}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </button>

            <button
              onClick={handleNext}
              disabled={!currentAnswer.trim() || isSubmitting}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white px-6 py-2 rounded-lg font-medium transition-colors"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Submitting...
                </>
              ) : currentQuestionIndex === questions.length - 1 ? (
                <>
                  Complete Assessment
                  <CheckCircle className="h-4 w-4" />
                </>
              ) : (
                <>
                  Next
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Time Estimate */}
        <div className="text-center text-sm text-gray-500">
          <div className="flex items-center justify-center gap-1">
            <Clock className="h-4 w-4" />
            <span>Estimated {Math.max(1, questions.length - currentQuestionIndex - 1)} minutes remaining</span>
          </div>
        </div>
      </main>
    </div>
  );
}