"""
AI service for Claude API integration.
Handles question generation, gap analysis, roadmap creation, and text scoring.
"""
import json
import re
from typing import List, Dict, Any
import asyncio

from anthropic import Anthropic

from app.core.config import get_settings
from app.schemas.assessment import Question, QuestionType, AIInsight
from app.schemas.roadmap import RoadmapStep, Resource, ResourceType, Task

settings = get_settings()

# Initialize Anthropic client
anthropic_client = Anthropic(api_key=settings.anthropic_api_key)

# Claude model to use
CLAUDE_MODEL = "claude-sonnet-4-5"


def strip_markdown_fences(text: str) -> str:
    """
    Remove markdown code fences from text before JSON parsing.

    Args:
        text: Raw text that may contain markdown fences

    Returns:
        Clean text without markdown fences
    """
    # Remove ```json and ``` fences
    text = re.sub(r'^```json\s*\n?', '', text, flags=re.MULTILINE)
    text = re.sub(r'\n?```\s*$', '', text, flags=re.MULTILINE)
    text = re.sub(r'^```\s*\n?', '', text, flags=re.MULTILINE)
    return text.strip()


async def generate_questions(role: str) -> List[Question]:
    """
    Generate 15 assessment questions for a specific career role using Claude.

    Args:
        role: Career role to generate questions for

    Returns:
        List of 15 questions mixing MCQ, rating, and short answer types

    Raises:
        Exception: If Claude API fails or returns invalid JSON
    """
    prompt = f"""
Generate exactly 15 assessment questions for a {role} role. The questions should evaluate technical skills, soft skills, and role-specific competencies.

Mix the question types as follows:
- 8 multiple choice questions (mcq) with 4 options each
- 4 rating scale questions (rating) asking users to rate their proficiency 1-10
- 3 short answer questions (short_answer) for detailed responses

Return the questions as a JSON array. Each question should have:
- id: sequential number 1-15
- skill: the specific skill being tested
- question: the question text
- type: "mcq", "rating", or "short_answer"
- options: array of 4 choices (only for mcq)
- correct_answer: the correct option (only for mcq)

Focus on practical, real-world scenarios that a {role} would encounter. Make questions challenging but fair for someone entering this role.

Return only the JSON array, no other text.
"""

    try:
        response = await asyncio.to_thread(
            anthropic_client.messages.create,
            model=CLAUDE_MODEL,
            max_tokens=4000,
            messages=[{"role": "user", "content": prompt}]
        )

        content = response.content[0].text
        clean_content = strip_markdown_fences(content)
        questions_data = json.loads(clean_content)

        # Validate and convert to Question objects
        questions = []
        for i, q_data in enumerate(questions_data):
            if len(questions) >= 15:  # Ensure exactly 15 questions
                break

            question_type = QuestionType(q_data.get("type"))
            question = Question(
                id=q_data.get("id", i + 1),
                skill=q_data["skill"],
                question=q_data["question"],
                type=question_type,
                options=q_data.get("options") if question_type == QuestionType.MCQ else None,
                correct_answer=q_data.get("correct_answer") if question_type == QuestionType.MCQ else None
            )
            questions.append(question)

        if len(questions) != 15:
            raise ValueError(f"Expected 15 questions, got {len(questions)}")

        return questions

    except Exception as e:
        raise Exception(f"Failed to generate questions: {str(e)}")


async def analyze_gaps(role: str, skill_scores: Dict[str, float], gap_analysis: List[Dict[str, Any]]) -> AIInsight:
    """
    Generate AI insights about skill gaps and recommendations.

    Args:
        role: Career role being analyzed
        skill_scores: User's scores by skill
        gap_analysis: List of skill gap data

    Returns:
        AI-generated insights with strengths and focus areas

    Raises:
        Exception: If Claude API fails or returns invalid JSON
    """
    # Format gap data for prompt
    gaps_summary = []
    for gap in gap_analysis:
        gaps_summary.append(f"- {gap['skill']}: Gap of {gap['gap']:.1f} ({gap['level']} level)")

    gaps_text = "\n".join(gaps_summary)

    prompt = f"""
Analyze the skill assessment results for a {role} role and provide insights.

Skill Gaps Analysis:
{gaps_text}

User Scores: {skill_scores}

Provide a comprehensive analysis as JSON with:
- insight: 3-5 bullet points analyzing the gaps and overall performance (as a single string)
- strengths_summary: A paragraph highlighting the user's strong areas
- focus_areas: Array of exactly 3 most critical skills to focus on (skill names only)

Focus on actionable insights and specific recommendations. Be encouraging but realistic about areas needing improvement.

Return only the JSON object, no other text.
"""

    try:
        response = await asyncio.to_thread(
            anthropic_client.messages.create,
            model=CLAUDE_MODEL,
            max_tokens=2000,
            messages=[{"role": "user", "content": prompt}]
        )

        content = response.content[0].text
        clean_content = strip_markdown_fences(content)
        insights_data = json.loads(clean_content)

        return AIInsight(
            insight=insights_data["insight"],
            strengths_summary=insights_data["strengths_summary"],
            focus_areas=insights_data["focus_areas"]
        )

    except Exception as e:
        raise Exception(f"Failed to analyze gaps: {str(e)}")


async def generate_roadmap(role: str, gap_analysis: List[Dict[str, Any]], readiness_score: float) -> List[RoadmapStep]:
    """
    Generate an 8-week learning roadmap prioritizing skill gaps.

    Args:
        role: Target career role
        gap_analysis: Skill gap analysis data
        readiness_score: Current readiness score

    Returns:
        List of 8 weekly roadmap steps

    Raises:
        Exception: If Claude API fails or returns invalid JSON
    """
    # Extract priority skills (weak and moderate gaps)
    priority_skills = [gap["skill"] for gap in gap_analysis if gap["level"] in ["weak", "moderate"]]

    prompt = f"""
Create an 8-week learning roadmap for a {role} role with current readiness score of {readiness_score:.1f}%.

Priority skills to focus on: {priority_skills}

For each week, provide:
- week: number (1-8)
- focus_skill: primary skill to develop
- tasks: array of 3 specific learning tasks with:
  - id: sequential number
  - title: task name
  - description: what to do
  - estimated_hours: time needed
- resources: array of 2 real learning resources with:
  - title: resource name
  - url: actual working URL (prefer free/popular platforms)
  - type: "course", "tutorial", "documentation", "book", "practice", or "project"
- milestone: what should be accomplished by week end

Prioritize weak gaps first, then moderate gaps. Include practical projects and real resources.
Start with fundamentals in early weeks, progress to advanced topics.

Return as JSON array of 8 weeks. Return only the JSON, no other text.
"""

    try:
        response = await asyncio.to_thread(
            anthropic_client.messages.create,
            model=CLAUDE_MODEL,
            max_tokens=6000,
            messages=[{"role": "user", "content": prompt}]
        )

        content = response.content[0].text
        clean_content = strip_markdown_fences(content)
        roadmap_data = json.loads(clean_content)

        # Convert to RoadmapStep objects
        roadmap_steps = []
        for week_data in roadmap_data:
            # Convert tasks
            tasks = [
                Task(
                    id=task["id"],
                    title=task["title"],
                    description=task["description"],
                    estimated_hours=task["estimated_hours"]
                )
                for task in week_data["tasks"]
            ]

            # Convert resources
            resources = [
                Resource(
                    title=resource["title"],
                    url=resource["url"],
                    type=ResourceType(resource["type"])
                )
                for resource in week_data["resources"]
            ]

            step = RoadmapStep(
                week=week_data["week"],
                focus_skill=week_data["focus_skill"],
                tasks=tasks,
                resources=resources,
                milestone=week_data["milestone"]
            )
            roadmap_steps.append(step)

        if len(roadmap_steps) != 8:
            raise ValueError(f"Expected 8 weeks, got {len(roadmap_steps)}")

        return roadmap_steps

    except Exception as e:
        raise Exception(f"Failed to generate roadmap: {str(e)}")


async def score_free_text_answer(skill: str, answer: str) -> float:
    """
    Score a free text answer using Claude on a scale of 0-10.

    Args:
        skill: The skill being assessed
        answer: User's text answer

    Returns:
        Score between 0-10 (defaults to 5.0 on failure)
    """
    if not answer or not answer.strip():
        return 0.0

    prompt = f"""
Score this answer for the skill "{skill}" on a scale of 0-10.

Answer: "{answer}"

Consider:
- Technical accuracy and understanding
- Depth of knowledge demonstrated
- Practical application awareness
- Clarity of explanation

Return only a single number between 0-10 (can include decimals like 7.5).
"""

    try:
        response = await asyncio.to_thread(
            anthropic_client.messages.create,
            model=CLAUDE_MODEL,
            max_tokens=100,
            messages=[{"role": "user", "content": prompt}]
        )

        content = response.content[0].text.strip()
        score = float(content)

        # Ensure score is within valid range
        return max(0.0, min(10.0, score))

    except Exception as e:
        # Default to 5.0 on any failure
        return 5.0