"""
Pydantic schemas for roadmap-related operations.
Defines models for roadmap generation, progress tracking, and learning resources.
"""
from typing import List, Dict, Any
from enum import Enum

from pydantic import BaseModel, Field


class ResourceType(str, Enum):
    """Types of learning resources."""
    COURSE = "course"
    TUTORIAL = "tutorial"
    DOCUMENTATION = "documentation"
    BOOK = "book"
    PRACTICE = "practice"
    PROJECT = "project"


class Resource(BaseModel):
    """Learning resource with URL and type."""
    title: str = Field(..., description="Resource title")
    url: str = Field(..., description="Resource URL")
    type: ResourceType = Field(..., description="Type of resource")


class Task(BaseModel):
    """Learning task within a roadmap step."""
    id: int = Field(..., description="Task ID")
    title: str = Field(..., description="Task title")
    description: str = Field(..., description="Task description")
    estimated_hours: int = Field(..., description="Estimated time in hours")


class RoadmapStep(BaseModel):
    """Weekly step in the learning roadmap."""
    week: int = Field(..., description="Week number (1-8)")
    focus_skill: str = Field(..., description="Primary skill to focus on this week")
    tasks: List[Task] = Field(..., description="Tasks to complete this week")
    resources: List[Resource] = Field(..., description="Recommended learning resources")
    milestone: str = Field(..., description="Week completion milestone")


class RoadmapGenerationRequest(BaseModel):
    """Request to generate a learning roadmap."""
    assessment_id: str = Field(..., description="Assessment ID to base roadmap on")


class RoadmapResponse(BaseModel):
    """Complete learning roadmap response."""
    id: str = Field(..., description="Roadmap ID")
    assessment_id: str = Field(..., description="Associated assessment ID")
    career_role: str = Field(..., description="Target career role")
    readiness_score: float = Field(..., description="Starting readiness score")
    steps: List[RoadmapStep] = Field(..., description="8-week learning plan")
    total_weeks: int = Field(default=8, description="Total roadmap duration")
    created_at: str = Field(..., description="Roadmap creation timestamp")
    updated_at: str = Field(..., description="Last update timestamp")


class TaskCompletion(BaseModel):
    """Task completion status."""
    task_id: int = Field(..., description="Task ID")
    completed: bool = Field(..., description="Completion status")
    completed_at: str = Field(None, description="Completion timestamp")


class UpdateProgressRequest(BaseModel):
    """Request to update roadmap progress."""
    roadmap_id: str = Field(..., description="Roadmap ID")
    completed_tasks: List[TaskCompletion] = Field(..., description="Task completion updates")


class ProgressStats(BaseModel):
    """Progress statistics."""
    total_tasks: int = Field(..., description="Total number of tasks")
    completed_tasks: int = Field(..., description="Number of completed tasks")
    completion_percentage: float = Field(..., description="Completion percentage")
    updated_readiness_score: float = Field(..., description="Updated readiness score based on progress")


class ProgressResponse(BaseModel):
    """Progress update response."""
    roadmap_id: str = Field(..., description="Updated roadmap ID")
    progress_stats: ProgressStats = Field(..., description="Current progress statistics")
    current_week: int = Field(..., description="Current week based on progress")
    next_milestone: str = Field(None, description="Next milestone to achieve")
    updated_at: str = Field(..., description="Progress update timestamp")


class RoadmapListResponse(BaseModel):
    """List of user's roadmaps."""
    roadmaps: List[RoadmapResponse] = Field(..., description="List of user's roadmaps")
    total_roadmaps: int = Field(..., description="Total number of roadmaps")