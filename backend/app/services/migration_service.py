"""
Database Migration Service
Adds all missing tables to the SQLite database.
Run this to upgrade existing databases.
"""

import sqlite3
import logging
from pathlib import Path
from datetime import datetime

logger = logging.getLogger(__name__)

DATABASE_PATH = Path(__file__).parent.parent.parent / "data" / "deckforge.db"


def get_db_path() -> Path:
    """Get database path."""
    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    return DATABASE_PATH


def get_connection():
    """Get a database connection."""
    conn = sqlite3.connect(str(get_db_path()))
    conn.row_factory = sqlite3.Row
    return conn


def run_migrations():
    """Run all database migrations."""
    conn = get_connection()
    cursor = conn.cursor()
    
    migrations = [
        # 1. Email verifications table
        """
        CREATE TABLE IF NOT EXISTS email_verifications (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            email TEXT NOT NULL,
            token TEXT UNIQUE NOT NULL,
            expires_at TEXT NOT NULL,
            verified_at TEXT,
            created_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
        """,
        
        # 2. Password reset tokens table
        """
        CREATE TABLE IF NOT EXISTS password_reset_tokens (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            token TEXT UNIQUE NOT NULL,
            expires_at TEXT NOT NULL,
            used INTEGER DEFAULT 0,
            created_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
        """,
        
        # 3. Notifications table
        """
        CREATE TABLE IF NOT EXISTS notifications (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            type TEXT NOT NULL,
            title TEXT NOT NULL,
            body TEXT,
            link TEXT,
            read INTEGER DEFAULT 0,
            created_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
        """,
        
        # 4. Folders table
        """
        CREATE TABLE IF NOT EXISTS folders (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            name TEXT NOT NULL,
            parent_id TEXT,
            created_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (parent_id) REFERENCES folders(id) ON DELETE CASCADE
        )
        """,
        
        # 5. Add folder_id to presentations
        """
        ALTER TABLE presentations ADD COLUMN folder_id TEXT
        """,
        
        # 6. Add folder_id foreign key
        """
        CREATE INDEX IF NOT EXISTS idx_presentations_folder ON presentations(folder_id)
        """,
        
        # 7. Generation cache table
        """
        CREATE TABLE IF NOT EXISTS generation_cache (
            id TEXT PRIMARY KEY,
            topic_hash TEXT NOT NULL,
            config_hash TEXT NOT NULL,
            response_json TEXT NOT NULL,
            model TEXT,
            created_at TEXT NOT NULL,
            expires_at TEXT NOT NULL
        )
        """,
        
        # 8. Add indexes for generation cache
        """
        CREATE INDEX IF NOT EXISTS idx_gen_cache_topic ON generation_cache(topic_hash, config_hash)
        """,
        
        # 9. Media table
        """
        CREATE TABLE IF NOT EXISTS media (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            filename TEXT NOT NULL,
            url TEXT NOT NULL,
            file_type TEXT,
            file_size INTEGER,
            width INTEGER,
            height INTEGER,
            source TEXT DEFAULT 'upload',
            ai_prompt TEXT,
            created_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
        """,
        
        # 10. Index for media
        """
        CREATE INDEX IF NOT EXISTS idx_media_user ON media(user_id, created_at DESC)
        """,
        
        # 11. Comments table
        """
        CREATE TABLE IF NOT EXISTS comments (
            id TEXT PRIMARY KEY,
            deck_id TEXT NOT NULL,
            card_id TEXT,
            block_id TEXT,
            user_id TEXT NOT NULL,
            parent_id TEXT,
            text TEXT NOT NULL,
            resolved INTEGER DEFAULT 0,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (deck_id) REFERENCES presentations(id) ON DELETE CASCADE,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE
        )
        """,
        
        # 12. Index for comments
        """
        CREATE INDEX IF NOT EXISTS idx_comments_deck ON comments(deck_id)
        """,
        
        # 13. Collaborators table
        """
        CREATE TABLE IF NOT EXISTS deck_collaborators (
            id TEXT PRIMARY KEY,
            deck_id TEXT NOT NULL,
            user_id TEXT NOT NULL,
            role TEXT DEFAULT 'viewer',
            invited_by TEXT,
            invited_at TEXT NOT NULL,
            accepted_at TEXT,
            FOREIGN KEY (deck_id) REFERENCES presentations(id) ON DELETE CASCADE,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            UNIQUE(deck_id, user_id)
        )
        """,
        
        # 14. Index for collaborators
        """
        CREATE INDEX IF NOT EXISTS idx_collaborators_deck ON deck_collaborators(deck_id)
        """,
        
        # 15. Deck views analytics
        """
        CREATE TABLE IF NOT EXISTS deck_views (
            id TEXT PRIMARY KEY,
            deck_id TEXT NOT NULL,
            share_id TEXT,
            session_id TEXT NOT NULL,
            viewer_ip_hash TEXT,
            user_agent TEXT,
            referrer TEXT,
            country TEXT,
            device_type TEXT,
            started_at TEXT NOT NULL,
            ended_at TEXT,
            total_duration_ms INTEGER DEFAULT 0,
            FOREIGN KEY (deck_id) REFERENCES presentations(id) ON DELETE CASCADE
        )
        """,
        
        # 16. Index for deck views
        """
        CREATE INDEX IF NOT EXISTS idx_views_deck ON deck_views(deck_id, started_at DESC)
        """,
        
        # 17. Card views analytics
        """
        CREATE TABLE IF NOT EXISTS card_views (
            id TEXT PRIMARY KEY,
            session_id TEXT NOT NULL,
            card_id TEXT NOT NULL,
            deck_id TEXT NOT NULL,
            duration_ms INTEGER DEFAULT 0,
            viewed_at TEXT NOT NULL,
            FOREIGN KEY (session_id) REFERENCES deck_views(id) ON DELETE CASCADE
        )
        """,
        
        # 18. Usage log table
        """
        CREATE TABLE IF NOT EXISTS usage_log (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            action TEXT NOT NULL,
            model TEXT,
            tokens_used INTEGER DEFAULT 0,
            created_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
        """,
        
        # 19. Index for usage log
        """
        CREATE INDEX IF NOT EXISTS idx_usage_user ON usage_log(user_id, created_at DESC)
        """,
        
        # 20. Add is_public and share_id columns if not exist
        """
        CREATE INDEX IF NOT EXISTS idx_presentations_share ON presentations(is_deleted)
        """,
        
        # 21. Templates table
        """
        CREATE TABLE IF NOT EXISTS templates (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT,
            category TEXT,
            thumbnail_url TEXT,
            theme_json TEXT NOT NULL,
            outline_json TEXT NOT NULL,
            is_premium INTEGER DEFAULT 0,
            usage_count INTEGER DEFAULT 0,
            created_by TEXT,
            is_public INTEGER DEFAULT 1,
            created_at TEXT NOT NULL,
            FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
        )
        """,
        
        # 22. AI conversations for editing
        """
        CREATE TABLE IF NOT EXISTS ai_conversations (
            id TEXT PRIMARY KEY,
            deck_id TEXT,
            card_id TEXT,
            messages_json TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (deck_id) REFERENCES presentations(id) ON DELETE CASCADE
        )
        """,
        
        # 23. Index for notifications
        """
        CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, read, created_at DESC)
        """,
    ]
    
    for i, migration in enumerate(migrations):
        try:
            cursor.execute(migration)
            logger.info(f"Migration {i+1} completed successfully")
        except sqlite3.OperationalError as e:
            if "duplicate column name" in str(e).lower() or "already exists" in str(e).lower():
                logger.debug(f"Migration {i+1} skipped (already exists)")
            else:
                logger.warning(f"Migration {i+1} warning: {e}")
    
    conn.commit()
    conn.close()
    logger.info("All migrations completed")


def add_missing_columns():
    """Add missing columns to existing tables."""
    conn = get_connection()
    cursor = conn.cursor()
    
    # Check existing columns in users table
    cursor.execute("PRAGMA table_info(users)")
    user_columns = {row[1] for row in cursor.fetchall()}
    
    # Add missing columns to users
    if "email_verified" not in user_columns:
        try:
            cursor.execute("ALTER TABLE users ADD COLUMN email_verified INTEGER DEFAULT 0")
            logger.info("Added email_verified to users")
        except sqlite3.OperationalError:
            pass
    
    if "onboarding_completed" not in user_columns:
        try:
            cursor.execute("ALTER TABLE users ADD COLUMN onboarding_completed INTEGER DEFAULT 0")
            logger.info("Added onboarding_completed to users")
        except sqlite3.OperationalError:
            pass
    
    if "use_case" not in user_columns:
        try:
            cursor.execute("ALTER TABLE users ADD COLUMN use_case TEXT")
            logger.info("Added use_case to users")
        except sqlite3.OperationalError:
            pass
    
    if "stripe_customer_id" not in user_columns:
        try:
            cursor.execute("ALTER TABLE users ADD COLUMN stripe_customer_id TEXT")
            cursor.execute("ALTER TABLE users ADD COLUMN stripe_subscription_id TEXT")
            cursor.execute("ALTER TABLE users ADD COLUMN plan_expires_at TEXT")
            logger.info("Added billing columns to users")
        except sqlite3.OperationalError:
            pass
    
    # Check existing columns in presentations table
    cursor.execute("PRAGMA table_info(presentations)")
    pres_columns = {row[1] for row in cursor.fetchall()}
    
    # Add missing columns to presentations
    if "is_pinned" not in pres_columns:
        try:
            cursor.execute("ALTER TABLE presentations ADD COLUMN is_pinned INTEGER DEFAULT 0")
            cursor.execute("ALTER TABLE presentations ADD COLUMN is_favorited INTEGER DEFAULT 0")
            logger.info("Added pinning columns to presentations")
        except sqlite3.OperationalError:
            pass
    
    conn.commit()
    conn.close()


def initialize_default_data():
    """Initialize default data like templates."""
    conn = get_connection()
    cursor = conn.cursor()
    
    # Check if templates exist
    cursor.execute("SELECT COUNT(*) FROM templates")
    count = cursor.fetchone()[0]
    
    if count == 0:
        # Insert default templates
        now = datetime.utcnow().isoformat()
        
        templates = [
            {
                "id": "pitch-deck",
                "name": "Startup Pitch Deck",
                "description": "10-card pitch deck for investors",
                "category": "business",
                "theme_json": '{"id": "midnight", "name": "Midnight", "colors": {"primary": "#6366f1", "background": "#0a0a0f"}, "mode": "dark"}',
                "outline_json": '[{"title": "Company Name", "layout": "hero-image-full"}, {"title": "The Problem", "layout": "two-column"}, {"title": "The Solution", "layout": "hero-image-right"}, {"title": "Market Size", "layout": "full"}, {"title": "Business Model", "layout": "two-column"}, {"title": "Traction", "layout": "full"}, {"title": "Team", "layout": "three-column"}, {"title": "Competitive Advantage", "layout": "comparison"}, {"title": "Financial Projections", "layout": "full"}, {"title": "The Ask", "layout": "hero-image-full"}]'
            },
            {
                "id": "quarterly-review",
                "name": "Quarterly Business Review",
                "description": "QBR presentation with key metrics",
                "category": "business",
                "theme_json": '{"id": "obsidian", "name": "Obsidian", "mode": "dark"}',
                "outline_json": '[{"title": "Q1 2024 Review", "layout": "full"}, {"title": "Key Wins", "layout": "two-column"}, {"title": "Metrics Dashboard", "layout": "full"}, {"title": "Challenges", "layout": "two-column"}, {"title": "Next Quarter Goals", "layout": "full"}]'
            },
            {
                "id": "product-launch",
                "name": "Product Launch",
                "description": "Launch a new product or feature",
                "category": "product",
                "theme_json": '{"id": "arctic", "name": "Arctic", "mode": "light"}',
                "outline_json": '[{"title": "Introducing [Product]", "layout": "hero-image-full"}, {"title": "The Problem", "layout": "two-column"}, {"title": "Our Solution", "layout": "hero-image-left"}, {"title": "Key Features", "layout": "three-column"}, {"title": "How It Works", "layout": "full"}, {"title": "Get Started", "layout": "hero-image-full"}]'
            },
            {
                "id": "educational",
                "name": "Educational Lesson",
                "description": "Teach a concept with visuals",
                "category": "education",
                "theme_json": '{"id": "arctic", "name": "Arctic", "mode": "light"}',
                "outline_json": '[{"title": "Topic Introduction", "layout": "full"}, {"title": "Key Concept 1", "layout": "two-column"}, {"title": "Key Concept 2", "layout": "two-column"}, {"title": "Key Concept 3", "layout": "two-column"}, {"title": "Summary & Takeaways", "layout": "full"}]'
            },
            {
                "id": "sales-proposal",
                "name": "Sales Proposal",
                "description": "Win a deal with a compelling proposal",
                "category": "sales",
                "theme_json": '{"id": "obsidian", "name": "Obsidian", "mode": "dark"}',
                "outline_json": '[{"title": "Proposal for [Company]", "layout": "full"}, {"title": "Understanding Your Needs", "layout": "two-column"}, {"title": "Our Approach", "layout": "hero-image-right"}, {"title": "Solution Overview", "layout": "full"}, {"title": "Investment", "layout": "two-column"}, {"title": "Next Steps", "layout": "full"}]'
            },
            {
                "id": "team-meeting",
                "name": "Team Meeting",
                "description": "Weekly or monthly team sync",
                "category": "internal",
                "theme_json": '{"id": "midnight", "name": "Midnight", "mode": "dark"}',
                "outline_json": '[{"title": "Team Sync", "layout": "full"}, {"title": "Updates", "layout": "bullets"}, {"title": "Discussion Points", "layout": "two-column"}, {"title": "Action Items", "layout": "full"}]'
            },
            {
                "id": "case-study",
                "name": "Case Study",
                "description": "Present a customer success story",
                "category": "marketing",
                "theme_json": '{"id": "midnight", "name": "Midnight", "mode": "dark"}',
                "outline_json": '[{"title": "[Company] Success Story", "layout": "hero-image-full"}, {"title": "The Challenge", "layout": "two-column"}, {"title": "Our Solution", "layout": "hero-image-left"}, {"title": "Results", "layout": "stats-grid"}, {"title": "Key Takeaways", "layout": "full"}]'
            },
            {
                "id": "webinar",
                "name": "Webinar Presentation",
                "description": "Engaging webinar or workshop deck",
                "category": "education",
                "theme_json": '{"id": "midnight", "name": "Midnight", "mode": "dark"}',
                "outline_json": '[{"title": "Welcome", "layout": "full"}, {"title": "Agenda", "layout": "bullets"}, {"title": "Main Topic 1", "layout": "two-column"}, {"title": "Main Topic 2", "layout": "two-column"}, {"title": "Q&A", "layout": "full"}, {"title": "Thank You", "layout": "hero-image-full"}]'
            },
        ]
        
        for template in templates:
            cursor.execute("""
                INSERT INTO templates (id, name, description, category, theme_json, outline_json, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            """, (
                template["id"],
                template["name"],
                template["description"],
                template["category"],
                template["theme_json"],
                template["outline_json"],
                now
            ))
        
        logger.info(f"Initialized {len(templates)} default templates")
    
    conn.commit()
    conn.close()


if __name__ == "__main__":
    import sys
    logging.basicConfig(level=logging.INFO)
    logger.info("Running database migrations...")
    run_migrations()
    add_missing_columns()
    initialize_default_data()
    logger.info("Database setup complete!")
