/**
 * TypeScript interfaces for assessment-related operations
 * Based on backend Pydantic schemas
 */

export enum QuestionType {
  MCQ = "mcq",
  SHORT_ANSWER = "short_answer",
  RATING = "rating"
}

export enum SkillLevel {
  STRONG = "strong",
  MODERATE = "moderate",
  WEAK = "weak"
}

export interface Question {
  id: number;
  skill: string;
  question: string;
  type: QuestionType;
  options?: string[];
  correct_answer?: string;
}

export interface Answer {
  question_id: number;
  answer: string;
}

export interface QuestionGenerationRequest {
  career_role: string;
}

export interface QuestionsResponse {
  questions: Question[];
  total_questions: number;
}

export interface AnswerSubmissionRequest {
  career_role: string;
  answers: Answer[];
}

export interface SkillScore {
  skill: string;
  user_score: number;
  benchmark_score: number;
  gap: number;
}

export interface SkillGap {
  skill: string;
  scores: SkillScore;
  gap: number;
  level: SkillLevel;
}

export interface AIInsight {
  insight: string;
  strengths_summary: string;
  focus_areas: string[];
}

export interface AssessmentResponse {
  id: string;
  career_role: string;
  skill_scores: Record<string, number>;
  gap_analysis: SkillGap[];
  readiness_score: number;
  ai_insights: AIInsight;
  created_at: string;
}