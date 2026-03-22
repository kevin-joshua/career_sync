"""
Roadmap router for generating and retrieving learning roadmaps.
Provides endpoints for AI-powered personalized learning paths.
"""
from datetime import datetime
from typing import Dict, Any, List

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.auth import get_current_user, get_user_id_from_payload
from app.core.supabase import get_supabase_client
from app.schemas.roadmap import (
    RoadmapGenerationRequest,
    RoadmapResponse,
    RoadmapListResponse
)
from app.services.ai_service import generate_roadmap

router = APIRouter(prefix="/roadmap", tags=["roadmap"])


@router.post("/generate", response_model=RoadmapResponse)
async def generate_learning_roadmap(
    request: RoadmapGenerationRequest,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """
    Generate a personalized 8-week learning roadmap based on assessment results.

    Args:
        request: Roadmap generation request with assessment ID
        current_user: Authenticated user from JWT token

    Returns:
        Complete 8-week learning roadmap

    Raises:
        HTTPException: If assessment not found or roadmap generation fails
    """
    user_id = get_user_id_from_payload(current_user)
    supabase = get_supabase_client()

    try:
        # Fetch the assessment from database
        assessment_result = supabase.table("assessments").select("*").eq(
            "id", request.assessment_id
        ).eq("user_id", user_id).execute()

        if not assessment_result.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Assessment not found or access denied"
            )

        assessment = assessment_result.data[0]

        # Generate roadmap using Claude
        roadmap_steps = await generate_roadmap(
            assessment["career_role"],
            assessment["gap_analysis"],
            assessment["readiness_score"]
        )

        # Convert roadmap steps to JSON-serializable format
        steps_data = []
        for step in roadmap_steps:
            step_dict = {
                "week": step.week,
                "focus_skill": step.focus_skill,
                "tasks": [
                    {
                        "id": task.id,
                        "title": task.title,
                        "description": task.description,
                        "estimated_hours": task.estimated_hours
                    }
                    for task in step.tasks
                ],
                "resources": [
                    {
                        "title": resource.title,
                        "url": resource.url,
                        "type": resource.type.value
                    }
                    for resource in step.resources
                ],
                "milestone": step.milestone
            }
            steps_data.append(step_dict)

        # Save roadmap to database
        roadmap_data = {
            "user_id": user_id,
            "assessment_id": request.assessment_id,
            "career_role": assessment["career_role"],
            "readiness_score": assessment["readiness_score"],
            "steps": steps_data,
            "completed_tasks": []
        }

        result = supabase.table("roadmaps").insert(roadmap_data).execute()

        if not result.data:
            raise Exception("Failed to save roadmap to database")

        roadmap_record = result.data[0]

        # Return roadmap response
        return RoadmapResponse(
            id=roadmap_record["id"],
            assessment_id=request.assessment_id,
            career_role=assessment["career_role"],
            readiness_score=assessment["readiness_score"],
            steps=roadmap_steps,
            total_weeks=8,
            created_at=roadmap_record["created_at"],
            updated_at=roadmap_record["updated_at"]
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate roadmap: {str(e)}"
        )


@router.get("/{user_id}", response_model=RoadmapListResponse)
async def get_user_roadmaps(
    user_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """
    Retrieve all roadmaps for a specific user.

    Args:
        user_id: User ID to fetch roadmaps for
        current_user: Authenticated user from JWT token

    Returns:
        List of user's roadmaps

    Raises:
        HTTPException: If user not authorized or database error
    """
    current_user_id = get_user_id_from_payload(current_user)

    # Ensure user can only access their own roadmaps
    if user_id != current_user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: can only view own roadmaps"
        )

    try:
        supabase = get_supabase_client()

        # Fetch roadmaps from database
        result = supabase.table("roadmaps").select("*").eq(
            "user_id", user_id
        ).order("created_at", desc=True).execute()

        roadmaps = []
        for roadmap_record in result.data:
            # Convert steps data back to RoadmapStep objects
            steps_data = roadmap_record["steps"]
            roadmap_steps = []

            for step_data in steps_data:
                from app.schemas.roadmap import RoadmapStep, Task, Resource, ResourceType

                tasks = [
                    Task(
                        id=task["id"],
                        title=task["title"],
                        description=task["description"],
                        estimated_hours=task["estimated_hours"]
                    )
                    for task in step_data["tasks"]
                ]

                resources = [
                    Resource(
                        title=resource["title"],
                        url=resource["url"],
                        type=ResourceType(resource["type"])
                    )
                    for resource in step_data["resources"]
                ]

                step = RoadmapStep(
                    week=step_data["week"],
                    focus_skill=step_data["focus_skill"],
                    tasks=tasks,
                    resources=resources,
                    milestone=step_data["milestone"]
                )
                roadmap_steps.append(step)

            roadmap_response = RoadmapResponse(
                id=roadmap_record["id"],
                assessment_id=roadmap_record["assessment_id"],
                career_role=roadmap_record["career_role"],
                readiness_score=roadmap_record["readiness_score"],
                steps=roadmap_steps,
                total_weeks=8,
                created_at=roadmap_record["created_at"],
                updated_at=roadmap_record["updated_at"]
            )
            roadmaps.append(roadmap_response)

        return RoadmapListResponse(
            roadmaps=roadmaps,
            total_roadmaps=len(roadmaps)
        )

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch roadmaps: {str(e)}"
        )