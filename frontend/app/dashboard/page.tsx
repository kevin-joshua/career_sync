/**
 * Dashboard Page - Career Goal Selection
 * Displays available career roles and allows user to select for assessment
 */
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { ArrowRight, Target, Brain, TrendingUp } from 'lucide-react';
import Navigation from '@/components/Navigation';
import { CareerCard } from '@/components';

// Sample career roles data - would come from API in production
const careerRoles = [
  {
    id: 'frontend-developer',
    title: 'Frontend Developer',
    description: 'Build engaging user interfaces with modern JavaScript frameworks like React, Vue, or Angular.',
    skills: ['JavaScript', 'React', 'CSS', 'HTML', 'TypeScript'],
    industry: 'Technology',
    demandLevel: 'high' as const,
  },
  {
    id: 'backend-developer',
    title: 'Backend Developer',
    description: 'Design and implement server-side logic, databases, and APIs that power applications.',
    skills: ['Python', 'Node.js', 'SQL', 'API Design', 'Docker'],
    industry: 'Technology',
    demandLevel: 'high' as const,
  },
  {
    id: 'full-stack-developer',
    title: 'Full-Stack Developer',
    description: 'Work on both frontend and backend systems to deliver complete web solutions.',
    skills: ['JavaScript', 'React', 'Node.js', 'Databases', 'DevOps'],
    industry: 'Technology',
    demandLevel: 'high' as const,
  },
  {
    id: 'data-scientist',
    title: 'Data Scientist',
    description: 'Analyze complex data to extract insights and build predictive models for business decisions.',
    skills: ['Python', 'Machine Learning', 'Statistics', 'SQL', 'Data Visualization'],
    industry: 'Data & Analytics',
    demandLevel: 'high' as const,
  },
  {
    id: 'product-manager',
    title: 'Product Manager',
    description: 'Drive product strategy and work with cross-functional teams to deliver user-centered solutions.',
    skills: ['Strategy', 'User Research', 'Analytics', 'Communication', 'Agile'],
    industry: 'Product',
    demandLevel: 'medium' as const,
  },
  {
    id: 'ux-designer',
    title: 'UX Designer',
    description: 'Create intuitive and engaging user experiences through research, design, and testing.',
    skills: ['Design Thinking', 'Prototyping', 'User Research', 'Figma', 'Usability Testing'],
    industry: 'Design',
    demandLevel: 'medium' as const,
  },
];

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [selectedCareer, setSelectedCareer] = useState<string | null>(null);

  const handleCareerSelect = (careerRole: string) => {
    setSelectedCareer(careerRole);
    // Store the selected career in localStorage for the assessment
    localStorage.setItem('selectedCareer', careerRole);
    // Navigate to assessment page
    router.push('/dashboard/assessment');
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="h-8 w-8 rounded-full bg-blue-600 animate-pulse mx-auto mb-4" />
            <p className="text-gray-600">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    router.push('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Target className="h-8 w-8 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900">Choose Your Career Goal</h1>
          </div>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Select a career path to get started with your personalized skill assessment.
            We&apos;ll analyze your current abilities and create a tailored learning roadmap.
          </p>
        </div>

        {/* Welcome Message */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mb-8">
          <div className="flex items-start gap-4">
            <Brain className="h-8 w-8 text-blue-600 mt-1" />
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-2">
                Welcome back, {session?.user?.name || 'there'}! 👋
              </h2>
              <p className="text-gray-700">
                Ready to take the next step in your career? Choose a role below to begin your
                AI-powered assessment and discover your personalized learning path.
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Brain className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">15+</p>
                <p className="text-sm text-gray-600">Assessment Questions</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">8 Weeks</p>
                <p className="text-sm text-gray-600">Learning Roadmap</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Target className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">100%</p>
                <p className="text-sm text-gray-600">Personalized</p>
              </div>
            </div>
          </div>
        </div>

        {/* Career Roles Grid */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Available Career Paths</h2>
            <p className="text-sm text-gray-600">Click any role to start your assessment</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {careerRoles.map((role) => (
              <CareerCard
                key={role.id}
                {...role}
                onSelect={handleCareerSelect}
              />
            ))}
          </div>
        </div>

        {/* Call to Action */}
        <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Can&apos;t find your role?
          </h3>
          <p className="text-gray-600 mb-4">
            We&apos;re constantly adding new career paths. Start with a similar role or contact us for custom assessments.
          </p>
          <button className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors">
            Contact Support
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </main>
    </div>
  );
}