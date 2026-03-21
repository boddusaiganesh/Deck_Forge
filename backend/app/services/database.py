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

# ─── NEW STORAGE METHODS ──────────────────────────────────────────────────────

class NewPresentationStorage:
    """Enhanced storage with additional methods."""
    
    @staticmethod
    def create_presentation(
        user_id: str,
        title: str = "Untitled",
        description: str = None,
        theme: Dict = None,
        slides_json: str = "[]"
    ) -> str:
        """Create a new presentation with enhanced schema."""
        import uuid
        presentation_id = str(uuid.uuid4())
        now = datetime.utcnow().isoformat()
        
        theme_json = json.dumps(theme) if theme else json.dumps({
            "id": "midnight",
            "name": "Midnight",
            "colors": {
                "primary": "#6366f1",
                "background": "#0a0a0f"
            },
            "mode": "dark"
        })
        
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO presentations (
                    id, user_id, title, description, topic, audience, style, 
                    theme, mode, slides_json, metadata_json, sharing_json, 
                    version, created_at, updated_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                presentation_id, user_id, title, description or "", 
                "", "general", "modern",
                theme_json, "template", slides_json, "{}", "{}",
                1, now, now
            ))
        
        return presentation_id
    
    @staticmethod
    def get_presentation(presentation_id: str):
        """Get presentation - returns simple dict."""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT * FROM presentations WHERE id = ?
            """, (presentation_id,))
            
            row = cursor.fetchone()
            if not row:
                return None
            
            return PresentationRow(row)
    
    @staticmethod
    def get_user_presentations(user_id: str):
        """Get all presentations for user."""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT * FROM presentations 
                WHERE user_id = ? AND is_deleted = 0
                ORDER BY updated_at DESC
            """, (user_id,))
            
            return [PresentationRow(row) for row in cursor.fetchall()]
    
    @staticmethod
    def update_presentation(presentation_id: str, **updates):
        """Update presentation fields."""
        allowed_fields = {
            'title', 'description', 'theme', 'slides_json', 'mode',
            'is_deleted', 'deleted_at', 'version', 'is_public', 'share_id',
            'card_count', 'topic', 'audience', 'style'
        }
        
        set_clauses = []
        params = []
        
        for key, value in updates.items():
            if key in allowed_fields:
                if key == 'theme':
                    set_clauses.append("theme = ?")
                    params.append(json.dumps(value) if isinstance(value, dict) else value)
                elif key == 'slides_json':
                    set_clauses.append("slides_json = ?")
                    params.append(json.dumps(value) if isinstance(value, list) else value)
                elif key == 'is_public':
                    set_clauses.append("sharing_json = JSON_SET(COALESCE(sharing_json, '{}'), '$.is_public', ?)")
                    params.append(1 if value else 0)
                elif key == 'share_id':
                    set_clauses.append("sharing_json = JSON_SET(COALESCE(sharing_json, '{}'), '$.share_id', ?)")
                    params.append(value)
                else:
                    set_clauses.append(f"{key} = ?")
                    params.append(value)
        
        if not set_clauses:
            return
        
        set_clauses.append("updated_at = ?")
        params.append(datetime.utcnow().isoformat())
        params.append(presentation_id)
        
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(f"""
                UPDATE presentations SET {', '.join(set_clauses)}
                WHERE id = ?
            """, params)
    
    @staticmethod
    def duplicate_presentation(presentation_id: str, new_user_id: str) -> str:
        """Duplicate a presentation."""
        import uuid
        original = PresentationStorage.get(presentation_id)
        if not original:
            raise ValueError("Presentation not found")
        
        new_id = str(uuid.uuid4())
        now = datetime.utcnow().isoformat()
        
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO presentations (
                    id, user_id, title, description, topic, audience, style,
                    theme, mode, slides_json, metadata_json, sharing_json,
                    version, created_at, updated_at
                )
                SELECT ?, ?, title, description, topic, audience, style,
                       theme, mode, slides_json, metadata_json, '{}',
                       1, ?, ?
                FROM presentations WHERE id = ?
            """, (new_id, new_user_id, now, now, presentation_id))
        
        return new_id
    
    @staticmethod
    def get_presentation_by_share_id(share_id: str):
        """Get presentation by share_id."""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT * FROM presentations WHERE is_deleted = 0
            """)
            
            for row in cursor.fetchall():
                sharing = json.loads(row["sharing_json"] or "{}")
                if sharing.get("share_id") == share_id:
                    return PresentationRow(row)
        return None
    
    @staticmethod
    def create_share(
        presentation_id: str,
        share_id: str,
        is_public: bool = True,
        password_hash: str = None,
        allow_duplication: bool = True,
        allow_comments: bool = False,
        created_by: str = None
    ):
        """Create a share record."""
        import uuid
        share_uuid = str(uuid.uuid4())
        now = datetime.utcnow().isoformat()
        
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS deck_shares (
                    id TEXT PRIMARY KEY,
                    presentation_id TEXT NOT NULL,
                    share_id TEXT UNIQUE,
                    is_public INTEGER DEFAULT 1,
                    password_hash TEXT,
                    allow_duplication INTEGER DEFAULT 1,
                    allow_comments INTEGER DEFAULT 0,
                    created_by TEXT,
                    created_at TEXT
                )
            """)
            
            cursor.execute("""
                INSERT INTO deck_shares (
                    id, presentation_id, share_id, is_public, 
                    password_hash, allow_duplication, allow_comments,
                    created_by, created_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                share_uuid, presentation_id, share_id, 
                1 if is_public else 0,
                password_hash, 
                1 if allow_duplication else 0,
                1 if allow_comments else 0,
                created_by, now
            ))
    
    @staticmethod
    def get_versions(presentation_id: str):
        """Get version history."""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT * FROM versions
                WHERE presentation_id = ?
                ORDER BY created_at DESC
            """, (presentation_id,))
            
            return [VersionRow(row) for row in cursor.fetchall()]
    
    @staticmethod
    def get_version(version_id: str):
        """Get a specific version."""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT * FROM versions WHERE version_id = ?
            """, (version_id,))
            
            row = cursor.fetchone()
            if not row:
                return None
            return VersionRow(row)
    
    @staticmethod
    def get_user(user_id: str):
        """Get user by ID."""
        return UserStorage.get_by_id(user_id)
    
    @staticmethod
    def get_user_by_email(email: str):
        """Get user by email."""
        return UserStorage.get_by_email(email)
    
    @staticmethod
    def get_templates(category: str = None):
        """Get templates."""
        # Return built-in templates
        return get_default_templates(category)
    
    @staticmethod
    def get_template(template_id: str):
        """Get a template by ID."""
        templates = get_default_templates()
        for t in templates:
            if t["id"] == template_id:
                return TemplateRow(t)
        return None
    
    @staticmethod
    def increment_template_usage(template_id: str):
        """Increment template usage count."""
        pass
    
    @staticmethod
    def search_presentations(user_id: str, query: str):
        """Search user presentations."""
        return PresentationStorage.search(user_id, query)
    
    @staticmethod
    def search_templates(query: str):
        """Search templates."""
        templates = get_default_templates()
        query_lower = query.lower()
        return [t for t in templates if query_lower in t["name"].lower() or query_lower in (t.get("description") or "").lower()]
    
    @staticmethod
    def get_user_notifications(user_id: str):
        """Get user notifications."""
        return []
    
    @staticmethod
    def mark_notification_read(notification_id: str, user_id: str):
        """Mark notification as read."""
        pass
    
    @staticmethod
    def track_view(share_id: str, session_id: str):
        """Track a view."""
        import uuid
        view_id = str(uuid.uuid4())
        now = datetime.utcnow().isoformat()
        
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS deck_views (
                    id TEXT PRIMARY KEY,
                    share_id TEXT,
                    session_id TEXT,
                    started_at TEXT
                )
            """)
            
            cursor.execute("""
                INSERT INTO deck_views (id, share_id, session_id, started_at)
                VALUES (?, ?, ?, ?)
            """, (view_id, share_id, session_id, now))
        
        class ViewResult:
            def __init__(self, id):
                self.id = id
        return ViewResult(view_id)
    
    @staticmethod
    def track_card_view(session_id: str, card_id: str, duration_ms: int):
        """Track card view."""
        import uuid
        view_id = str(uuid.uuid4())
        now = datetime.utcnow().isoformat()
        
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS card_views (
                    id TEXT PRIMARY KEY,
                    session_id TEXT,
                    card_id TEXT,
                    duration_ms INTEGER,
                    viewed_at TEXT
                )
            """)
            
            cursor.execute("""
                INSERT INTO card_views (id, session_id, card_id, duration_ms, viewed_at)
                VALUES (?, ?, ?, ?, ?)
            """, (view_id, session_id, card_id, duration_ms, now))
    
    @staticmethod
    def get_deck_analytics(deck_id: str, days: int = 30):
        """Get deck analytics."""
        return {
            "total_views": 0,
            "unique_viewers": 0,
            "avg_duration_seconds": 0,
            "card_analytics": [],
            "daily_views": [],
            "top_referrers": [],
            "geographic": []
        }


class PresentationRow:
    """Presentation row wrapper with helper methods."""
    
    def __init__(self, row):
        self.row = row
        self.id = row["id"]
        self.user_id = row["user_id"]
        self.title = row["title"]
        self.description = row["description"]
        self.thumbnail_url = row.get("thumbnail_url")
        self.topic = row.get("topic", "")
        self.audience = row.get("audience", "general")
        self.style = row.get("style", "modern")
        self.theme = row.get("theme", "midnight")
        self.mode = row.get("mode", "template")
        self.version = row.get("version", 1)
        self.is_deleted = bool(row.get("is_deleted", 0))
        self.created_at = row.get("created_at")
        self.updated_at = row.get("updated_at")
        self.is_public = False
        
        # Parse sharing
        sharing_json = row.get("sharing_json", "{}")
        if isinstance(sharing_json, str):
            sharing = json.loads(sharing_json or "{}")
        else:
            sharing = sharing_json or {}
        self.share_id = sharing.get("share_id")
        self.is_public = sharing.get("is_public", False)
        self.share_password_hash = sharing.get("password_hash")
    
    def get_slides(self):
        """Get slides from JSON."""
        slides_json = self.row.get("slides_json", "[]")
        if isinstance(slides_json, str):
            return json.loads(slides_json)
        return slides_json or []
    
    def to_dict(self, include_slides=True):
        """Convert to dictionary."""
        result = {
            "id": self.id,
            "user_id": self.user_id,
            "title": self.title,
            "description": self.description,
            "thumbnail_url": self.thumbnail_url,
            "topic": self.topic,
            "audience": self.audience,
            "style": self.style,
            "theme": self.theme,
            "mode": self.mode,
            "is_public": self.is_public,
            "share_id": self.share_id,
            "version": self.version,
            "is_deleted": self.is_deleted,
            "created_at": self.created_at,
            "updated_at": self.updated_at,
            "metadata": json.loads(self.row.get("metadata_json", "{}") or "{}"),
            "sharing": json.loads(self.row.get("sharing_json", "{}") or "{}"),
        }
        if include_slides:
            result["slides"] = self.get_slides()
            result["card_count"] = len(result["slides"])
        return result


class VersionRow:
    """Version row wrapper."""
    
    def __init__(self, row):
        self.id = row.get("version_id") or row.get("id")
        self.presentation_id = row.get("presentation_id")
        self.version_number = row.get("version_number", 1)
        self.slides_json = row.get("slides_json")
        self.action = row.get("action", "Manual save")
        self.diff_summary = row.get("diff_summary")
        self.created_at = row.get("created_at")
    
    def to_dict(self):
        return {
            "id": self.id,
            "presentation_id": self.presentation_id,
            "version_number": self.version_number,
            "slides": json.loads(self.slides_json) if self.slides_json else [],
            "change_description": self.diff_summary or self.action,
            "created_at": self.created_at
        }


class TemplateRow:
    """Template row wrapper."""
    
    def __init__(self, data):
        self.id = data["id"]
        self.name = data["name"]
        self.description = data.get("description")
        self.category = data.get("category")
        self.thumbnail_url = data.get("thumbnail_url")
        self.theme = data.get("theme", {})
        self.outline = data.get("outline", [])
        self.is_premium = data.get("is_premium", False)
        self.usage_count = data.get("usage_count", 0)
        self.is_public = data.get("is_public", True)
    
    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "description": self.description,
            "category": self.category,
            "thumbnail_url": self.thumbnail_url,
            "theme": self.theme,
            "outline": self.outline,
            "is_premium": self.is_premium,
            "usage_count": self.usage_count,
            "is_public": self.is_public
        }


def get_default_templates(category: str = None) -> List[Dict]:
    """Get default templates."""
    templates = [
        {
            "id": "pitch-deck",
            "name": "Startup Pitch Deck",
            "category": "business",
            "description": "10-card pitch deck for investors",
            "thumbnail_url": "/templates/pitch-deck.png",
            "theme": {
                "id": "midnight",
                "name": "Midnight",
                "colors": {"primary": "#6366f1", "background": "#0a0a0f"},
                "mode": "dark"
            },
            "outline": [
                {"title": "Company Name", "layout": "hero-image-full"},
                {"title": "The Problem", "layout": "two-column"},
                {"title": "The Solution", "layout": "hero-image-right"},
                {"title": "Market Size", "layout": "full"},
                {"title": "Business Model", "layout": "two-column"},
                {"title": "Traction", "layout": "full"},
                {"title": "Team", "layout": "three-column"},
                {"title": "Competitive Advantage", "layout": "comparison"},
                {"title": "Financial Projections", "layout": "full"},
                {"title": "The Ask", "layout": "hero-image-full"},
            ]
        },
        {
            "id": "quarterly-review",
            "name": "Quarterly Business Review",
            "category": "business",
            "description": "QBR presentation with key metrics",
            "theme": {"id": "obsidian", "mode": "dark"},
            "outline": [
                {"title": "Q1 2024 Review", "layout": "full"},
                {"title": "Key Wins", "layout": "two-column"},
                {"title": "Metrics Dashboard", "layout": "full"},
                {"title": "Challenges", "layout": "two-column"},
                {"title": "Next Quarter Goals", "layout": "full"},
            ]
        },
        {
            "id": "product-launch",
            "name": "Product Launch",
            "category": "product",
            "description": "Launch a new product or feature",
            "theme": {"id": "dune", "mode": "light"},
            "outline": [
                {"title": "Introducing [Product]", "layout": "hero-image-full"},
                {"title": "The Problem", "layout": "two-column"},
                {"title": "Our Solution", "layout": "hero-image-left"},
                {"title": "Key Features", "layout": "three-column"},
                {"title": "How It Works", "layout": "full"},
                {"title": "Get Started", "layout": "hero-image-full"},
            ]
        },
        {
            "id": "educational",
            "name": "Educational Lesson",
            "category": "education",
            "description": "Teach a concept with visuals",
            "theme": {"id": "dune", "mode": "light"},
            "outline": [
                {"title": "Topic Introduction", "layout": "full"},
                {"title": "Key Concept 1", "layout": "two-column"},
                {"title": "Key Concept 2", "layout": "two-column"},
                {"title": "Key Concept 3", "layout": "two-column"},
                {"title": "Summary & Takeaways", "layout": "full"},
            ]
        },
        {
            "id": "sales-proposal",
            "name": "Sales Proposal",
            "category": "sales",
            "description": "Win a deal with a compelling proposal",
            "theme": {"id": "obsidian", "mode": "dark"},
            "outline": [
                {"title": "Proposal for [Company]", "layout": "full"},
                {"title": "Understanding Your Needs", "layout": "two-column"},
                {"title": "Our Approach", "layout": "hero-image-right"},
                {"title": "Solution Overview", "layout": "full"},
                {"title": "Investment", "layout": "two-column"},
                {"title": "Next Steps", "layout": "full"},
            ]
        },
    ]
    
    if category:
        templates = [t for t in templates if t.get("category") == category]
    
    return templates


# Replace PresentationStorage with enhanced version
PresentationStorage = NewPresentationStorage
