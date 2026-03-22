/**
 * Landing Page - CareerSync AI
 * Main entry point with hero section and authentication
 */
'use client';

import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Brain, Target, TrendingUp, Users, Star, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import Navigation from '@/components/Navigation';

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Redirect authenticated users to dashboard
  useEffect(() => {
    if (status === 'authenticated') {
      router.push('/dashboard');
    }
  }, [status, router]);

  const features = [
    {
      icon: <Brain className="h-6 w-6 text-blue-600" />,
      title: 'AI-Powered Assessment',
      description: 'Get personalized skill evaluations using advanced AI technology that understands your unique profile.',
    },
    {
      icon: <Target className="h-6 w-6 text-green-600" />,
      title: 'Personalized Roadmaps',
      description: '8-week learning plans tailored to your goals with specific tasks and curated resources.',
    },
    {
      icon: <TrendingUp className="h-6 w-6 text-purple-600" />,
      title: 'Progress Tracking',
      description: 'Monitor your advancement with detailed analytics and milestone achievements.',
    },
  ];

  const testimonials = [
    {
      name: 'Sarah Chen',
      role: 'Frontend Developer',
      content: 'CareerSync helped me identify my skill gaps and provided a clear path to senior level. Landed my dream job in 8 weeks!',
      rating: 5,
    },
    {
      name: 'Michael Rodriguez',
      role: 'Data Scientist',
      content: 'The AI assessment was incredibly accurate. The roadmap focused on exactly what I needed to learn for my transition.',
      rating: 5,
    },
    {
      name: 'Emily Johnson',
      role: 'Product Manager',
      content: 'Finally, a platform that understands my career goals. The personalized approach made all the difference.',
      rating: 5,
    },
  ];

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Brain className="h-12 w-12 text-blue-600 animate-pulse mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-6">
              <Brain className="h-12 w-12 text-blue-600" />
              <h1 className="text-5xl font-bold text-gray-900">CareerSync AI</h1>
            </div>
            <p className="text-2xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Transform your career with AI-powered skill assessments and personalized learning roadmaps
            </p>
            <p className="text-lg text-gray-500 mb-12 max-w-2xl mx-auto">
              Discover your strengths, identify growth areas, and get a step-by-step plan to reach your career goals.
              Join thousands of professionals who&apos;ve accelerated their careers with CareerSync.
            </p>

            <div className="flex items-center justify-center gap-4">
              <Link
                href="/register"
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg text-lg font-semibold transition-colors flex items-center gap-2"
              >
                Start Your Assessment
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/login"
                className="border border-blue-600 text-blue-600 hover:bg-blue-50 px-8 py-4 rounded-lg text-lg font-semibold transition-colors"
              >
                Sign In
              </Link>
            </div>

            {/* Social Proof */}
            <div className="mt-12 flex items-center justify-center gap-8 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span>10,000+ professionals</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-yellow-500" />
                <span>4.9/5 average rating</span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                <span>85% career advancement</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose CareerSync AI?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Our platform combines cutting-edge AI with career expertise to deliver personalized growth experiences.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-gray-50 rounded-lg p-8 text-center hover:shadow-md transition-shadow"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 bg-white rounded-lg mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Three simple steps to transform your career trajectory
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '1',
                title: 'Take Assessment',
                description: 'Complete our AI-powered skill assessment tailored to your target role.',
                color: 'bg-blue-600',
              },
              {
                step: '2',
                title: 'Get Analysis',
                description: 'Receive detailed insights about your strengths and areas for growth.',
                color: 'bg-green-600',
              },
              {
                step: '3',
                title: 'Follow Roadmap',
                description: 'Execute your personalized 8-week learning plan with curated resources.',
                color: 'bg-purple-600',
              },
            ].map((item, index) => (
              <div key={index} className="text-center">
                <div className={`inline-flex items-center justify-center w-12 h-12 ${item.color} text-white rounded-full text-xl font-bold mb-4`}>
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {item.title}
                </h3>
                <p className="text-gray-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Success Stories
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              See how CareerSync AI has helped professionals advance their careers
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-gray-50 rounded-lg p-6">
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 text-yellow-500 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 mb-4 italic">
                  &quot;{testimonial.content}&quot;
                </p>
                <div>
                  <p className="font-semibold text-gray-900">{testimonial.name}</p>
                  <p className="text-sm text-gray-600">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Accelerate Your Career?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of professionals who have transformed their careers with CareerSync AI.
            Start your personalized assessment today.
          </p>

          <div className="flex items-center justify-center gap-4">
            <Link
              href="/register"
              className="bg-white hover:bg-gray-100 text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold transition-colors flex items-center gap-2"
            >
              Get Started Free
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>

          <p className="text-sm text-blue-200 mt-4">
            No credit card required • 5-minute setup • Immediate results
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center mb-8">
            <Brain className="h-8 w-8 text-blue-400" />
            <span className="ml-2 text-xl font-bold">CareerSync AI</span>
          </div>

          <div className="text-center text-gray-400">
            <p>&copy; 2026 CareerSync AI. All rights reserved.</p>
            <div className="flex items-center justify-center gap-6 mt-4">
              <a href="#" className="hover:text-blue-400 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-blue-400 transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-blue-400 transition-colors">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}