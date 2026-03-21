"""
Notification Service
Manages user notifications for comments, invites, exports, etc.
"""

import logging
import uuid
from typing import List, Dict, Any, Optional
from datetime import datetime

logger = logging.getLogger(__name__)


class NotificationService:
    """
    Service for managing user notifications.
    """
    
    def __init__(self, db):
        self.db = db
    
    async def create_notification(
        self,
        user_id: str,
        notification_type: str,
        title: str,
        body: str = None,
        link: str = None
    ) -> str:
        """Create a new notification."""
        notification_id = str(uuid.uuid4())
        now = datetime.utcnow().isoformat()
        
        try:
            cursor = self.db.cursor()
            cursor.execute("""
                INSERT INTO notifications (id, user_id, type, title, body, link, read, created_at)
                VALUES (?, ?, ?, ?, ?, ?, 0, ?)
            """, (notification_id, user_id, notification_type, title, body, link, now))
            self.db.commit()
            
            logger.info(f"Created notification {notification_id} for user {user_id}")
            return notification_id
        
        except Exception as e:
            logger.error(f"Failed to create notification: {e}")
            raise
    
    async def get_notifications(
        self,
        user_id: str,
        unread_only: bool = False,
        limit: int = 50
    ) -> List[Dict]:
        """Get user's notifications."""
        try:
            cursor = self.db.cursor()
            
            if unread_only:
                cursor.execute("""
                    SELECT id, type, title, body, link, read, created_at
                    FROM notifications
                    WHERE user_id = ? AND read = 0
                    ORDER BY created_at DESC
                    LIMIT ?
                """, (user_id, limit))
            else:
                cursor.execute("""
                    SELECT id, type, title, body, link, read, created_at
                    FROM notifications
                    WHERE user_id = ?
                    ORDER BY created_at DESC
                    LIMIT ?
                """, (user_id, limit))
            
            rows = cursor.fetchall()
            
            return [
                {
                    "id": row[0],
                    "type": row[1],
                    "title": row[2],
                    "body": row[3],
                    "link": row[4],
                    "read": bool(row[5]),
                    "created_at": row[6]
                }
                for row in rows
            ]
        
        except Exception as e:
            logger.error(f"Failed to get notifications: {e}")
            return []
    
    async def mark_as_read(
        self,
        notification_id: str,
        user_id: str
    ) -> bool:
        """Mark a notification as read."""
        try:
            cursor = self.db.cursor()
            cursor.execute("""
                UPDATE notifications SET read = 1
                WHERE id = ? AND user_id = ?
            """, (notification_id, user_id))
            self.db.commit()
            return cursor.rowcount > 0
        
        except Exception as e:
            logger.error(f"Failed to mark notification as read: {e}")
            return False
    
    async def mark_all_as_read(self, user_id: str) -> int:
        """Mark all notifications as read for a user."""
        try:
            cursor = self.db.cursor()
            cursor.execute("""
                UPDATE notifications SET read = 1
                WHERE user_id = ? AND read = 0
            """, (user_id,))
            self.db.commit()
            return cursor.rowcount
        
        except Exception as e:
            logger.error(f"Failed to mark all notifications as read: {e}")
            return 0
    
    async def delete_notification(
        self,
        notification_id: str,
        user_id: str
    ) -> bool:
        """Delete a notification."""
        try:
            cursor = self.db.cursor()
            cursor.execute("""
                DELETE FROM notifications
                WHERE id = ? AND user_id = ?
            """, (notification_id, user_id))
            self.db.commit()
            return cursor.rowcount > 0
        
        except Exception as e:
            logger.error(f"Failed to delete notification: {e}")
            return False
    
    async def get_unread_count(self, user_id: str) -> int:
        """Get count of unread notifications."""
        try:
            cursor = self.db.cursor()
            cursor.execute("""
                SELECT COUNT(*) FROM notifications
                WHERE user_id = ? AND read = 0
            """, (user_id,))
            return cursor.fetchone()[0]
        
        except Exception as e:
            logger.error(f"Failed to get unread count: {e}")
            return 0
    
    # ─── Notification Types ───────────────────────────────────────────────────
    
    async def notify_comment(
        self,
        deck_owner_id: str,
        commenter_name: str,
        deck_title: str,
        deck_id: str,
        comment_preview: str
    ):
        """Create notification for a new comment."""
        return await self.create_notification(
            user_id=deck_owner_id,
            notification_type="comment",
            title=f"{commenter_name} commented on '{deck_title[:50]}'",
            body=comment_preview[:200] if comment_preview else None,
            link=f"/deck/{deck_id}"
        )
    
    async def notify_collaboration_invite(
        self,
        invitee_id: str,
        inviter_name: str,
        deck_title: str,
        deck_id: str,
        role: str
    ):
        """Create notification for a collaboration invite."""
        return await self.create_notification(
            user_id=invitee_id,
            notification_type="invite",
            title=f"{inviter_name} invited you to collaborate",
            body=f"You've been invited to edit '{deck_title[:50]}' as {role}",
            link=f"/deck/{deck_id}/share"
        )
    
    async def notify_export_ready(
        self,
        user_id: str,
        deck_title: str,
        deck_id: str,
        export_format: str
    ):
        """Create notification when export is ready."""
        return await self.create_notification(
            user_id=user_id,
            notification_type="export_ready",
            title=f"Your export is ready!",
            body=f"'{deck_title[:50]}' has been exported as {export_format.upper()}",
            link=f"/deck/{deck_id}"
        )


class NotificationServiceWrapper:
    """Wrapper to make NotificationService async-compatible."""
    
    def __init__(self, db):
        self.db = db
        self._service = NotificationService(db)
    
    async def create_notification(self, user_id: str, notification_type: str, title: str, body: str = None, link: str = None):
        return await self._service.create_notification(user_id, notification_type, title, body, link)
    
    async def get_notifications(self, user_id: str, unread_only: bool = False, limit: int = 50):
        return await self._service.get_notifications(user_id, unread_only, limit)
    
    async def mark_as_read(self, notification_id: str, user_id: str):
        return await self._service.mark_as_read(notification_id, user_id)
    
    async def mark_all_as_read(self, user_id: str):
        return await self._service.mark_all_as_read(user_id)
    
    async def delete_notification(self, notification_id: str, user_id: str):
        return await self._service.delete_notification(notification_id, user_id)
    
    async def get_unread_count(self, user_id: str):
        return await self._service.get_unread_count(user_id)
    
    async def notify_comment(self, deck_owner_id: str, commenter_name: str, deck_title: str, deck_id: str, comment_preview: str):
        return await self._service.notify_comment(deck_owner_id, commenter_name, deck_title, deck_id, comment_preview)
    
    async def notify_collaboration_invite(self, invitee_id: str, inviter_name: str, deck_title: str, deck_id: str, role: str):
        return await self._service.notify_collaboration_invite(invitee_id, inviter_name, deck_title, deck_id, role)
    
    async def notify_export_ready(self, user_id: str, deck_title: str, deck_id: str, export_format: str):
        return await self._service.notify_export_ready(user_id, deck_title, deck_id, export_format)
