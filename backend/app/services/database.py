# backend/app/services/database.py
"""
Database Service
SQLite-based persistent storage for presentations and version history.
"""

import sqlite3
import json
import logging
from datetime import datetime
from pathlib import Path
from typing import Optional, List, Dict, Any
from contextlib import contextmanager
import uuid

logger = logging.getLogger(__name__)

DATABASE_PATH = Path(__file__).parent.parent.parent / "data" / "deckforge.db"


def get_db_path() -> Path:
    """Get database path, create directory if needed."""
    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    return DATABASE_PATH


@contextmanager
def get_connection():
    """Get a database connection."""
    conn = sqlite3.connect(str(get_db_path()))
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    except Exception as e:
        conn.rollback()
        raise e
    finally:
        conn.close()


def init_database():
    """Initialize the database schema."""
    with get_connection() as conn:
        cursor = conn.cursor()
        
        # Users table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                email TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                hashed_password TEXT NOT NULL,
                plan TEXT DEFAULT 'free',
                avatar_url TEXT,
                preferences_json TEXT DEFAULT '{}',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
        """)
        
        # User sessions for token management
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS user_sessions (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                access_token TEXT,
                refresh_token TEXT,
                device_info TEXT,
                created_at TEXT NOT NULL,
                expires_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        """)
        
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS presentations (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                title TEXT NOT NULL,
                description TEXT,
                thumbnail_url TEXT,
                topic TEXT,
                audience TEXT DEFAULT 'general',
                style TEXT DEFAULT 'modern',
                theme TEXT DEFAULT 'midnight',
                mode TEXT DEFAULT 'template',
                slides_json TEXT NOT NULL,
                metadata_json TEXT DEFAULT '{}',
                sharing_json TEXT DEFAULT '{}',
                is_deleted INTEGER DEFAULT 0,
                version INTEGER DEFAULT 1,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        """)
        
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS versions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                presentation_id TEXT NOT NULL,
                version_id TEXT NOT NULL,
                slides_json TEXT NOT NULL,
                action TEXT NOT NULL,
                author TEXT DEFAULT 'user',
                diff_summary TEXT,
                created_at TEXT NOT NULL,
                FOREIGN KEY (presentation_id) REFERENCES presentations(id)
            )
        """)
        
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS conversations (
                id TEXT PRIMARY KEY,
                presentation_id TEXT,
                messages_json TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                FOREIGN KEY (presentation_id) REFERENCES presentations(id)
            )
        """)
        
        cursor.execute("""
            CREATE INDEX IF NOT EXISTS idx_presentations_user 
            ON presentations(user_id)
        """)
        
        cursor.execute("""
            CREATE INDEX IF NOT EXISTS idx_presentations_updated 
            ON presentations(updated_at)
        """)
        
        cursor.execute("""
            CREATE INDEX IF NOT EXISTS idx_user_sessions_user 
            ON user_sessions(user_id)
        """)
        
        logger.info("Database initialized successfully")


class UserStorage:
    """Storage for users."""
    
    @staticmethod
    def create(email: str, name: str, hashed_password: str) -> str:
        """Create a new user."""
        import uuid
        user_id = str(uuid.uuid4())[:12]
        now = datetime.utcnow().isoformat()
        
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO users (id, email, name, hashed_password, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?)
            """, (user_id, email, name, hashed_password, now, now))
        
        logger.info(f"Created user: {email}")
        return user_id
    
    @staticmethod
    def get_by_email(email: str) -> Optional[Dict]:
        """Get user by email."""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT * FROM users WHERE email = ?
            """, (email,))
            
            row = cursor.fetchone()
            if not row:
                return None
            
            return {
                "id": row["id"],
                "email": row["email"],
                "name": row["name"],
                "hashed_password": row["hashed_password"],
                "plan": row["plan"],
                "avatar_url": row["avatar_url"],
                "preferences": json.loads(row["preferences_json"]) if row["preferences_json"] else {},
                "created_at": row["created_at"],
                "updated_at": row["updated_at"]
            }
    
    @staticmethod
    def get_by_id(user_id: str) -> Optional[Dict]:
        """Get user by ID."""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT * FROM users WHERE id = ?
            """, (user_id,))
            
            row = cursor.fetchone()
            if not row:
                return None
            
            return {
                "id": row["id"],
                "email": row["email"],
                "name": row["name"],
                "hashed_password": row["hashed_password"],
                "plan": row["plan"],
                "avatar_url": row["avatar_url"],
                "preferences": json.loads(row["preferences_json"]) if row["preferences_json"] else {},
                "created_at": row["created_at"],
                "updated_at": row["updated_at"]
            }
    
    @staticmethod
    def update(user_id: str, **kwargs) -> bool:
        """Update user fields."""
        updates = []
        params = []
        
        for key, value in kwargs.items():
            if key == "preferences":
                updates.append("preferences_json = ?")
                params.append(json.dumps(value))
            elif key in ("email", "name", "plan", "avatar_url"):
                updates.append(f"{key} = ?")
                params.append(value)
        
        if not updates:
            return False
        
        updates.append("updated_at = ?")
        params.append(datetime.utcnow().isoformat())
        params.append(user_id)
        
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(f"""
                UPDATE users SET {', '.join(updates)}
                WHERE id = ?
            """, params)
            
            return cursor.rowcount > 0
    
    @staticmethod
    def update_password(user_id: str, hashed_password: str) -> bool:
        """Update user password."""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                UPDATE users SET hashed_password = ?, updated_at = ?
                WHERE id = ?
            """, (hashed_password, datetime.utcnow().isoformat(), user_id))
            return cursor.rowcount > 0


class PresentationStorage:
    """Storage for presentations."""
    
    @staticmethod
    def create(presentation_id: str, user_id: str, title: str, slides: List[Dict], 
               theme: str = "midnight", mode: str = "template", 
               topic: str = "", audience: str = "general", style: str = "modern",
               description: str = "") -> str:
        """Create a new presentation."""
        now = datetime.utcnow().isoformat()
        
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO presentations (id, user_id, title, description, topic, audience, style, theme, mode, slides_json, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (presentation_id, user_id, title, description, topic, audience, style, theme, mode, json.dumps(slides), now, now))
        
        logger.info(f"Created presentation: {presentation_id}")
        return presentation_id
    
    @staticmethod
    def get(presentation_id: str) -> Optional[Dict]:
        """Get a presentation by ID."""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT * FROM presentations WHERE id = ? AND is_deleted = 0
            """, (presentation_id,))
            
            row = cursor.fetchone()
            if not row:
                return None
            
            return {
                "id": row["id"],
                "user_id": row["user_id"],
                "title": row["title"],
                "description": row["description"],
                "thumbnail_url": row["thumbnail_url"],
                "topic": row["topic"],
                "audience": row["audience"],
                "style": row["style"],
                "theme": row["theme"],
                "mode": row["mode"],
                "slides": json.loads(row["slides_json"]),
                "metadata": json.loads(row["metadata_json"]) if row["metadata_json"] else {},
                "sharing": json.loads(row["sharing_json"]) if row["sharing_json"] else {},
                "is_deleted": bool(row["is_deleted"]),
                "version": row["version"],
                "created_at": row["created_at"],
                "updated_at": row["updated_at"]
            }
    
    @staticmethod
    def update(presentation_id: str, title: str = None, slides: List[Dict] = None,
               theme: str = None, mode: str = None, user_id: str = None,
               topic: str = None, audience: str = None, style: str = None,
               description: str = None, sharing: Dict = None, metadata: Dict = None) -> bool:
        """Update a presentation."""
        updates = []
        params = []
        
        if title is not None:
            updates.append("title = ?")
            params.append(title)
        if slides is not None:
            updates.append("slides_json = ?")
            params.append(json.dumps(slides))
            updates.append("version = version + 1")
        if theme is not None:
            updates.append("theme = ?")
            params.append(theme)
        if mode is not None:
            updates.append("mode = ?")
            params.append(mode)
        if user_id is not None:
            updates.append("user_id = ?")
            params.append(user_id)
        if topic is not None:
            updates.append("topic = ?")
            params.append(topic)
        if audience is not None:
            updates.append("audience = ?")
            params.append(audience)
        if style is not None:
            updates.append("style = ?")
            params.append(style)
        if description is not None:
            updates.append("description = ?")
            params.append(description)
        if sharing is not None:
            updates.append("sharing_json = ?")
            params.append(json.dumps(sharing))
        if metadata is not None:
            updates.append("metadata_json = ?")
            params.append(json.dumps(metadata))
        
        if not updates:
            return False
        
        updates.append("updated_at = ?")
        params.append(datetime.utcnow().isoformat())
        params.append(presentation_id)
        
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(f"""
                UPDATE presentations SET {', '.join(updates)}
                WHERE id = ?
            """, params)
            
            return cursor.rowcount > 0
    
    @staticmethod
    def soft_delete(presentation_id: str) -> bool:
        """Soft delete a presentation."""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                UPDATE presentations SET is_deleted = 1, updated_at = ?
                WHERE id = ?
            """, (datetime.utcnow().isoformat(), presentation_id))
            return cursor.rowcount > 0
    
    @staticmethod
    def list_by_user(user_id: str, limit: int = 50, offset: int = 0) -> List[Dict]:
        """List all presentations for a user."""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT id, user_id, title, description, thumbnail_url, topic, 
                       audience, style, theme, mode, is_deleted, version, 
                       created_at, updated_at
                FROM presentations
                WHERE user_id = ? AND is_deleted = 0
                ORDER BY updated_at DESC
                LIMIT ? OFFSET ?
            """, (user_id, limit, offset))
            
            return [
                {
                    "id": row["id"],
                    "user_id": row["user_id"],
                    "title": row["title"],
                    "description": row["description"],
                    "thumbnail_url": row["thumbnail_url"],
                    "topic": row["topic"],
                    "audience": row["audience"],
                    "style": row["style"],
                    "theme": row["theme"],
                    "mode": row["mode"],
                    "is_deleted": bool(row["is_deleted"]),
                    "version": row["version"],
                    "created_at": row["created_at"],
                    "updated_at": row["updated_at"]
                }
                for row in cursor.fetchall()
            ]
    
    @staticmethod
    def list_all(limit: int = 50, offset: int = 0) -> List[Dict]:
        """List all presentations."""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT id, user_id, title, description, thumbnail_url, topic, 
                       audience, style, theme, mode, is_deleted, version,
                       created_at, updated_at
                FROM presentations
                WHERE is_deleted = 0
                ORDER BY updated_at DESC
                LIMIT ? OFFSET ?
            """, (limit, offset))
            
            return [
                {
                    "id": row["id"],
                    "user_id": row["user_id"],
                    "title": row["title"],
                    "description": row["description"],
                    "thumbnail_url": row["thumbnail_url"],
                    "topic": row["topic"],
                    "audience": row["audience"],
                    "style": row["style"],
                    "theme": row["theme"],
                    "mode": row["mode"],
                    "is_deleted": bool(row["is_deleted"]),
                    "version": row["version"],
                    "created_at": row["created_at"],
                    "updated_at": row["updated_at"]
                }
                for row in cursor.fetchall()
            ]
    
    @staticmethod
    def search(user_id: str, query: str, limit: int = 20) -> List[Dict]:
        """Search presentations by title or topic."""
        with get_connection() as conn:
            cursor = conn.cursor()
            search_pattern = f"%{query}%"
            cursor.execute("""
                SELECT id, user_id, title, description, thumbnail_url, topic,
                       audience, style, theme, mode, is_deleted, version,
                       created_at, updated_at
                FROM presentations
                WHERE user_id = ? AND is_deleted = 0 
                AND (title LIKE ? OR topic LIKE ? OR description LIKE ?)
                ORDER BY updated_at DESC
                LIMIT ?
            """, (user_id, search_pattern, search_pattern, search_pattern, limit))
            
            return [
                {
                    "id": row["id"],
                    "user_id": row["user_id"],
                    "title": row["title"],
                    "description": row["description"],
                    "thumbnail_url": row["thumbnail_url"],
                    "topic": row["topic"],
                    "audience": row["audience"],
                    "style": row["style"],
                    "theme": row["theme"],
                    "mode": row["mode"],
                    "is_deleted": bool(row["is_deleted"]),
                    "version": row["version"],
                    "created_at": row["created_at"],
                    "updated_at": row["updated_at"]
                }
                for row in cursor.fetchall()
            ]
    
    @staticmethod
    def delete(presentation_id: str) -> bool:
        """Hard delete a presentation (permanent)."""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("DELETE FROM presentations WHERE id = ?", (presentation_id,))
            return cursor.rowcount > 0
    
    @staticmethod
    def get_shared(share_id: str) -> Optional[Dict]:
        """Get a shared presentation by share_id."""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT * FROM presentations 
                WHERE is_deleted = 0
            """)
            
            rows = cursor.fetchall()
            for row in rows:
                sharing = json.loads(row["sharing_json"]) if row["sharing_json"] else {}
                if sharing.get("is_public") and sharing.get("share_id") == share_id:
                    return {
                        "id": row["id"],
                        "user_id": row["user_id"],
                        "title": row["title"],
                        "description": row["description"],
                        "thumbnail_url": row["thumbnail_url"],
                        "topic": row["topic"],
                        "audience": row["audience"],
                        "style": row["style"],
                        "theme": row["theme"],
                        "mode": row["mode"],
                        "slides": json.loads(row["slides_json"]),
                        "metadata": json.loads(row["metadata_json"]) if row["metadata_json"] else {},
                        "sharing": sharing,
                        "created_at": row["created_at"],
                        "updated_at": row["updated_at"]
                    }
            return None


class VersionStorage:
    """Storage for presentation versions."""
    
    @staticmethod
    def create_version(presentation_id: str, slides: List[Dict],
                       action: str, author: str = "user",
                       diff_summary: str = None) -> str:
        """Create a new version."""
        version_id = str(uuid.uuid4())[:8]
        now = datetime.utcnow().isoformat()
        
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO versions (presentation_id, version_id, slides_json, action, author, diff_summary, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            """, (presentation_id, version_id, json.dumps(slides), action, author, diff_summary, now))
        
        logger.info(f"Created version {version_id} for presentation {presentation_id}")
        return version_id
    
    @staticmethod
    def get_versions(presentation_id: str) -> List[Dict]:
        """Get all versions for a presentation."""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT version_id, action, author, diff_summary, created_at
                FROM versions
                WHERE presentation_id = ?
                ORDER BY created_at DESC
            """, (presentation_id,))
            
            return [
                {
                    "version_id": row["version_id"],
                    "action": row["action"],
                    "author": row["author"],
                    "diff_summary": row["diff_summary"],
                    "created_at": row["created_at"]
                }
                for row in cursor.fetchall()
            ]
    
    @staticmethod
    def get_version(presentation_id: str, version_id: str) -> Optional[Dict]:
        """Get a specific version."""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT slides_json, action, author, diff_summary, created_at
                FROM versions
                WHERE presentation_id = ? AND version_id = ?
            """, (presentation_id, version_id))
            
            row = cursor.fetchone()
            if not row:
                return None
            
            return {
                "slides": json.loads(row["slides_json"]),
                "action": row["action"],
                "author": row["author"],
                "diff_summary": row["diff_summary"],
                "created_at": row["created_at"]
            }


class ConversationStorage:
    """Storage for chat conversations."""
    
    @staticmethod
    def create(presentation_id: str = None) -> str:
        """Create a new conversation."""
        conversation_id = str(uuid.uuid4())
        now = datetime.utcnow().isoformat()
        
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO conversations (id, presentation_id, messages_json, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?)
            """, (conversation_id, presentation_id, "[]", now, now))
        
        return conversation_id
    
    @staticmethod
    def add_message(conversation_id: str, role: str, content: str):
        """Add a message to a conversation."""
        conversation = ConversationStorage.get(conversation_id)
        if not conversation:
            return
        
        messages = conversation["messages"]
        messages.append({
            "role": role,
            "content": content,
            "timestamp": datetime.utcnow().isoformat()
        })
        
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                UPDATE conversations 
                SET messages_json = ?, updated_at = ?
                WHERE id = ?
            """, (json.dumps(messages), datetime.utcnow().isoformat(), conversation_id))
    
    @staticmethod
    def get(conversation_id: str) -> Optional[Dict]:
        """Get a conversation."""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT * FROM conversations WHERE id = ?
            """, (conversation_id,))
            
            row = cursor.fetchone()
            if not row:
                return None
            
            return {
                "id": row["id"],
                "presentation_id": row["presentation_id"],
                "messages": json.loads(row["messages_json"]),
                "created_at": row["created_at"],
                "updated_at": row["updated_at"]
            }
    
    @staticmethod
    def get_by_presentation(presentation_id: str) -> List[Dict]:
        """Get all conversations for a presentation."""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT id, messages_json, created_at, updated_at
                FROM conversations
                WHERE presentation_id = ?
                ORDER BY updated_at DESC
            """, (presentation_id,))
            
            return [
                {
                    "id": row["id"],
                    "messages": json.loads(row["messages_json"]),
                    "created_at": row["created_at"],
                    "updated_at": row["updated_at"]
                }
                for row in cursor.fetchall()
            ]


storage = {
    "users": UserStorage,
    "presentations": PresentationStorage,
    "versions": VersionStorage,
    "conversations": ConversationStorage
}
