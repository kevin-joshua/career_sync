"""
Progress router for tracking learning roadmap completion.
Provides endpoints for updating task completion and calculating progress.
"""
from datetime import datetime
from typing import Dict, Any

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.auth import get_current_user, get_user_id_from_payload
from app.core.supabase import get_supabase_client
from app.schemas.roadmap import (
    UpdateProgressRequest,
    ProgressResponse,
    ProgressStats
)

router = APIRouter(prefix="/progress", tags=["progress"])


def calculate_updated_readiness_score(completion_percentage: float, initial_readiness: float) -> float:
    """
    Calculate updated readiness score based on task completion.

    The updated score considers both initial readiness and learning progress.
    Formula: initial_score + (progress_factor * remaining_potential)

    Args:
        completion_percentage: Percentage of tasks completed (0-100)
        initial_readiness: Initial readiness score (0-100)

    Returns:
        Updated readiness score (0-100)
    """
    if completion_percentage <= 0:
        return initial_readiness

    # Progress factor: how much the completion contributes to improvement
    progress_factor = completion_percentage / 100.0

    # Remaining potential for improvement
    remaining_potential = 100 - initial_readiness

    # Calculate improvement based on progress
    improvement = progress_factor * remaining_potential * 0.5  # 50% of potential

    # Return updated score, capped at 100
    return min(100.0, initial_readiness + improvement)


@router.post("/update", response_model=ProgressResponse)
async def update_roadmap_progress(
    request: UpdateProgressRequest,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """
    Update task completion status for a roadmap and recalculate readiness score.

    Args:
        request: Progress update request with roadmap ID and completed tasks
        current_user: Authenticated user from JWT token

    Returns:
        Updated progress statistics and readiness score

    Raises:
        HTTPException: If roadmap not found or update fails
    """
    user_id = get_user_id_from_payload(current_user)
    supabase = get_supabase_client()

    try:
        # Fetch the roadmap from database
        roadmap_result = supabase.table("roadmaps").select("*").eq(
            "id", request.roadmap_id
        ).eq("user_id", user_id).execute()

        if not roadmap_result.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Roadmap not found or access denied"
            )

        roadmap = roadmap_result.data[0]

        # Convert task completions to the format stored in database
        completed_tasks_data = []
        for completion in request.completed_tasks:
            task_data = {
                "task_id": completion.task_id,
                "completed": completion.completed,
                "completed_at": completion.completed_at or datetime.utcnow().isoformat()
            }
            completed_tasks_data.append(task_data)

        # Calculate total tasks from roadmap steps
        total_tasks = 0
        for step in roadmap["steps"]:
            total_tasks += len(step["tasks"])

        # Count completed tasks
        completed_count = sum(1 for task in completed_tasks_data if task["completed"])

        # Calculate completion percentage
        completion_percentage = (completed_count / total_tasks * 100) if total_tasks > 0 else 0

        # Calculate updated readiness score
        initial_readiness = roadmap["readiness_score"]
        updated_readiness = calculate_updated_readiness_score(completion_percentage, initial_readiness)

        # Update roadmap in database
        update_data = {
            "completed_tasks": completed_tasks_data,
            "updated_at": datetime.utcnow().isoformat()
        }

        update_result = supabase.table("roadmaps").update(update_data).eq(
            "id", request.roadmap_id
        ).execute()

        if not update_result.data:
            raise Exception("Failed to update roadmap in database")

        # Determine current week based on completion
        current_week = min(8, max(1, int((completion_percentage / 100) * 8) + 1))

        # Find next milestone
        next_milestone = None
        for step in roadmap["steps"]:
            if step["week"] >= current_week:
                next_milestone = step["milestone"]
                break

        # Create progress statistics
        progress_stats = ProgressStats(
            total_tasks=total_tasks,
            completed_tasks=completed_count,
            completion_percentage=round(completion_percentage, 2),
            updated_readiness_score=round(updated_readiness, 2)
        )

        return ProgressResponse(
            roadmap_id=request.roadmap_id,
            progress_stats=progress_stats,
            current_week=current_week,
            next_milestone=next_milestone,
            updated_at=datetime.utcnow().isoformat()
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update progress: {str(e)}"
        )