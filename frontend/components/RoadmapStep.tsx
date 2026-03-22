/**
 * RoadmapStep Component
 * Displays a weekly learning plan step with tasks and resources
 */
'use client';

import { useState } from 'react';
import { CheckCircle2, Circle, Clock, ExternalLink, ChevronDown, ChevronRight, BookOpen } from 'lucide-react';
import { RoadmapStep as RoadmapStepType, Task, Resource, ResourceType } from '@/types';

export interface RoadmapStepProps {
  step: RoadmapStepType;
  completedTasks?: number[];
  onTaskComplete?: (taskId: number, completed: boolean) => void;
  isCurrentWeek?: boolean;
}

export default function RoadmapStep({
  step,
  completedTasks = [],
  onTaskComplete,
  isCurrentWeek = false,
}: RoadmapStepProps) {
  const [isExpanded, setIsExpanded] = useState(isCurrentWeek);

  const getResourceIcon = (type: ResourceType) => {
    switch (type) {
      case ResourceType.COURSE:
        return <BookOpen className="h-4 w-4" />;
      case ResourceType.TUTORIAL:
        return <BookOpen className="h-4 w-4" />;
      case ResourceType.DOCUMENTATION:
        return <BookOpen className="h-4 w-4" />;
      case ResourceType.BOOK:
        return <BookOpen className="h-4 w-4" />;
      case ResourceType.PRACTICE:
        return <BookOpen className="h-4 w-4" />;
      case ResourceType.PROJECT:
        return <BookOpen className="h-4 w-4" />;
      default:
        return <BookOpen className="h-4 w-4" />;
    }
  };

  const getResourceColor = (type: ResourceType) => {
    switch (type) {
      case ResourceType.COURSE:
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case ResourceType.TUTORIAL:
        return 'bg-green-50 text-green-700 border-green-200';
      case ResourceType.DOCUMENTATION:
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case ResourceType.BOOK:
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case ResourceType.PRACTICE:
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case ResourceType.PROJECT:
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const completedTaskCount = step.tasks.filter(task => completedTasks.includes(task.id)).length;
  const totalTasks = step.tasks.length;
  const progressPercentage = totalTasks > 0 ? (completedTaskCount / totalTasks) * 100 : 0;
  const totalHours = step.tasks.reduce((sum, task) => sum + task.estimated_hours, 0);

  return (
    <div className={`bg-white rounded-lg border-2 ${
      isCurrentWeek ? 'border-blue-300 shadow-md' : 'border-gray-200'
    }`}>
      {/* Header */}
      <div
        className={`p-4 cursor-pointer ${isCurrentWeek ? 'bg-blue-50' : ''}`}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {isExpanded ? (
              <ChevronDown className="h-5 w-5 text-gray-500" />
            ) : (
              <ChevronRight className="h-5 w-5 text-gray-500" />
            )}
            <div>
              <h3 className={`font-semibold ${isCurrentWeek ? 'text-blue-900' : 'text-gray-900'}`}>
                Week {step.week}: {step.focus_skill}
              </h3>
              <p className="text-sm text-gray-600 mt-1">{step.milestone}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-600">{totalHours}h</span>
            </div>
            <div className="text-right">
              <div className="text-sm font-medium text-gray-900">
                {completedTaskCount}/{totalTasks} tasks
              </div>
              <div className="text-xs text-gray-500">{Math.round(progressPercentage)}% complete</div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-3">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                progressPercentage === 100 ? 'bg-green-600' : 'bg-blue-600'
              }`}
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="p-4 pt-0">
          {/* Tasks */}
          <div className="mb-6">
            <h4 className="font-medium text-gray-900 mb-3">Tasks</h4>
            <div className="space-y-3">
              {step.tasks.map((task) => {
                const isCompleted = completedTasks.includes(task.id);
                return (
                  <div
                    key={task.id}
                    className={`p-3 rounded-lg border ${
                      isCompleted ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => onTaskComplete?.(task.id, !isCompleted)}
                        className="mt-0.5 focus:outline-none"
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                        ) : (
                          <Circle className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        )}
                      </button>
                      <div className="flex-1">
                        <h5 className={`font-medium ${isCompleted ? 'text-green-900 line-through' : 'text-gray-900'}`}>
                          {task.title}
                        </h5>
                        <p className={`text-sm mt-1 ${isCompleted ? 'text-green-700' : 'text-gray-600'}`}>
                          {task.description}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <Clock className="h-3 w-3 text-gray-500" />
                          <span className="text-xs text-gray-500">{task.estimated_hours} hours</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Resources */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Learning Resources</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {step.resources.map((resource, index) => (
                <a
                  key={index}
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`p-3 rounded-lg border hover:shadow-sm transition-shadow ${getResourceColor(resource.type)}`}
                >
                  <div className="flex items-center gap-2">
                    {getResourceIcon(resource.type)}
                    <span className="font-medium text-sm">{resource.title}</span>
                    <ExternalLink className="h-3 w-3 ml-auto" />
                  </div>
                  <div className="text-xs mt-1 capitalize opacity-75">
                    {resource.type.replace('_', ' ')}
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}