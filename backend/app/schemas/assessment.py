"""
Pydantic schemas for assessment-related operations.
Defines request/response models for question generation, answer submission, and assessment results.
"""
from typing import List, Optional, Dict, Any
from enum import Enum

from pydantic import BaseModel, Field


class QuestionType(str, Enum):
    """Types of assessment questions."""
    MCQ = "mcq"
    SHORT_ANSWER = "short_answer"
    RATING = "rating"


class SkillLevel(str, Enum):
    """Skill gap levels based on performance."""
    STRONG = "strong"
    MODERATE = "moderate"
    WEAK = "weak"


class QuestionGenerationRequest(BaseModel):
    """Request to generate assessment questions for a specific career role."""
    career_role: str = Field(..., description="Career role for question generation")


class Question(BaseModel):
    """Assessment question with optional choices and correct answer."""
    id: int = Field(..., description="Question ID")
    skill: str = Field(..., description="Skill being assessed")
    question: str = Field(..., description="Question text")
    type: QuestionType = Field(..., description="Question type")
    options: Optional[List[str]] = Field(None, description="Multiple choice options (for MCQ)")
    correct_answer: Optional[str] = Field(None, description="Correct answer (for MCQ)")


class Answer(BaseModel):
    """User's answer to a question."""
    question_id: int = Field(..., description="Question ID")
    answer: str = Field(..., description="User's answer")


class AnswerSubmissionRequest(BaseModel):
    """Request to submit assessment answers."""
    career_role: str = Field(..., description="Career role being assessed")
    answers: List[Answer] = Field(..., description="List of user answers")


class SkillScore(BaseModel):
    """Score for a specific skill."""
    skill: str = Field(..., description="Skill name")
    user_score: float = Field(..., description="User's score (0-10)")
    benchmark_score: float = Field(..., description="Target score for the role (0-10)")
    gap: float = Field(..., description="Skill gap (benchmark - user, minimum 0)")


class SkillGap(BaseModel):
    """Skill gap analysis result."""
    skill: str = Field(..., description="Skill name")
    scores: SkillScore = Field(..., description="Detailed scores")
    gap: float = Field(..., description="Skill gap value")
    level: SkillLevel = Field(..., description="Gap severity level")


class AIInsight(BaseModel):
    """AI-generated insight about skill gaps."""
    insight: str = Field(..., description="Insight text")
    strengths_summary: str = Field(..., description="Summary of user's strengths")
    focus_areas: List[str] = Field(..., description="Top 3 areas to focus on")


class AssessmentResponse(BaseModel):
    """Complete assessment result."""
    id: str = Field(..., description="Assessment ID")
    career_role: str = Field(..., description="Career role assessed")
    skill_scores: Dict[str, float] = Field(..., description="User scores by skill")
    gap_analysis: List[SkillGap] = Field(..., description="Detailed skill gap analysis")
    readiness_score: float = Field(..., description="Overall readiness score (0-100)")
    ai_insights: AIInsight = Field(..., description="AI-generated insights and recommendations")
    created_at: str = Field(..., description="Assessment creation timestamp")


class QuestionsResponse(BaseModel):
    """Response containing generated questions."""
    questions: List[Question] = Field(..., description="List of assessment questions")
    total_questions: int = Field(..., description="Total number of questions")