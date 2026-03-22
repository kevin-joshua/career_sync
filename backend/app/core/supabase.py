"""
Supabase client initialization.
Provides a reusable Supabase client instance for database operations.
"""
from supabase import create_client, Client

from app.core.config import get_settings

settings = get_settings()

# Initialize Supabase client
supabase: Client = create_client(
    supabase_url=settings.supabase_url,
    supabase_key=settings.supabase_anon_key
)


def get_supabase_client() -> Client:
    """Get the Supabase client instance."""
    return supabase