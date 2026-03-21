# backend/app/api/routes/__init__.py
"""API routes for DeckForge."""

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse
from typing import List, Dict, Any, Optional
from datetime import datetime
import json
import hashlib

from app.models import User
from app.schemas import (
    GenerateRequest, OutlineRequest, CardsRequest,
    DeckCreate, DeckUpdate, DeckResponse, DeckListResponse,
    AIEditBlockRequest, AIEditCardRequest, AIQuickActionRequest, AIGenerateBlockRequest,
    CreateShareRequest, UpdateShareRequest, VerifySharePasswordRequest,
    InviteCollaboratorRequest, UpdateCollaboratorRequest,
    CreateCommentRequest,
    TrackViewRequest, TrackCardViewRequest, DeckAnalyticsResponse,
    TemplateResponse, SuccessResponse, NotificationResponse
)
from app.services.auth_service import get_current_user, User as AuthUser
from app.services.generation_pipeline import GenerationPipeline
from app.services.database import init_database, PresentationStorage
import app.services.image_service as image_service
from app.services.export_service import export_to_pdf, export_to_html_bundle, export_to_image_pack
from app.config import settings
import logging

logger = logging.getLogger("deckforge.routes")

router = APIRouter()
pipeline = GenerationPipeline()
storage = PresentationStorage()

# ─── DATABASE HELPERS ────────────────────────────────────────────────────────

def get_db():
    """Get database connection."""
    init_database()
    return storage

# ─── AUTH ROUTES ─────────────────────────────────────────────────────────────

@router.post("/api/auth/register", tags=["auth"])
async def register(
    email: str,
    password: str,
    name: str,
    db = Depends(get_db)
):
    """Register a new user."""
    from app.services.auth_service import get_password_hash, create_access_token
    import uuid
    
    existing = db.get_user_by_email(email)
    if existing:
        raise HTTPException(400, "Email already registered")
    
    user_id = str(uuid.uuid4())
    password_hash = get_password_hash(password)
    
    db.create_user({
        "id": user_id,
        "email": email,
        "name": name,
        "password_hash": password_hash,
        "plan": "free",
        "auth_provider": "email",
    })
    
    token = create_access_token({"sub": user_id})
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": db.get_user(user_id)
    }

@router.post("/api/auth/login", tags=["auth"])
async def login(
    email: str,
    password: str,
    db = Depends(get_db)
):
    """Login with email and password."""
    from app.services.auth_service import verify_password, create_access_token
    
    user = db.get_user_by_email(email)
    if not user:
        raise HTTPException(401, "Invalid credentials")
    
    if not verify_password(password, user.password_hash):
        raise HTTPException(401, "Invalid credentials")
    
    token = create_access_token({"sub": user.id})
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user.to_dict() if hasattr(user, 'to_dict') else {"id": user.id, "email": user.email, "name": user.name}
    }

@router.get("/api/auth/me", tags=["auth"])
async def get_me(user: AuthUser = Depends(get_current_user)):
    """Get current user."""
    return user.to_dict() if hasattr(user, 'to_dict') else user

@router.post("/api/auth/refresh", tags=["auth"])
async def refresh_token(refresh_token: str):
    """Refresh JWT token."""
    from app.services.auth_service import decode_token, create_access_token
    
    try:
        payload = decode_token(refresh_token)
        user_id = payload.sub
    except Exception:
        raise HTTPException(401, "Invalid refresh token")
    
    if not user_id:
        raise HTTPException(401, "Invalid refresh token")
    
    token = create_access_token({"sub": user_id})
    return {"access_token": token, "token_type": "bearer"}

@router.post("/api/auth/google", tags=["auth"])
async def google_oauth(code: str, redirect_uri: str, db = Depends(get_db)):
    """Google OAuth callback."""
    # Placeholder - implement Google OAuth logic here
    raise HTTPException(501, "Google OAuth not implemented")


# ─── DECK ROUTES ─────────────────────────────────────────────────────────────

@router.get("/api/decks", tags=["decks"])
async def list_decks(
    user: User = Depends(get_current_user),
    db = Depends(get_db)
):
    """List user's decks."""
    decks = db.get_user_presentations(user.id)
    return [d.to_dict(include_slides=False) if hasattr(d, 'to_dict') else d for d in decks]

@router.post("/api/decks", tags=["decks"])
async def create_deck(
    data: DeckCreate,
    user: User = Depends(get_current_user),
    db = Depends(get_db)
):
    """Create a new deck."""
    deck_id = db.create_presentation(
        user_id=user.id,
        title=data.title,
        description=data.description,
        theme=data.theme.dict() if data.theme else None
    )
    
    deck = db.get_presentation(deck_id)
    return deck.to_dict() if hasattr(deck, 'to_dict') else deck

@router.get("/api/decks/{deck_id}", tags=["decks"])
async def get_deck(
    deck_id: str,
    user: User = Depends(get_current_user),
    db = Depends(get_db)
):
    """Get deck with all slides."""
    deck = db.get_presentation(deck_id)
    
    if not deck:
        raise HTTPException(404, "Deck not found")
    
    if deck.user_id != user.id:
        # Check if shared
        if not deck.is_public:
            raise HTTPException(403, "Not authorized")
    
    return deck.to_dict()

@router.put("/api/decks/{deck_id}", tags=["decks"])
async def update_deck(
    deck_id: str,
    data: DeckUpdate,
    user: User = Depends(get_current_user),
    db = Depends(get_db)
):
    """Update deck."""
    deck = db.get_presentation(deck_id)
    
    if not deck:
        raise HTTPException(404, "Deck not found")
    
    if deck.user_id != user.id:
        raise HTTPException(403, "Not authorized")
    
    # Check version for optimistic locking
    if data.version is not None and data.version < deck.version:
        raise HTTPException(
            409,
            detail={
                "message": "Deck has been modified",
                "server_version": deck.version,
                "your_version": data.version
            }
        )
    
    # Update deck
    updates = {}
    if data.title is not None:
        updates['title'] = data.title
    if data.description is not None:
        updates['description'] = data.description
    if data.theme is not None:
        updates['theme'] = data.theme.dict()
    if data.is_public is not None:
        updates['is_public'] = data.is_public
    if data.slides is not None:
        slides_json = json.dumps([s.dict() if hasattr(s, 'dict') else s for s in data.slides], default=str)
        updates['slides_json'] = slides_json
        updates['card_count'] = len(data.slides)
    
    if updates:
        db.update_presentation(deck_id, **updates)
    
    deck = db.get_presentation(deck_id)
    return deck.to_dict()

@router.delete("/api/decks/{deck_id}", tags=["decks"])
async def delete_deck(
    deck_id: str,
    user: User = Depends(get_current_user),
    db = Depends(get_db)
):
    """Soft delete deck."""
    deck = db.get_presentation(deck_id)
    
    if not deck:
        raise HTTPException(404, "Deck not found")
    
    if deck.user_id != user.id:
        raise HTTPException(403, "Not authorized")
    
    db.update_presentation(deck_id, is_deleted=True, deleted_at=datetime.utcnow().isoformat())
    return {"success": True}

@router.post("/api/decks/{deck_id}/duplicate", tags=["decks"])
async def duplicate_deck(
    deck_id: str,
    user: User = Depends(get_current_user),
    db = Depends(get_db)
):
    """Duplicate a deck."""
    deck = db.get_presentation(deck_id)
    
    if not deck:
        raise HTTPException(404, "Deck not found")
    
    # Check permissions
    if deck.user_id != user.id and not deck.is_public:
        raise HTTPException(403, "Not authorized")
    
    new_id = db.duplicate_presentation(deck_id, user.id)
    new_deck = db.get_presentation(new_id)
    
    return new_deck.to_dict()

@router.post("/api/decks/{deck_id}/restore", tags=["decks"])
async def restore_deck(
    deck_id: str,
    user: User = Depends(get_current_user),
    db = Depends(get_db)
):
    """Restore deck from trash."""
    deck = db.get_presentation(deck_id)
    
    if not deck:
        raise HTTPException(404, "Deck not found")
    
    if deck.user_id != user.id:
        raise HTTPException(403, "Not authorized")
    
    db.update_presentation(deck_id, is_deleted=False, deleted_at=None)
    return {"success": True}


# ─── GENERATION ROUTES ───────────────────────────────────────────────────────

@router.post("/api/generate/outline", tags=["generation"])
async def generate_outline(
    request: OutlineRequest,
    user: User = Depends(get_current_user)
):
    """Stage 1: Generate editable outline."""
    outline = await pipeline.generate_outline(
        topic=request.topic,
        context=request.context,
        num_cards=request.num_cards,
        audience=request.audience,
        style=request.style,
        tone=request.tone,
        model=request.model,
        language=request.language
    )
    
    return {"outline": outline}

@router.post("/api/generate/cards", tags=["generation"])
async def generate_cards(request: CardsRequest, user: User = Depends(get_current_user)):
    """Stage 2+3: Generate cards with streaming via SSE."""
    
    outline_data = [o.dict() if hasattr(o, 'dict') else o for o in request.outline]
    theme_data = request.theme.dict() if hasattr(request.theme, 'dict') else request.theme
    config_data = {
        "topic": request.config.topic,
        "context": request.config.context,
        "num_cards": request.config.num_cards,
        "audience": request.config.audience,
        "style": request.config.style,
        "tone": request.config.tone,
        "model": request.config.model,
        "language": request.config.language,
        "include_images": request.config.include_images,
        "include_charts": request.config.include_charts,
        "include_speaker_notes": request.config.include_speaker_notes,
    }
    
    async def event_generator():
        try:
            async for event in pipeline.generate_cards_stream(
                outline=outline_data,
                theme=theme_data,
                config=config_data
            ):
                yield f"data: {json.dumps(event)}\n\n"
        except Exception as e:
            logger.error(f"Generation error: {e}")
            yield f"data: {json.dumps({'type': 'error', 'data': {'message': str(e)}})}\n\n"
    
    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )

@router.post("/api/generate", tags=["generation"])
async def generate_presentation_legacy(
    request: GenerateRequest,
    user: User = Depends(get_current_user),
    db = Depends(get_db)
):
    """Legacy generation endpoint - generates outline then cards."""
    # Generate outline first
    outline = await pipeline.generate_outline(
        topic=request.topic,
        context=request.context,
        num_cards=request.num_cards or 8,
        audience=request.audience,
        style=request.style,
        tone=request.tone,
        model=request.model,
        language=request.language
    )
    
    # Generate cards
    theme_data = request.theme.dict() if request.theme else {
        "colors": {"background": "#0a0a0f", "primary": "#6366f1"},
        "mode": "dark"
    }
    config_data = {
        "topic": request.topic,
        "context": request.context,
        "num_cards": request.num_cards or 8,
        "audience": request.audience,
        "style": request.style,
        "tone": request.tone,
        "model": request.model,
        "language": request.language,
        "include_images": request.include_images,
        "include_charts": request.include_charts,
        "include_speaker_notes": request.include_speaker_notes,
    }
    
    cards = []
    async for event in pipeline.generate_cards_stream(outline, theme_data, config_data):
        if event["type"] == "card":
            cards.append(event["data"])
    
    # Create deck
    deck_id = db.create_presentation(
        user_id=user.id,
        title=request.topic[:100],
        theme=theme_data,
        slides_json=json.dumps(cards, default=str)
    )
    
    deck = db.get_presentation(deck_id)
    return deck.to_dict()


# ─── AI EDITING ROUTES ───────────────────────────────────────────────────────

@router.post("/api/ai/edit-block", tags=["ai"])
async def edit_block(
    request: AIEditBlockRequest,
    user: User = Depends(get_current_user)
):
    """Edit a single block with AI."""
    result = await pipeline.edit_block(
        block_id=request.block_id,
        instruction=request.instruction,
        current_content=request.current_content
    )
    return {"content": result}

@router.post("/api/ai/edit-card", tags=["ai"])
async def edit_card(
    request: AIEditCardRequest,
    user: User = Depends(get_current_user)
):
    """Edit entire card with AI."""
    result = await pipeline.edit_card(
        card_id=request.card_id,
        instruction=request.instruction,
        card_content=request.card_content
    )
    return {"content": result}

@router.post("/api/ai/quick-action", tags=["ai"])
async def quick_action(
    request: AIQuickActionRequest,
    user: User = Depends(get_current_user)
):
    """Quick AI action (rewrite, shorten, etc)."""
    result = await pipeline.quick_action(
        action=request.action,
        content=request.content,
        language=request.language
    )
    return {"result": result}

@router.post("/api/ai/generate-block", tags=["ai"])
async def generate_block(
    request: AIGenerateBlockRequest,
    user: User = Depends(get_current_user)
):
    """Generate a new block from description."""
    result = await pipeline.generate_block(
        card_id=request.card_id,
        block_type=request.block_type,
        prompt=request.prompt,
        context=request.context
    )
    return {"content": result}


# ─── MEDIA ROUTES ────────────────────────────────────────────────────────────

@router.get("/api/images/search", tags=["media"])
async def search_images(
    q: str,
    count: int = 6,
    orientation: str = "landscape",
    user: User = Depends(get_current_user)
):
    """Search Unsplash for images."""
    results = await image_service.search_unsplash(q, count, orientation)
    return {"images": results}

@router.post("/api/images/generate", tags=["media"])
async def generate_image(
    prompt: str,
    size: str = "1024x1024",
    quality: str = "standard",
    user: User = Depends(get_current_user)
):
    """Generate image with DALL-E."""
    url = await image_service.generate_image(prompt, size, quality)
    return {"url": url}


# ─── EXPORT ROUTES ───────────────────────────────────────────────────────────

@router.get("/api/export/pptx/{deck_id}", tags=["export"])
async def export_pptx(
    deck_id: str,
    user: User = Depends(get_current_user),
    db = Depends(get_db)
):
    """Export deck as PPTX."""
    from app.services.export_engine import build_pptx
    
    deck = db.get_presentation(deck_id)
    if not deck:
        raise HTTPException(404, "Deck not found")
    
    if deck.user_id != user.id:
        raise HTTPException(403, "Not authorized")
    
    slides = deck.get_slides()
    theme = deck.theme or {}
    
    pptx_bytes = await build_pptx(slides, theme, deck.title)
    
    from fastapi.responses import StreamingResponse
    import io
    
    return StreamingResponse(
        io.BytesIO(pptx_bytes),
        media_type="application/vnd.openxmlformats-officedocument.presentationml.presentation",
        headers={
            "Content-Disposition": f'attachment; filename="{deck.title}.pptx"'
        }
    )

@router.post("/api/export/pdf", tags=["export"])
async def export_pdf(
    deck_id: str,
    slides: List[Any],
    theme: Dict[str, Any],
    user: User = Depends(get_current_user),
    db = Depends(get_db)
):
    """Export deck as PDF."""
    deck = db.get_presentation(deck_id)
    if not deck:
        raise HTTPException(404, "Deck not found")
    
    if deck.user_id != user.id:
        raise HTTPException(403, "Not authorized")
    
    slides_data = [s.dict() if hasattr(s, 'dict') else s for s in slides]
    pdf_bytes = await export_to_pdf(slides_data, theme)
    
    from fastapi.responses import StreamingResponse
    import io
    
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{deck.title}.pdf"'
        }
    )

@router.post("/api/export/html", tags=["export"])
async def export_html(
    deck_id: str,
    slides: List[Any],
    theme: Dict[str, Any],
    user: User = Depends(get_current_user),
    db = Depends(get_db)
):
    """Export deck as HTML bundle."""
    deck = db.get_presentation(deck_id)
    if not deck:
        raise HTTPException(404, "Deck not found")
    
    if deck.user_id != user.id:
        raise HTTPException(403, "Not authorized")
    
    slides_data = [s.dict() if hasattr(s, 'dict') else s for s in slides]
    html_bytes = await export_to_html_bundle(slides_data, theme, deck.title)
    
    from fastapi.responses import StreamingResponse
    import io
    
    return StreamingResponse(
        io.BytesIO(html_bytes),
        media_type="application/zip",
        headers={
            "Content-Disposition": f'attachment; filename="{deck.title}.zip"'
        }
    )


# ─── SHARING ROUTES ──────────────────────────────────────────────────────────

@router.post("/api/decks/{deck_id}/share", tags=["sharing"])
async def create_share_link(
    deck_id: str,
    request: CreateShareRequest,
    user: User = Depends(get_current_user),
    db = Depends(get_db)
):
    """Create share link for deck."""
    from app.services.auth_service import AuthService
    from passlib.context import CryptContext
    
    deck = db.get_presentation(deck_id)
    if not deck:
        raise HTTPException(404, "Deck not found")
    
    if deck.user_id != user.id:
        raise HTTPException(403, "Not authorized")
    
    import hashids
    import secrets
    
    share_id = secrets.token_urlsafe(8)
    password_hash = None
    
    if request.password:
        pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
        password_hash = pwd_context.hash(request.password)
    
    # Create share record
    db.create_share(
        presentation_id=deck_id,
        share_id=share_id,
        is_public=request.is_public,
        password_hash=password_hash,
        allow_duplication=request.allow_duplication,
        allow_comments=request.allow_comments,
        created_by=user.id
    )
    
    # Update deck
    db.update_presentation(deck_id, share_id=share_id, is_public=request.is_public)
    
    return {
        "share_url": f"/view/{share_id}",
        "share_id": share_id,
        "has_password": bool(request.password)
    }

@router.get("/api/view/{share_id}", tags=["sharing"])
async def get_shared_deck(
    share_id: str,
    password: str = None,
    db = Depends(get_db)
):
    """Get shared deck for viewing."""
    deck = db.get_presentation_by_share_id(share_id)
    
    if not deck:
        raise HTTPException(404, "Presentation not found")
    
    if not deck.is_public and not password:
        raise HTTPException(401, "Password required")
    
    if deck.share_password_hash and password:
        from passlib.context import CryptContext
        pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
        if not pwd_context.verify(password, deck.share_password_hash):
            raise HTTPException(401, "Invalid password")
    
    return deck.to_dict()


# ─── VERSION ROUTES ──────────────────────────────────────────────────────────

@router.get("/api/versions/{deck_id}", tags=["versions"])
async def list_versions(
    deck_id: str,
    user: User = Depends(get_current_user),
    db = Depends(get_db)
):
    """List version history for deck."""
    deck = db.get_presentation(deck_id)
    
    if not deck:
        raise HTTPException(404, "Deck not found")
    
    if deck.user_id != user.id:
        raise HTTPException(403, "Not authorized")
    
    versions = db.get_versions(deck_id)
    return [v.to_dict() if hasattr(v, 'to_dict') else v for v in versions]

@router.post("/api/versions/{deck_id}/restore/{version_id}", tags=["versions"])
async def restore_version(
    deck_id: str,
    version_id: str,
    user: User = Depends(get_current_user),
    db = Depends(get_db)
):
    """Restore deck to a previous version."""
    deck = db.get_presentation(deck_id)
    
    if not deck:
        raise HTTPException(404, "Deck not found")
    
    if deck.user_id != user.id:
        raise HTTPException(403, "Not authorized")
    
    version = db.get_version(version_id)
    if not version or version.presentation_id != deck_id:
        raise HTTPException(404, "Version not found")
    
    # Restore slides
    db.update_presentation(deck_id, slides_json=version.slides_json)
    
    return {"success": True}


# ─── IMPORT ROUTES ────────────────────────────────────────────────────────────

@router.post("/api/import/pptx", tags=["import"])
async def import_pptx(
    user: User = Depends(get_current_user),
    db = Depends(get_db)
):
    """Import PPTX file."""
    from app.services.import_service import ImportService
    importer = ImportService()
    
    # This would handle file upload - simplified for now
    return {"message": "PPTX import endpoint - use multipart form upload"}


# ─── TEMPLATE ROUTES ─────────────────────────────────────────────────────────

@router.get("/api/templates", tags=["templates"])
async def list_templates(
    category: str = None,
    user: User = Depends(get_current_user),
    db = Depends(get_db)
):
    """List available templates."""
    templates = db.get_templates(category)
    return [t.to_dict() if hasattr(t, 'to_dict') else t for t in templates]

@router.post("/api/templates/{template_id}/use", tags=["templates"])
async def use_template(
    template_id: str,
    user: User = Depends(get_current_user),
    db = Depends(get_db)
):
    """Create deck from template."""
    template = db.get_template(template_id)
    
    if not template:
        raise HTTPException(404, "Template not found")
    
    deck_id = db.create_presentation(
        user_id=user.id,
        title=f"Copy of {template.name}",
        theme=template.theme,
        slides_json=json.dumps(template.outline, default=str)
    )
    
    # Increment usage
    db.increment_template_usage(template_id)
    
    deck = db.get_presentation(deck_id)
    return deck.to_dict()


# ─── SEARCH ROUTES ───────────────────────────────────────────────────────────

@router.get("/api/search", tags=["search"])
async def search(
    q: str,
    type: str = "all",
    user: User = Depends(get_current_user),
    db = Depends(get_db)
):
    """Search decks and templates."""
    results = {"decks": [], "templates": []}
    
    if type in ("all", "decks"):
        decks = db.search_presentations(user.id, q)
        results["decks"] = [d.to_dict(include_slides=False) if hasattr(d, 'to_dict') else d for d in decks]
    
    if type in ("all", "templates"):
        templates = db.search_templates(q)
        results["templates"] = [t.to_dict() if hasattr(t, 'to_dict') else t for t in templates]
    
    return results


# ─── NOTIFICATION ROUTES ─────────────────────────────────────────────────────

@router.get("/api/notifications", tags=["notifications"])
async def list_notifications(
    user: User = Depends(get_current_user),
    db = Depends(get_db)
):
    """List user notifications."""
    notifications = db.get_user_notifications(user.id)
    return [n.to_dict() if hasattr(n, 'to_dict') else n for n in notifications]

@router.put("/api/notifications/{notification_id}/read", tags=["notifications"])
async def mark_notification_read(
    notification_id: str,
    user: User = Depends(get_current_user),
    db = Depends(get_db)
):
    """Mark notification as read."""
    db.mark_notification_read(notification_id, user.id)
    return {"success": True}


# ─── ANALYTICS ROUTES ────────────────────────────────────────────────────────

@router.post("/api/analytics/view", tags=["analytics"])
async def track_view(
    request: TrackViewRequest,
    db = Depends(get_db)
):
    """Track a presentation view."""
    deck_view = db.track_view(
        share_id=request.share_id,
        session_id=request.session_id
    )
    return {"view_id": deck_view.id if deck_view else None}

@router.post("/api/analytics/card-view", tags=["analytics"])
async def track_card_view(
    request: TrackCardViewRequest,
    db = Depends(get_db)
):
    """Track time spent on a card."""
    db.track_card_view(
        session_id=request.session_id,
        card_id=request.card_id,
        duration_ms=request.duration_ms
    )
    return {"success": True}

@router.get("/api/analytics/{deck_id}", tags=["analytics"])
async def get_analytics(
    deck_id: str,
    days: int = 30,
    user: User = Depends(get_current_user),
    db = Depends(get_db)
):
    """Get analytics for deck."""
    deck = db.get_presentation(deck_id)
    
    if not deck:
        raise HTTPException(404, "Deck not found")
    
    if deck.user_id != user.id:
        raise HTTPException(403, "Not authorized")
    
    analytics = db.get_deck_analytics(deck_id, days)
    return analytics
