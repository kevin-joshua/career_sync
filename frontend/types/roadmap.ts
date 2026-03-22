/**
 * TypeScript interfaces for roadmap-related operations
 * Based on backend Pydantic schemas
 */

export enum ResourceType {
  COURSE = "course",
  TUTORIAL = "tutorial",
  DOCUMENTATION = "documentation",
  BOOK = "book",
  PRACTICE = "practice",
  PROJECT = "project"
}

export interface Resource {
  title: string;
  url: string;
  type: ResourceType;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  estimated_hours: number;
}

export interface RoadmapStep {
  week: number;
  focus_skill: string;
  tasks: Task[];
  resources: Resource[];
  milestone: string;
}

export interface RoadmapGenerationRequest {
  assessment_id: string;
}

export interface RoadmapResponse {
  id: string;
  assessment_id: string;
  career_role: string;
  readiness_score: number;
  steps: RoadmapStep[];
  total_weeks: number;
  created_at: string;
  updated_at: string;
}

export interface TaskCompletion {
  task_id: number;
  completed: boolean;
  completed_at?: string;
}

export interface UpdateProgressRequest {
  roadmap_id: string;
  completed_tasks: TaskCompletion[];
}

export interface ProgressStats {
  total_tasks: number;
  completed_tasks: number;
  completion_percentage: number;
  updated_readiness_score: number;
}

export interface ProgressResponse {
  roadmap_id: string;
  progress_stats: ProgressStats;
  current_week: number;
  next_milestone?: string;
  updated_at: string;
}

export interface RoadmapListResponse {
  roadmaps: RoadmapResponse[];
  total_roadmaps: number;
}