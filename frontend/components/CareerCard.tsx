/**
 * CareerCard Component
 * Displays career role options with descriptions and skill previews
 */
'use client';

import { ChevronRight, Users, TrendingUp } from 'lucide-react';

export interface CareerCardProps {
  id: string;
  title: string;
  description: string;
  skills: string[];
  industry: string;
  demandLevel: 'high' | 'medium' | 'low';
  onSelect: (careerRole: string) => void;
}

export default function CareerCard({
  id,
  title,
  description,
  skills,
  industry,
  demandLevel,
  onSelect,
}: CareerCardProps) {
  const getDemandColor = (level: string) => {
    switch (level) {
      case 'high': return 'text-green-600 bg-green-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'low': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getDemandIcon = (level: string) => {
    switch (level) {
      case 'high': return <TrendingUp className="h-4 w-4" />;
      case 'medium': return <Users className="h-4 w-4" />;
      case 'low': return <Users className="h-4 w-4" />;
      default: return <Users className="h-4 w-4" />;
    }
  };

  return (
    <div
      className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md hover:border-blue-300 transition-all duration-200 cursor-pointer group"
      onClick={() => onSelect(title)}
    >
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
              {title}
            </h3>
            <p className="text-sm text-gray-500 mt-1">{industry}</p>
          </div>
          <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
        </div>

        {/* Description */}
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {description}
        </p>

        {/* Skills Preview */}
        <div className="mb-4">
          <div className="flex flex-wrap gap-2">
            {skills.slice(0, 3).map((skill, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700"
              >
                {skill}
              </span>
            ))}
            {skills.length > 3 && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-50 text-gray-500">
                +{skills.length - 3} more
              </span>
            )}
          </div>
        </div>

        {/* Demand Level */}
        <div className="flex items-center justify-between">
          <div className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getDemandColor(demandLevel)}`}>
            {getDemandIcon(demandLevel)}
            <span className="ml-1 capitalize">{demandLevel} Demand</span>
          </div>
          <span className="text-xs text-gray-500">Click to assess</span>
        </div>
      </div>
    </div>
  );
}