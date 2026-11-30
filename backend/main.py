"""
Vercel FastAPI entrypoint re-exporting the application instance from app.main.
"""
from app.main import app

__all__ = ["app"]
