"""
Gap analysis service for skill assessment scoring.
Compares user scores against role benchmarks and calculates skill gaps.
"""
from typing import Dict, List, Tuple
import statistics

from app.schemas.assessment import SkillGap, SkillScore, SkillLevel
from app.services.benchmark_service import get_role_benchmark, validate_role


def calculate_skill_gap(user_score: float, benchmark_score: float) -> float:
    """
    Calculate skill gap between user and benchmark scores.

    Args:
        user_score: User's score (0-10)
        benchmark_score: Target benchmark score (0-10)

    Returns:
        Gap value (benchmark - user, minimum 0)
    """
    return max(0.0, benchmark_score - user_score)


def classify_gap_level(gap: float) -> SkillLevel:
    """
    Classify skill gap into severity levels.

    Args:
        gap: Skill gap value

    Returns:
        Gap severity level
    """
    if gap <= 1.0:
        return SkillLevel.STRONG
    elif gap <= 3.0:
        return SkillLevel.MODERATE
    else:
        return SkillLevel.WEAK


def calculate_readiness_score(skill_gaps: List[SkillGap]) -> float:
    """
    Calculate overall readiness score (0-100) based on skill gaps.

    The readiness score is calculated as:
    - Average of (10 - gap) for each skill, converted to percentage
    - Skills with smaller gaps contribute more to readiness

    Args:
        skill_gaps: List of skill gap analyses

    Returns:
        Readiness score (0-100)
    """
    if not skill_gaps:
        return 0.0

    # Calculate readiness contribution for each skill
    readiness_scores = []
    for gap in skill_gaps:
        # Convert gap to readiness (higher gap = lower readiness)
        skill_readiness = max(0.0, 10.0 - gap.gap)
        readiness_scores.append(skill_readiness)

    # Calculate average and convert to percentage
    average_readiness = statistics.mean(readiness_scores)
    return round((average_readiness / 10.0) * 100, 2)


def score_assessment(role: str, user_scores: Dict[str, float]) -> Tuple[Dict[str, float], List[SkillGap], float]:
    """
    Score an assessment by comparing user scores against role benchmarks.

    Args:
        role: Career role being assessed
        user_scores: Dictionary mapping skill names to user scores (0-10)

    Returns:
        Tuple of:
        - Dictionary of final skill scores
        - List of skill gap analyses
        - Overall readiness score (0-100)

    Raises:
        ValueError: If role is not valid or user_scores is empty
    """
    if not validate_role(role):
        raise ValueError(f"Invalid career role: {role}")

    if not user_scores:
        raise ValueError("User scores cannot be empty")

    # Get benchmark scores for the role
    benchmark_scores = get_role_benchmark(role)

    # Calculate gaps for each skill
    skill_gaps = []
    final_scores = {}

    for skill, user_score in user_scores.items():
        # Validate score range
        if not (0 <= user_score <= 10):
            raise ValueError(f"User score for {skill} must be between 0 and 10, got {user_score}")

        # Get benchmark for this skill (default to 5.0 if not found)
        benchmark_score = benchmark_scores.get(skill, 5.0)

        # Calculate gap
        gap = calculate_skill_gap(user_score, benchmark_score)
        level = classify_gap_level(gap)

        # Create detailed score object
        scores = SkillScore(
            skill=skill,
            user_score=user_score,
            benchmark_score=benchmark_score,
            gap=gap
        )

        # Create skill gap analysis
        skill_gap = SkillGap(
            skill=skill,
            scores=scores,
            gap=gap,
            level=level
        )

        skill_gaps.append(skill_gap)
        final_scores[skill] = user_score

    # Calculate overall readiness score
    readiness_score = calculate_readiness_score(skill_gaps)

    return final_scores, skill_gaps, readiness_score


def get_priority_gaps(skill_gaps: List[SkillGap]) -> List[SkillGap]:
    """
    Get priority skill gaps (non-strong gaps) sorted by severity.

    Returns gaps that need attention, with weakest gaps first.

    Args:
        skill_gaps: List of all skill gaps

    Returns:
        List of priority gaps sorted by severity (weak first, then moderate)
    """
    # Filter out strong gaps (these don't need immediate attention)
    priority_gaps = [gap for gap in skill_gaps if gap.level != SkillLevel.STRONG]

    # Sort by severity: weak gaps first, then moderate
    # Within each level, sort by gap value (highest first)
    def sort_key(gap: SkillGap) -> Tuple[int, float]:
        level_priority = {
            SkillLevel.WEAK: 0,      # Highest priority
            SkillLevel.MODERATE: 1   # Lower priority
        }
        return (level_priority[gap.level], -gap.gap)  # Negative for descending order

    priority_gaps.sort(key=sort_key)
    return priority_gaps


def get_strengths(skill_gaps: List[SkillGap]) -> List[str]:
    """
    Get user's strong skills (gaps <= 1.0).

    Args:
        skill_gaps: List of skill gap analyses

    Returns:
        List of skill names where user is strong
    """
    return [gap.skill for gap in skill_gaps if gap.level == SkillLevel.STRONG]


def get_gap_summary(skill_gaps: List[SkillGap]) -> Dict[str, int]:
    """
    Get summary of gap distribution by level.

    Args:
        skill_gaps: List of skill gap analyses

    Returns:
        Dictionary with counts by level
    """
    summary = {level.value: 0 for level in SkillLevel}

    for gap in skill_gaps:
        summary[gap.level.value] += 1

    return summary