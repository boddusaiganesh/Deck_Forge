"""
Comments API Routes
"""

import uuid
import logging
from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.services.database import get_connection, UserStorage
from app.services.auth_service import get_current_user, User
from app.services.notification_service import NotificationServiceWrapper

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["comments"])


class CommentCreate(BaseModel):
    deck_id: str
    card_id: Optional[str] = None
    block_id: Optional[str] = None
    parent_id: Optional[str] = None
    text: str


class CommentUpdate(BaseModel):
    text: str


def get_notification_service():
    conn = get_connection()
    return NotificationServiceWrapper(conn)


@router.post("/comments")
async def create_comment(
    comment: CommentCreate,
    current_user: User = Depends(get_current_user),
    notification_service: NotificationServiceWrapper = Depends(get_notification_service)
):
    """Create a new comment on a deck or card."""
    conn = get_connection()
    cursor = conn.cursor()
    
    comment_id = str(uuid.uuid4())
    now = datetime.utcnow().isoformat()
    
    try:
        cursor.execute("""
            INSERT INTO comments (id, deck_id, card_id, block_id, user_id, parent_id, text, resolved, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
        """, (comment_id, comment.deck_id, comment.card_id, comment.block_id, current_user.id, 
              comment.parent_id, comment.text, now, now))
        conn.commit()
        
        # Notify deck owner
        cursor.execute("SELECT user_id FROM presentations WHERE id = ?", (comment.deck_id,))
        row = cursor.fetchone()
        if row and row[0] != current_user.id:
            await notification_service.notify_comment(
                deck_owner_id=row[0],
                commenter_name=current_user.name,
                deck_title="",  # Would need to fetch
                deck_id=comment.deck_id,
                comment_preview=comment.text[:100]
            )
        
        return {
            "id": comment_id,
            "deck_id": comment.deck_id,
            "card_id": comment.card_id,
            "block_id": comment.block_id,
            "user_id": current_user.id,
            "user_name": current_user.name,
            "user_avatar": current_user.avatar_url,
            "parent_id": comment.parent_id,
            "text": comment.text,
            "resolved": False,
            "created_at": now,
            "updated_at": now,
            "replies": []
        }
    except Exception as e:
        logger.error(f"Failed to create comment: {e}")
        raise HTTPException(status_code=500, detail="Failed to create comment")


@router.get("/decks/{deck_id}/comments")
async def get_comments(
    deck_id: str,
    current_user: User = Depends(get_current_user)
):
    """Get all comments for a deck."""
    conn = get_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT c.*, u.name as user_name, u.avatar_url as user_avatar
        FROM comments c
        LEFT JOIN users u ON c.user_id = u.id
        WHERE c.deck_id = ? AND c.parent_id IS NULL
        ORDER BY c.created_at DESC
    """, (deck_id,))
    
    comments = []
    for row in cursor.fetchall():
        # Fetch replies
        cursor.execute("""
            SELECT c.*, u.name as user_name, u.avatar_url as user_avatar
            FROM comments c
            LEFT JOIN users u ON c.user_id = u.id
            WHERE c.parent_id = ?
            ORDER BY c.created_at ASC
        """, (row[0],))
        
        replies = [
            {
                "id": r[0],
                "deck_id": r[1],
                "card_id": r[2],
                "block_id": r[3],
                "user_id": r[4],
                "parent_id": r[5],
                "text": r[6],
                "resolved": bool(r[7]),
                "created_at": r[8],
                "updated_at": r[9],
                "user_name": r[10],
                "user_avatar": r[11]
            }
            for r in cursor.fetchall()
        ]
        
        comments.append({
            "id": row[0],
            "deck_id": row[1],
            "card_id": row[2],
            "block_id": row[3],
            "user_id": row[4],
            "parent_id": row[5],
            "text": row[6],
            "resolved": bool(row[7]),
            "created_at": row[8],
            "updated_at": row[9],
            "user_name": row[10],
            "user_avatar": row[11],
            "replies": replies
        })
    
    return comments


@router.put("/comments/{comment_id}")
async def update_comment(
    comment_id: str,
    update: CommentUpdate,
    current_user: User = Depends(get_current_user)
):
    """Update a comment."""
    conn = get_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT user_id FROM comments WHERE id = ?", (comment_id,))
    row = cursor.fetchone()
    
    if not row:
        raise HTTPException(status_code=404, detail="Comment not found")
    
    if row[0] != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    now = datetime.utcnow().isoformat()
    cursor.execute("""
        UPDATE comments SET text = ?, updated_at = ? WHERE id = ?
    """, (update.text, now, comment_id))
    conn.commit()
    
    return {"id": comment_id, "text": update.text, "updated_at": now}


@router.delete("/comments/{comment_id}")
async def delete_comment(
    comment_id: str,
    current_user: User = Depends(get_current_user)
):
    """Delete a comment."""
    conn = get_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT user_id FROM comments WHERE id = ?", (comment_id,))
    row = cursor.fetchone()
    
    if not row:
        raise HTTPException(status_code=404, detail="Comment not found")
    
    if row[0] != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    cursor.execute("DELETE FROM comments WHERE id = ?", (comment_id,))
    conn.commit()
    
    return {"message": "Comment deleted"}


@router.post("/comments/{comment_id}/resolve")
async def resolve_comment(
    comment_id: str,
    current_user: User = Depends(get_current_user)
):
    """Mark a comment as resolved."""
    conn = get_connection()
    cursor = conn.cursor()
    
    now = datetime.utcnow().isoformat()
    cursor.execute("""
        UPDATE comments SET resolved = 1, updated_at = ? WHERE id = ?
    """, (now, comment_id))
    conn.commit()
    
    return {"id": comment_id, "resolved": True, "updated_at": now}
