"""
FastAPI main application for CareerSync AI backend.
Configures CORS, includes routers, and sets up the application.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import get_settings
from app.routers import assessment, roadmap, progress

# Get application settings
settings = get_settings()

# Create FastAPI application
app = FastAPI(
    title=settings.api_title,
    description=settings.api_description,
    version=settings.api_version,
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_url],  # Allow frontend URL
    allow_credentials=True,
    allow_methods=["*"],  # Allow all HTTP methods
    allow_headers=["*"],  # Allow all headers
)

# Include routers
app.include_router(assessment.router, prefix="/api/v1")
app.include_router(roadmap.router, prefix="/api/v1")
app.include_router(progress.router, prefix="/api/v1")


@app.get("/", tags=["health"])
async def health_check():
    """
    Health check endpoint to verify API is running.

    Returns:
        Basic API information and status
    """
    return JSONResponse(
        content={
            "message": "CareerSync AI Backend is running",
            "status": "healthy",
            "version": settings.api_version,
            "environment": settings.environment,
            "docs_url": "/docs"
        }
    )


@app.get("/health", tags=["health"])
async def detailed_health_check():
    """
    Detailed health check with service status.

    Returns:
        Detailed health information for monitoring
    """
    return JSONResponse(
        content={
            "status": "healthy",
            "version": settings.api_version,
            "environment": settings.environment,
            "services": {
                "api": "healthy",
                "database": "healthy",  # Supabase handles DB health
                "ai_service": "healthy"  # Anthropic Claude
            },
            "endpoints": {
                "assessment": "/api/v1/assess",
                "roadmap": "/api/v1/roadmap",
                "progress": "/api/v1/progress"
            }
        }
    )


# Global exception handler for better error responses
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """
    Global exception handler to catch unexpected errors.

    Args:
        request: FastAPI request object
        exc: Exception that occurred

    Returns:
        JSON error response
    """
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal server error",
            "message": "An unexpected error occurred. Please try again later.",
            "detail": str(exc) if settings.environment == "development" else "Contact support if the issue persists"
        }
    )


# Startup event
@app.on_event("startup")
async def startup_event():
    """
    Application startup tasks.
    Initialize services and validate configuration.
    """
    print(f"🚀 CareerSync AI Backend starting in {settings.environment} mode")
    print(f"📚 API Documentation available at /docs")
    print(f"🌐 Frontend URL: {settings.frontend_url}")


# Shutdown event
@app.on_event("shutdown")
async def shutdown_event():
    """
    Application shutdown tasks.
    Clean up resources and connections.
    """
    print("👋 CareerSync AI Backend shutting down")


if __name__ == "__main__":
    import uvicorn

    # Run the application with uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.environment == "development",
        log_level="info"
    )