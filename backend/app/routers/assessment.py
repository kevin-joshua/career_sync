"""
Assessment router for handling question generation and answer submission.
Provides endpoints for AI-powered skill assessments.
"""
from datetime import datetime
from typing import Dict, Any, List

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.auth import get_current_user, get_user_id_from_payload
from app.core.supabase import get_supabase_client
from app.schemas.assessment import (
    QuestionGenerationRequest,
    QuestionsResponse,
    AnswerSubmissionRequest,
    AssessmentResponse,
    QuestionType
)
from app.services.ai_service import generate_questions, analyze_gaps, score_free_text_answer
from app.services.gap_service import score_assessment
from app.services.benchmark_service import validate_role

router = APIRouter(prefix="/assess", tags=["assessment"])


@router.post("/generate-questions", response_model=QuestionsResponse)
async def generate_assessment_questions(
    request: QuestionGenerationRequest,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """
    Generate AI-powered assessment questions for a specific career role.

    Args:
        request: Question generation request with career role
        current_user: Authenticated user from JWT token

    Returns:
        List of 15 assessment questions

    Raises:
        HTTPException: If role is invalid or question generation fails
    """
    # Validate career role
    if not validate_role(request.career_role):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid career role: {request.career_role}"
        )

    try:
        # Generate questions using Claude
        questions = await generate_questions(request.career_role)

        return QuestionsResponse(
            questions=questions,
            total_questions=len(questions)
        )

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate questions: {str(e)}"
        )


@router.post("/submit", response_model=AssessmentResponse)
async def submit_assessment_answers(
    request: AnswerSubmissionRequest,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """
    Submit assessment answers and receive comprehensive skill analysis.

    Processes user answers, calculates skill scores, performs gap analysis,
    generates AI insights, and saves results to the database.

    Args:
        request: Answer submission with role and answers
        current_user: Authenticated user from JWT token

    Returns:
        Complete assessment analysis with scores, gaps, and AI insights

    Raises:
        HTTPException: If processing fails or database operation fails
    """
    user_id = get_user_id_from_payload(current_user)

    # Validate career role
    if not validate_role(request.career_role):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid career role: {request.career_role}"
        )

    if not request.answers:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No answers provided"
        )

    try:
        # Score answers based on question type
        user_scores = {}

        for answer in request.answers:
            skill = f"Question_{answer.question_id}"  # Default skill name
            answer_text = answer.answer

            # For this implementation, we'll assume answers are either:
            # 1. Numeric scores for rating questions (1-10)
            # 2. Text answers that need Claude scoring
            try:
                # Try to parse as numeric score first
                score = float(answer_text)
                if 0 <= score <= 10:
                    user_scores[skill] = score
                else:
                    raise ValueError("Score out of range")
            except ValueError:
                # If not numeric, use Claude to score the text answer
                score = await score_free_text_answer(skill, answer_text)
                user_scores[skill] = score

        # Perform gap analysis
        final_scores, skill_gaps, readiness_score = score_assessment(
            request.career_role, user_scores
        )

        # Convert skill gaps to dict format for AI analysis
        gap_analysis_data = [
            {
                "skill": gap.skill,
                "gap": gap.gap,
                "level": gap.level.value,
                "user_score": gap.scores.user_score,
                "benchmark_score": gap.scores.benchmark_score
            }
            for gap in skill_gaps
        ]

        # Generate AI insights
        ai_insights = await analyze_gaps(
            request.career_role,
            final_scores,
            gap_analysis_data
        )

        # Save assessment to database
        supabase = get_supabase_client()
        assessment_data = {
            "user_id": user_id,
            "career_role": request.career_role,
            "skill_scores": final_scores,
            "gap_analysis": gap_analysis_data,
            "readiness_score": readiness_score,
            "ai_insights": {
                "insight": ai_insights.insight,
                "strengths_summary": ai_insights.strengths_summary,
                "focus_areas": ai_insights.focus_areas
            }
        }

        result = supabase.table("assessments").insert(assessment_data).execute()

        if not result.data:
            raise Exception("Failed to save assessment to database")

        assessment_record = result.data[0]

        # Return complete assessment response
        return AssessmentResponse(
            id=assessment_record["id"],
            career_role=request.career_role,
            skill_scores=final_scores,
            gap_analysis=skill_gaps,
            readiness_score=readiness_score,
            ai_insights=ai_insights,
            created_at=assessment_record["created_at"]
        )

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process assessment: {str(e)}"
        )