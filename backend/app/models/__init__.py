# backend/app/models/__init__.py
"""Database models using SQLAlchemy ORM."""

from sqlalchemy import create_engine, Column, String, Integer, Boolean, DateTime, Text, ForeignKey, JSON, Float
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship, sessionmaker
from sqlalchemy.sql import func
from datetime import datetime
import uuid

Base = declarative_base()

def generate_uuid():
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    email = Column(String(255), unique=True, nullable=False, index=True)
    name = Column(String(255), nullable=False)
    password_hash = Column(String(255), nullable=True)
    avatar_url = Column(Text, nullable=True)
    plan = Column(String(20), default="free")
    auth_provider = Column(String(20), default="email")
    preferences = Column(JSON, default=dict)
    email_verified = Column(Boolean, default=False)
    onboarding_completed = Column(Boolean, default=False)
    use_case = Column(String(50), nullable=True)
    stripe_customer_id = Column(String(255), nullable=True)
    stripe_subscription_id = Column(String(255), nullable=True)
    plan_expires_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    last_login_at = Column(DateTime, nullable=True)
    
    presentations = relationship("Presentation", back_populates="user", cascade="all, delete-orphan")
    media = relationship("Media", back_populates="user", cascade="all, delete-orphan")
    notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")
    
    def to_dict(self):
        return {
            "id": self.id,
            "email": self.email,
            "name": self.name,
            "avatar_url": self.avatar_url,
            "plan": self.plan,
            "auth_provider": self.auth_provider,
            "preferences": self.preferences,
            "email_verified": self.email_verified,
            "onboarding_completed": self.onboarding_completed,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class Presentation(Base):
    __tablename__ = "presentations"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(500), default="Untitled")
    description = Column(Text, nullable=True)
    thumbnail_url = Column(Text, nullable=True)
    theme = Column(JSON, default=dict)
    slides_json = Column(Text, default="[]")
    metadata = Column(JSON, default=dict)
    card_count = Column(Integer, default=0)
    is_public = Column(Boolean, default=False)
    is_deleted = Column(Boolean, default=False)
    is_pinned = Column(Boolean, default=False)
    is_favorited = Column(Boolean, default=False)
    folder_id = Column(String(36), nullable=True)
    version = Column(Integer, default=1)
    share_id = Column(String(20), nullable=True, unique=True, index=True)
    share_password_hash = Column(String(255), nullable=True)
    allow_duplication = Column(Boolean, default=True)
    allow_comments = Column(Boolean, default=False)
    seo_title = Column(String(200), nullable=True)
    seo_description = Column(Text, nullable=True)
    og_image_url = Column(Text, nullable=True)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    deleted_at = Column(DateTime, nullable=True)
    
    user = relationship("User", back_populates="presentations")
    versions = relationship("Version", back_populates="presentation", cascade="all, delete-orphan")
    shares = relationship("DeckShare", back_populates="presentation", cascade="all, delete-orphan")
    collaborators = relationship("Collaborator", back_populates="presentation", cascade="all, delete-orphan")
    comments = relationship("Comment", back_populates="presentation", cascade="all, delete-orphan")
    views = relationship("DeckView", back_populates="presentation", cascade="all, delete-orphan")
    
    def to_dict(self, include_slides=True):
        result = {
            "id": self.id,
            "user_id": self.user_id,
            "title": self.title,
            "description": self.description,
            "thumbnail_url": self.thumbnail_url,
            "theme": self.theme,
            "metadata": self.metadata,
            "card_count": self.card_count,
            "is_public": self.is_public,
            "is_pinned": self.is_pinned,
            "is_favorited": self.is_favorited,
            "version": self.version,
            "share_id": self.share_id,
            "allow_duplication": self.allow_duplication,
            "allow_comments": self.allow_comments,
            "seo_title": self.seo_title,
            "seo_description": self.seo_description,
            "og_image_url": self.og_image_url,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
        if include_slides:
            result["slides"] = self.get_slides()
        return result
    
    def get_slides(self):
        import json
        try:
            return json.loads(self.slides_json) if self.slides_json else []
        except:
            return []
    
    def set_slides(self, slides):
        import json
        self.slides_json = json.dumps(slides, default=str)
        self.card_count = len(slides)


class Version(Base):
    __tablename__ = "versions"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    presentation_id = Column(String(36), ForeignKey("presentations.id", ondelete="CASCADE"), nullable=False)
    version_number = Column(Integer, nullable=False)
    slides_json = Column(Text, nullable=False)
    change_description = Column(Text, nullable=True)
    created_by = Column(String(36), ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=func.now())
    
    presentation = relationship("Presentation", back_populates="versions")
    
    def to_dict(self):
        return {
            "id": self.id,
            "presentation_id": self.presentation_id,
            "version_number": self.version_number,
            "slides": json.loads(self.slides_json) if self.slides_json else [],
            "change_description": self.change_description,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class DeckShare(Base):
    __tablename__ = "deck_shares"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    presentation_id = Column(String(36), ForeignKey("presentations.id", ondelete="CASCADE"), nullable=False)
    share_id = Column(String(20), unique=True, nullable=False, index=True)
    created_by = Column(String(36), ForeignKey("users.id"), nullable=True)
    is_public = Column(Boolean, default=True)
    password_hash = Column(String(255), nullable=True)
    allow_duplication = Column(Boolean, default=False)
    allow_comments = Column(Boolean, default=False)
    custom_slug = Column(String(100), unique=True, nullable=True)
    expires_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=func.now())
    
    presentation = relationship("Presentation", back_populates="shares")
    
    def to_dict(self):
        return {
            "id": self.id,
            "presentation_id": self.presentation_id,
            "share_id": self.share_id,
            "is_public": self.is_public,
            "has_password": bool(self.password_hash),
            "allow_duplication": self.allow_duplication,
            "allow_comments": self.allow_comments,
            "custom_slug": self.custom_slug,
            "expires_at": self.expires_at.isoformat() if self.expires_at else None,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Collaborator(Base):
    __tablename__ = "deck_collaborators"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    presentation_id = Column(String(36), ForeignKey("presentations.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    role = Column(String(20), default="viewer")
    invited_by = Column(String(36), ForeignKey("users.id"), nullable=True)
    invited_at = Column(DateTime, default=func.now())
    accepted_at = Column(DateTime, nullable=True)
    
    presentation = relationship("Presentation", back_populates="collaborators")
    user = relationship("User", foreign_keys=[user_id])
    
    def to_dict(self):
        return {
            "id": self.id,
            "presentation_id": self.presentation_id,
            "user_id": self.user_id,
            "role": self.role,
            "invited_at": self.invited_at.isoformat() if self.invited_at else None,
            "accepted_at": self.accepted_at.isoformat() if self.accepted_at else None,
        }


class Comment(Base):
    __tablename__ = "comments"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    presentation_id = Column(String(36), ForeignKey("presentations.id", ondelete="CASCADE"), nullable=False)
    card_id = Column(String(36), nullable=True)
    block_id = Column(String(36), nullable=True)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    parent_id = Column(String(36), ForeignKey("comments.id", ondelete="CASCADE"), nullable=True)
    text = Column(Text, nullable=False)
    resolved = Column(Boolean, default=False)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    
    presentation = relationship("Presentation", back_populates="comments")
    user = relationship("User")
    replies = relationship("Comment", backref="parent", remote_side=[id])
    
    def to_dict(self):
        return {
            "id": self.id,
            "presentation_id": self.presentation_id,
            "card_id": self.card_id,
            "block_id": self.block_id,
            "user_id": self.user_id,
            "parent_id": self.parent_id,
            "text": self.text,
            "resolved": self.resolved,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class DeckView(Base):
    __tablename__ = "deck_views"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    share_id = Column(String(20), ForeignKey("deck_shares.share_id"), nullable=False)
    presentation_id = Column(String(36), ForeignKey("presentations.id", ondelete="CASCADE"), nullable=False)
    session_id = Column(String(36), nullable=False)
    viewer_ip_hash = Column(String(64), nullable=True)
    user_agent = Column(Text, nullable=True)
    referrer = Column(Text, nullable=True)
    country = Column(String(2), nullable=True)
    device_type = Column(String(20), nullable=True)
    started_at = Column(DateTime, default=func.now())
    ended_at = Column(DateTime, nullable=True)
    total_duration_ms = Column(Integer, default=0)
    
    presentation = relationship("Presentation", back_populates="views")
    card_views = relationship("CardView", back_populates="deck_view", cascade="all, delete-orphan")
    
    def to_dict(self):
        return {
            "id": self.id,
            "share_id": self.share_id,
            "session_id": self.session_id,
            "started_at": self.started_at.isoformat() if self.started_at else None,
            "ended_at": self.ended_at.isoformat() if self.ended_at else None,
            "total_duration_ms": self.total_duration_ms,
        }


class CardView(Base):
    __tablename__ = "card_views"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    deck_view_id = Column(String(36), ForeignKey("deck_views.id", ondelete="CASCADE"), nullable=False)
    card_id = Column(String(36), nullable=False)
    duration_ms = Column(Integer, default=0)
    viewed_at = Column(DateTime, default=func.now())
    
    deck_view = relationship("DeckView", back_populates="card_views")
    
    def to_dict(self):
        return {
            "id": self.id,
            "deck_view_id": self.deck_view_id,
            "card_id": self.card_id,
            "duration_ms": self.duration_ms,
            "viewed_at": self.viewed_at.isoformat() if self.viewed_at else None,
        }


class Media(Base):
    __tablename__ = "media"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    filename = Column(String(500), nullable=True)
    url = Column(Text, nullable=False)
    file_type = Column(String(50), nullable=True)
    file_size = Column(Integer, nullable=True)
    width = Column(Integer, nullable=True)
    height = Column(Integer, nullable=True)
    source = Column(String(20), default="upload")
    ai_prompt = Column(Text, nullable=True)
    created_at = Column(DateTime, default=func.now())
    
    user = relationship("User", back_populates="media")
    
    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "filename": self.filename,
            "url": self.url,
            "file_type": self.file_type,
            "file_size": self.file_size,
            "width": self.width,
            "height": self.height,
            "source": self.source,
            "ai_prompt": self.ai_prompt,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Template(Base):
    __tablename__ = "templates"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    name = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String(50), nullable=True)
    thumbnail_url = Column(Text, nullable=True)
    theme = Column(JSON, nullable=False)
    outline = Column(JSON, nullable=False)
    is_premium = Column(Boolean, default=False)
    usage_count = Column(Integer, default=0)
    created_by = Column(String(36), ForeignKey("users.id"), nullable=True)
    is_public = Column(Boolean, default=True)
    created_at = Column(DateTime, default=func.now())
    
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
            "is_public": self.is_public,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class UsageLog(Base):
    __tablename__ = "usage_log"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    action = Column(String(50), nullable=False)
    model = Column(String(50), nullable=True)
    tokens_used = Column(Integer, default=0)
    created_at = Column(DateTime, default=func.now())
    
    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "action": self.action,
            "model": self.model,
            "tokens_used": self.tokens_used,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Notification(Base):
    __tablename__ = "notifications"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    type = Column(String(50), nullable=False)
    title = Column(String(500), nullable=False)
    body = Column(Text, nullable=True)
    link = Column(String(500), nullable=True)
    read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=func.now())
    
    user = relationship("User", back_populates="notifications")
    
    def to_dict(self):
        return {
            "id": self.id,
            "type": self.type,
            "title": self.title,
            "body": self.body,
            "link": self.link,
            "read": self.read,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class PasswordResetToken(Base):
    __tablename__ = "password_reset_tokens"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    token = Column(String(255), unique=True, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    used = Column(Boolean, default=False)
    created_at = Column(DateTime, default=func.now())


class EmailVerification(Base):
    __tablename__ = "email_verifications"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    token = Column(String(255), unique=True, nullable=False)
    verified_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=func.now())


class GenerationCache(Base):
    __tablename__ = "generation_cache"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    topic_hash = Column(String(64), nullable=False, index=True)
    config_hash = Column(String(64), nullable=False)
    response = Column(JSON, nullable=False)
    model = Column(String(50), nullable=True)
    created_at = Column(DateTime, default=func.now())
    expires_at = Column(DateTime, nullable=False)


import json
