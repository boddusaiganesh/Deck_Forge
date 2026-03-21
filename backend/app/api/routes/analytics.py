"""
Analytics API Routes
"""

import uuid
import logging
from datetime import datetime, timedelta
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import JSONResponse

from app.services.database import get_connection, UserStorage
from app.services.auth_service import get_current_user, User

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["analytics"])


@router.get("/decks/{deck_id}/analytics")
async def get_deck_analytics(
    deck_id: str,
    days: int = Query(default=30, ge=1, le=365),
    current_user: User = Depends(get_current_user)
):
    """Get analytics for a deck."""
    conn = get_connection()
    cursor = conn.cursor()
    
    # Verify ownership
    cursor.execute("SELECT user_id FROM presentations WHERE id = ?", (deck_id,))
    row = cursor.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Deck not found")
    if row[0] != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    since = (datetime.utcnow() - timedelta(days=days)).isoformat()
    
    # Total views
    cursor.execute("""
        SELECT COUNT(*) FROM deck_views WHERE deck_id = ? AND started_at >= ?
    """, (deck_id, since))
    total_views = cursor.fetchone()[0] or 0
    
    # Unique viewers
    cursor.execute("""
        SELECT COUNT(DISTINCT viewer_ip_hash) FROM deck_views 
        WHERE deck_id = ? AND started_at >= ? AND viewer_ip_hash IS NOT NULL
    """, (deck_id, since))
    unique_viewers = cursor.fetchone()[0] or 0
    
    # Average duration
    cursor.execute("""
        SELECT AVG(total_duration_ms) FROM deck_views 
        WHERE deck_id = ? AND started_at >= ? AND total_duration_ms > 0
    """, (deck_id, since))
    avg_duration_ms = cursor.fetchone()[0] or 0
    avg_duration_seconds = avg_duration_ms / 1000 if avg_duration_ms else 0
    
    # Daily views
    cursor.execute("""
        SELECT DATE(started_at) as date, COUNT(*) as views
        FROM deck_views
        WHERE deck_id = ? AND started_at >= ?
        GROUP BY DATE(started_at)
        ORDER BY date DESC
        LIMIT 30
    """, (deck_id, since))
    daily_views = [{"date": str(r[0]), "views": r[1]} for r in cursor.fetchall()]
    
    # Top referrers
    cursor.execute("""
        SELECT COALESCE(referrer, 'direct') as source, COUNT(*) as count
        FROM deck_views
        WHERE deck_id = ? AND started_at >= ?
        GROUP BY source
        ORDER BY count DESC
        LIMIT 10
    """, (deck_id, since))
    top_referrers = [{"source": r[0] or "direct", "count": r[1]} for r in cursor.fetchall()]
    
    # Geographic data
    cursor.execute("""
        SELECT country, COUNT(*) as count
        FROM deck_views
        WHERE deck_id = ? AND started_at >= ? AND country IS NOT NULL
        GROUP BY country
        ORDER BY count DESC
        LIMIT 10
    """, (deck_id, since))
    geographic = [{"country": r[0], "count": r[1]} for r in cursor.fetchall()]
    
    return {
        "total_views": total_views,
        "unique_viewers": unique_viewers,
        "avg_duration_seconds": round(avg_duration_seconds, 1),
        "card_analytics": [],
        "daily_views": daily_views,
        "top_referrers": top_referrers,
        "geographic": geographic
    }


@router.post("/analytics/view")
async def track_view(
    deck_id: str,
    session_id: str,
    current_user: User = Depends(get_current_user)
):
    """Track a view event."""
    conn = get_connection()
    cursor = conn.cursor()
    
    view_id = str(uuid.uuid4())
    now = datetime.utcnow().isoformat()
    
    # Get deck info
    cursor.execute("SELECT title FROM presentations WHERE id = ?", (deck_id,))
    deck = cursor.fetchone()
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")
    
    try:
        cursor.execute("""
            INSERT INTO deck_views (id, deck_id, session_id, started_at)
            VALUES (?, ?, ?, ?)
        """, (view_id, deck_id, session_id, now))
        conn.commit()
        
        return {"id": view_id, "status": "tracked"}
    except Exception as e:
        logger.error(f"Failed to track view: {e}")
        raise HTTPException(status_code=500, detail="Failed to track view")


@router.post("/analytics/card-view")
async def track_card_view(
    session_id: str,
    card_id: str,
    deck_id: str,
    duration_ms: int = 0,
    current_user: User = Depends(get_current_user)
):
    """Track a card view event."""
    conn = get_connection()
    cursor = conn.cursor()
    
    view_id = str(uuid.uuid4())
    now = datetime.utcnow().isoformat()
    
    try:
        cursor.execute("""
            INSERT INTO card_views (id, session_id, card_id, deck_id, duration_ms, viewed_at)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (view_id, session_id, card_id, deck_id, duration_ms, now))
        conn.commit()
        
        return {"id": view_id, "status": "tracked"}
    except Exception as e:
        logger.error(f"Failed to track card view: {e}")
        raise HTTPException(status_code=500, detail="Failed to track card view")


@router.post("/analytics/session-end")
async def end_session(
    session_id: str,
    deck_id: str,
    total_duration_ms: int,
    current_user: User = Depends(get_current_user)
):
    """End a viewing session and calculate total duration."""
    conn = get_connection()
    cursor = conn.cursor()
    
    try:
        cursor.execute("""
            UPDATE deck_views 
            SET ended_at = ?, total_duration_ms = ?
            WHERE session_id = ? AND deck_id = ?
        """, (datetime.utcnow().isoformat(), total_duration_ms, session_id, deck_id))
        conn.commit()
        
        return {"status": "session_ended"}
    except Exception as e:
        logger.error(f"Failed to end session: {e}")
        raise HTTPException(status_code=500, detail="Failed to end session")
