"""
Benchmark service for managing career role skill targets.
Loads and provides access to skill benchmarks for different career roles.
"""
import json
import os
from typing import Dict, List, Optional
from functools import lru_cache


# Load benchmarks at module level for efficient access
def _load_benchmarks() -> Dict[str, Dict[str, float]]:
    """Load benchmarks from JSON file relative to this module."""
    current_dir = os.path.dirname(os.path.abspath(__file__))
    benchmarks_path = os.path.join(current_dir, "..", "data", "benchmarks.json")

    try:
        with open(benchmarks_path, "r", encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        raise FileNotFoundError(f"Benchmarks file not found at {benchmarks_path}")
    except json.JSONDecodeError as e:
        raise ValueError(f"Invalid JSON in benchmarks file: {e}")


# Load benchmarks once at startup
BENCHMARKS = _load_benchmarks()


@lru_cache()
def get_available_roles() -> List[str]:
    """Get list of all available career roles."""
    return list(BENCHMARKS.keys())


@lru_cache()
def get_role_benchmark(role: str) -> Dict[str, float]:
    """
    Get skill benchmarks for a specific career role.

    Args:
        role: Career role name

    Returns:
        Dictionary mapping skill names to target scores (0-10)

    Raises:
        ValueError: If role is not found
    """
    if role not in BENCHMARKS:
        available_roles = ", ".join(get_available_roles())
        raise ValueError(f"Role '{role}' not found. Available roles: {available_roles}")

    return BENCHMARKS[role].copy()


@lru_cache()
def get_role_skills(role: str) -> List[str]:
    """
    Get list of skills for a specific career role.

    Args:
        role: Career role name

    Returns:
        List of skill names

    Raises:
        ValueError: If role is not found
    """
    benchmark = get_role_benchmark(role)  # This will validate the role
    return list(benchmark.keys())


def get_skill_target(role: str, skill: str) -> float:
    """
    Get target score for a specific skill in a career role.

    Args:
        role: Career role name
        skill: Skill name

    Returns:
        Target score (0-10)

    Raises:
        ValueError: If role or skill is not found
    """
    benchmark = get_role_benchmark(role)

    if skill not in benchmark:
        available_skills = ", ".join(benchmark.keys())
        raise ValueError(f"Skill '{skill}' not found for role '{role}'. Available skills: {available_skills}")

    return benchmark[skill]


def validate_role(role: str) -> bool:
    """
    Validate if a career role exists in benchmarks.

    Args:
        role: Career role name

    Returns:
        True if role exists, False otherwise
    """
    return role in BENCHMARKS


def validate_skill_for_role(role: str, skill: str) -> bool:
    """
    Validate if a skill exists for a specific career role.

    Args:
        role: Career role name
        skill: Skill name

    Returns:
        True if skill exists for the role, False otherwise
    """
    try:
        benchmark = get_role_benchmark(role)
        return skill in benchmark
    except ValueError:
        return False