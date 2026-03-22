"""
Configuration management using Pydantic Settings.
Loads environment variables and provides application configuration.
"""
from functools import lru_cache
from typing import Literal

from pydantic import Field
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # Supabase Configuration
    supabase_url: str = Field(..., description="Supabase project URL")
    supabase_anon_key: str = Field(..., description="Supabase anonymous key")
    supabase_jwt_secret: str = Field(..., description="Supabase JWT secret for token verification")

    # Anthropic Configuration
    anthropic_api_key: str = Field(..., description="Anthropic API key for Claude")

    # Database Configuration
    database_pwd: str = Field(default="", description="Database password")

    # Application Configuration
    environment: Literal["development", "staging", "production"] = Field(default="development")
    frontend_url: str = Field(default="http://localhost:3000", description="Frontend URL for CORS")

    # API Configuration
    api_title: str = Field(default="CareerSync AI Backend", description="API title")
    api_description: str = Field(
        default="FastAPI backend for CareerSync AI - Career development platform with AI-powered assessments and roadmaps",
        description="API description"
    )
    api_version: str = Field(default="1.0.0", description="API version")

    class Config:
        env_file = ".env"
        case_sensitive = False


@lru_cache()
def get_settings() -> Settings:
    """Get cached application settings."""
    return Settings()