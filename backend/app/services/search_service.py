"""
Search Service
Full-text search across decks and templates.
"""

import logging
from typing import List, Dict, Any, Optional
from datetime import datetime

logger = logging.getLogger(__name__)


class SearchService:
    """
    Search service for finding decks and templates.
    Uses simple SQLite LIKE queries with ranking.
    """
    
    def __init__(self, db):
        self.db = db
    
    async def search(
        self,
        user_id: str,
        query: str,
        search_type: str = "all"
    ) -> Dict[str, List[Dict]]:
        """
        Search decks and templates.
        
        Args:
            user_id: The user's ID (for deck searches)
            query: Search query string
            search_type: 'all', 'decks', or 'templates'
        
        Returns:
            Dict with 'decks' and 'templates' keys
        """
        results = {"decks": [], "templates": []}
        
        if search_type in ("all", "decks"):
            results["decks"] = await self.search_decks(user_id, query)
        
        if search_type in ("all", "templates"):
            results["templates"] = await self.search_templates(query)
        
        return results
    
    async def search_decks(
        self,
        user_id: str,
        query: str,
        limit: int = 20
    ) -> List[Dict]:
        """Search user's decks by title, description, or topic."""
        try:
            cursor = self.db.cursor()
            
            search_pattern = f"%{query}%"
            cursor.execute("""
                SELECT 
                    id, title, description, topic, thumbnail_url,
                    theme, mode, card_count, updated_at
                FROM presentations
                WHERE user_id = ?
                  AND is_deleted = 0
                  AND (
                      title LIKE ? 
                      OR topic LIKE ? 
                      OR COALESCE(description, '') LIKE ?
                  )
                ORDER BY 
                    CASE 
                        WHEN title LIKE ? THEN 1
                        WHEN topic LIKE ? THEN 2
                        ELSE 3
                    END,
                    updated_at DESC
                LIMIT ?
            """, (
                user_id,
                search_pattern, search_pattern, search_pattern,
                search_pattern, search_pattern,
                limit
            ))
            
            rows = cursor.fetchall()
            
            return [
                {
                    "id": row[0],
                    "title": row[1],
                    "description": row[2],
                    "topic": row[3],
                    "thumbnail_url": row[4],
                    "theme": row[5],
                    "mode": row[6],
                    "card_count": row[7] or 0,
                    "updated_at": row[8],
                }
                for row in rows
            ]
        
        except Exception as e:
            logger.error(f"Search decks failed: {e}")
            return []
    
    async def search_templates(
        self,
        query: str,
        limit: int = 10
    ) -> List[Dict]:
        """Search templates by name, description, or category."""
        try:
            cursor = self.db.cursor()
            
            search_pattern = f"%{query}%"
            cursor.execute("""
                SELECT 
                    id, name, description, category, thumbnail_url
                FROM templates
                WHERE is_public = 1
                  AND (
                      name LIKE ?
                      OR COALESCE(description, '') LIKE ?
                      OR category LIKE ?
                  )
                ORDER BY usage_count DESC
                LIMIT ?
            """, (search_pattern, search_pattern, search_pattern, limit))
            
            rows = cursor.fetchall()
            
            return [
                {
                    "id": row[0],
                    "name": row[1],
                    "description": row[2],
                    "category": row[3],
                    "thumbnail_url": row[4],
                }
                for row in rows
            ]
        
        except Exception as e:
            logger.error(f"Search templates failed: {e}")
            return []
    
    async def get_recent_decks(
        self,
        user_id: str,
        limit: int = 10
    ) -> List[Dict]:
        """Get user's recently updated decks."""
        try:
            cursor = self.db.cursor()
            
            cursor.execute("""
                SELECT 
                    id, title, description, thumbnail_url,
                    updated_at
                FROM presentations
                WHERE user_id = ? AND is_deleted = 0
                ORDER BY updated_at DESC
                LIMIT ?
            """, (user_id, limit))
            
            rows = cursor.fetchall()
            
            return [
                {
                    "id": row[0],
                    "title": row[1],
                    "description": row[2],
                    "thumbnail_url": row[3],
                    "updated_at": row[4],
                }
                for row in rows
            ]
        
        except Exception as e:
            logger.error(f"Get recent decks failed: {e}")
            return []
    
    async def get_popular_templates(
        self,
        category: Optional[str] = None,
        limit: int = 10
    ) -> List[Dict]:
        """Get popular templates by usage count."""
        try:
            cursor = self.db.cursor()
            
            if category:
                cursor.execute("""
                    SELECT 
                        id, name, description, category, thumbnail_url,
                        is_premium, usage_count
                    FROM templates
                    WHERE is_public = 1 AND category = ?
                    ORDER BY usage_count DESC
                    LIMIT ?
                """, (category, limit))
            else:
                cursor.execute("""
                    SELECT 
                        id, name, description, category, thumbnail_url,
                        is_premium, usage_count
                    FROM templates
                    WHERE is_public = 1
                    ORDER BY usage_count DESC
                    LIMIT ?
                """, (limit,))
            
            rows = cursor.fetchall()
            
            return [
                {
                    "id": row[0],
                    "name": row[1],
                    "description": row[2],
                    "category": row[3],
                    "thumbnail_url": row[4],
                    "is_premium": bool(row[5]),
                    "usage_count": row[6],
                }
                for row in rows
            ]
        
        except Exception as e:
            logger.error(f"Get popular templates failed: {e}")
            return []


class SearchServiceWrapper:
    """Wrapper to make SearchService async-compatible."""
    
    def __init__(self, db):
        self.db = db
        self._service = SearchService(db)
    
    async def search(self, user_id: str, query: str, search_type: str = "all"):
        return await self._service.search(user_id, query, search_type)
    
    async def search_decks(self, user_id: str, query: str, limit: int = 20):
        return await self._service.search_decks(user_id, query, limit)
    
    async def search_templates(self, query: str, limit: int = 10):
        return await self._service.search_templates(query, limit)
    
    async def get_recent_decks(self, user_id: str, limit: int = 10):
        return await self._service.get_recent_decks(user_id, limit)
    
    async def get_popular_templates(self, category: str = None, limit: int = 10):
        return await self._service.get_popular_templates(category, limit)
