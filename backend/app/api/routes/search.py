"""
Search API Routes
"""

import logging
from typing import Optional

from fastapi import APIRouter, Depends, Query

from app.services.database import get_connection
from app.services.auth_service import get_current_user, User
from app.services.search_service import SearchServiceWrapper

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["search"])


def get_search_service():
    conn = get_connection()
    return SearchServiceWrapper(conn)


@router.get("/search")
async def search(
    q: str = Query(..., min_length=1, max_length=200, description="Search query"),
    type: str = Query(default="all", regex="^(all|decks|templates)$"),
    limit: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    search_service: SearchServiceWrapper = Depends(get_search_service)
):
    """Full-text search across user's decks and templates."""
    results = await search_service.search(
        user_id=current_user.id,
        query=q,
        search_type=type
    )
    
    # Limit results
    if limit:
        results["decks"] = results["decks"][:limit]
        results["templates"] = results["templates"][:limit]
    
    return results


@router.get("/search/decks")
async def search_decks(
    q: str = Query(..., min_length=1, max_length=200),
    limit: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    search_service: SearchServiceWrapper = Depends(get_search_service)
):
    """Search user's decks only."""
    decks = await search_service.search_decks(
        user_id=current_user.id,
        query=q,
        limit=limit
    )
    return {"decks": decks}


@router.get("/search/templates")
async def search_templates(
    q: str = Query(..., min_length=1, max_length=200),
    limit: int = Query(default=10, ge=1, le=50),
    search_service: SearchServiceWrapper = Depends(get_search_service)
):
    """Search templates only."""
    templates = await search_service.search_templates(query=q, limit=limit)
    return {"templates": templates}
