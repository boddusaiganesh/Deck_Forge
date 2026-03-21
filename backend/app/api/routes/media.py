"""
Media API Routes
"""

import uuid
import os
import logging
from datetime import datetime
from typing import Optional, List
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Query
from fastapi.responses import JSONResponse

from app.services.database import get_connection
from app.services.auth_service import get_current_user, User

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["media"])

MEDIA_DIR = Path(__file__).parent.parent.parent.parent / "data" / "media"
MEDIA_DIR.mkdir(parents=True, exist_ok=True)


@router.get("/media")
async def list_media(
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    current_user: User = Depends(get_current_user)
):
    """List user's media library."""
    conn = get_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT id, filename, url, file_type, file_size, width, height, source, ai_prompt, created_at
        FROM media
        WHERE user_id = ?
        ORDER BY created_at DESC
        LIMIT ? OFFSET ?
    """, (current_user.id, limit, offset))
    
    media_list = []
    for row in cursor.fetchall():
        media_list.append({
            "id": row[0],
            "filename": row[1],
            "url": row[2],
            "file_type": row[3],
            "file_size": row[4],
            "width": row[5],
            "height": row[6],
            "source": row[7],
            "ai_prompt": row[8],
            "created_at": row[9]
        })
    
    # Get total count
    cursor.execute("SELECT COUNT(*) FROM media WHERE user_id = ?", (current_user.id,))
    total = cursor.fetchone()[0]
    
    return {
        "media": media_list,
        "total": total,
        "limit": limit,
        "offset": offset
    }


@router.post("/media/upload")
async def upload_media(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user)
):
    """Upload a media file."""
    # Validate file type
    allowed_types = ["image/jpeg", "image/png", "image/gif", "image/webp", "video/mp4", "application/pdf"]
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail=f"File type {file.content_type} not allowed")
    
    # Generate unique filename
    file_ext = Path(file.filename).suffix.lower()
    media_id = str(uuid.uuid4())
    filename = f"{media_id}{file_ext}"
    file_path = MEDIA_DIR / filename
    
    # Save file
    try:
        contents = await file.read()
        with open(file_path, "wb") as f:
            f.write(contents)
    except Exception as e:
        logger.error(f"Failed to save file: {e}")
        raise HTTPException(status_code=500, detail="Failed to save file")
    
    # Get file size
    file_size = len(contents)
    
    # Create URL
    base_url = os.getenv("MEDIA_BASE_URL", "/api/media")
    url = f"{base_url}/{filename}"
    
    # Save to database
    conn = get_connection()
    cursor = conn.cursor()
    
    now = datetime.utcnow().isoformat()
    cursor.execute("""
        INSERT INTO media (id, user_id, filename, url, file_type, file_size, source, created_at)
        VALUES (?, ?, ?, ?, ?, ?, 'upload', ?)
    """, (media_id, current_user.id, file.filename, url, file.content_type, file_size, now))
    conn.commit()
    
    return {
        "id": media_id,
        "filename": file.filename,
        "url": url,
        "file_type": file.content_type,
        "file_size": file_size,
        "created_at": now
    }


@router.delete("/media/{media_id}")
async def delete_media(
    media_id: str,
    current_user: User = Depends(get_current_user)
):
    """Delete a media file."""
    conn = get_connection()
    cursor = conn.cursor()
    
    # Verify ownership
    cursor.execute("SELECT user_id, url FROM media WHERE id = ?", (media_id,))
    row = cursor.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Media not found")
    if row[0] != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Delete file
    if row[1]:
        filename = row[1].split("/")[-1]
        file_path = MEDIA_DIR / filename
        if file_path.exists():
            file_path.unlink()
    
    # Delete from database
    cursor.execute("DELETE FROM media WHERE id = ?", (media_id,))
    conn.commit()
    
    return {"status": "deleted"}
