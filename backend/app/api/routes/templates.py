"""
Templates API Routes
"""

import logging
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
import json

from app.services.database import get_connection, PresentationStorage, NewPresentationStorage
from app.services.auth_service import get_current_user, User

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["templates"])


@router.get("/templates")
async def list_templates(
    category: Optional[str] = Query(default=None),
    limit: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user)
):
    """List all available templates."""
    conn = get_connection()
    cursor = conn.cursor()
    
    if category:
        cursor.execute("""
            SELECT id, name, description, category, thumbnail_url, theme_json, 
                   outline_json, is_premium, usage_count, is_public, created_at
            FROM templates
            WHERE is_public = 1 AND category = ?
            ORDER BY usage_count DESC
            LIMIT ?
        """, (category, limit))
    else:
        cursor.execute("""
            SELECT id, name, description, category, thumbnail_url, theme_json,
                   outline_json, is_premium, usage_count, is_public, created_at
            FROM templates
            WHERE is_public = 1
            ORDER BY usage_count DESC
            LIMIT ?
        """, (limit,))
    
    rows = cursor.fetchall()
    
    templates = []
    for row in rows:
        templates.append({
            "id": row[0],
            "name": row[1],
            "description": row[2],
            "category": row[3],
            "thumbnail_url": row[4],
            "theme": json.loads(row[5]) if row[5] else {},
            "outline": json.loads(row[6]) if row[6] else [],
            "is_premium": bool(row[7]),
            "usage_count": row[8] or 0,
            "is_public": bool(row[9]),
        })
    
    return templates


@router.get("/templates/categories")
async def get_categories(
    current_user: User = Depends(get_current_user)
):
    """Get all template categories."""
    conn = get_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT DISTINCT category, COUNT(*) as count
        FROM templates
        WHERE is_public = 1
        GROUP BY category
        ORDER BY count DESC
    """)
    
    categories = [{"name": row[0], "count": row[1]} for row in cursor.fetchall()]
    
    return categories


@router.get("/templates/{template_id}")
async def get_template(
    template_id: str,
    current_user: User = Depends(get_current_user)
):
    """Get a specific template."""
    conn = get_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT id, name, description, category, thumbnail_url, theme_json,
               outline_json, is_premium, usage_count, is_public, created_at
        FROM templates
        WHERE id = ?
    """, (template_id,))
    
    row = cursor.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Template not found")
    
    return {
        "id": row[0],
        "name": row[1],
        "description": row[2],
        "category": row[3],
        "thumbnail_url": row[4],
        "theme": json.loads(row[5]) if row[5] else {},
        "outline": json.loads(row[6]) if row[6] else [],
        "is_premium": bool(row[7]),
        "usage_count": row[8] or 0,
        "is_public": bool(row[9]),
    }


class UseTemplateRequest(BaseModel):
    title: Optional[str] = None


@router.post("/templates/{template_id}/use")
async def use_template(
    template_id: str,
    request: UseTemplateRequest,
    current_user: User = Depends(get_current_user)
):
    """Create a new deck from a template."""
    conn = get_connection()
    cursor = conn.cursor()
    
    # Get template
    cursor.execute("""
        SELECT name, description, theme_json, outline_json
        FROM templates
        WHERE id = ?
    """, (template_id,))
    
    row = cursor.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Template not found")
    
    # Increment usage count
    cursor.execute("""
        UPDATE templates SET usage_count = usage_count + 1 WHERE id = ?
    """, (template_id,))
    
    # Create slides from outline
    outline = json.loads(row[3]) if row[3] else []
    slides = []
    
    for i, item in enumerate(outline):
        slide = {
            "id": None,
            "layout": item.get("layout", "full"),
            "gradient": "from-indigo-600 to-purple-700",
            "content": {
                "heading": item.get("title", f"Slide {i+1}"),
                "subheading": "",
                "bullets": [],
            }
        }
        slides.append(slide)
    
    # Create presentation
    import uuid
    presentation_id = str(uuid.uuid4())
    title = request.title or row[0]
    
    NewPresentationStorage.create_presentation(
        user_id=current_user.id,
        title=title,
        description=row[1],
        theme=json.loads(row[2]) if row[2] else None,
        slides_json=json.dumps(slides)
    )
    
    conn.commit()
    
    # Get created presentation
    presentation = NewPresentationStorage.get_presentation(presentation_id)
    
    return presentation.to_dict() if presentation else {"id": presentation_id, "title": title}
