"""
Notifications API Routes
"""

import logging
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query

from app.services.database import get_connection
from app.services.auth_service import get_current_user, User
from app.services.notification_service import NotificationServiceWrapper

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["notifications"])


def get_notification_service():
    conn = get_connection()
    return NotificationServiceWrapper(conn)


@router.get("/notifications")
async def list_notifications(
    unread_only: bool = Query(default=False),
    limit: int = Query(default=50, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    notification_service: NotificationServiceWrapper = Depends(get_notification_service)
):
    """Get user's notifications."""
    notifications = await notification_service.get_notifications(
        current_user.id,
        unread_only=unread_only,
        limit=limit
    )
    
    unread_count = await notification_service.get_unread_count(current_user.id)
    
    return {
        "notifications": notifications,
        "unread_count": unread_count
    }


@router.get("/notifications/unread-count")
async def get_unread_count(
    current_user: User = Depends(get_current_user),
    notification_service: NotificationServiceWrapper = Depends(get_notification_service)
):
    """Get count of unread notifications."""
    count = await notification_service.get_unread_count(current_user.id)
    return {"unread_count": count}


@router.put("/notifications/{notification_id}/read")
async def mark_notification_read(
    notification_id: str,
    current_user: User = Depends(get_current_user),
    notification_service: NotificationServiceWrapper = Depends(get_notification_service)
):
    """Mark a notification as read."""
    success = await notification_service.mark_as_read(notification_id, current_user.id)
    
    if not success:
        raise HTTPException(status_code=404, detail="Notification not found")
    
    return {"status": "marked_read"}


@router.put("/notifications/read-all")
async def mark_all_read(
    current_user: User = Depends(get_current_user),
    notification_service: NotificationServiceWrapper = Depends(get_notification_service)
):
    """Mark all notifications as read."""
    count = await notification_service.mark_all_as_read(current_user.id)
    return {"marked_count": count}


@router.delete("/notifications/{notification_id}")
async def delete_notification(
    notification_id: str,
    current_user: User = Depends(get_current_user),
    notification_service: NotificationServiceWrapper = Depends(get_notification_service)
):
    """Delete a notification."""
    success = await notification_service.delete_notification(notification_id, current_user.id)
    
    if not success:
        raise HTTPException(status_code=404, detail="Notification not found")
    
    return {"status": "deleted"}
