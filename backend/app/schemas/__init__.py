# backend/app/schemas/__init__.py
"""Pydantic schemas for request/response validation."""

from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime


# ─── AUTH SCHEMAS ────────────────────────────────────────────────────────────

class UserRegister(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=100)
    name: str = Field(min_length=1, max_length=255)

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    avatar_url: Optional[str] = None
    plan: str = "free"
    auth_provider: str = "email"
    preferences: Dict[str, Any] = {}
    email_verified: bool = False
    onboarding_completed: bool = False
    created_at: Optional[str] = None

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse

class RefreshTokenRequest(BaseModel):
    refresh_token: str

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(min_length=8, max_length=100)

class GoogleOAuthRequest(BaseModel):
    code: str
    redirect_uri: str


# ─── DECK / PRESENTATION SCHEMAS ───────────────────────────────────────────

class ThemeConfig(BaseModel):
    id: str = "default"
    name: str = "Default"
    colors: Dict[str, str] = {
        "primary": "#6366f1",
        "secondary": "#8b5cf6",
        "accent": "#06b6d4",
        "background": "#0a0a0f",
        "surface": "#111118",
        "text_primary": "#ffffff",
        "text_secondary": "#94a3b8",
        "text_muted": "#64748b",
        "border": "#1e293b",
        "success": "#10b981",
        "warning": "#f59e0b",
        "error": "#ef4444"
    }
    fonts: Dict[str, str] = {
        "heading": "Inter",
        "body": "Inter",
        "mono": "Fira Code"
    }
    mode: str = "dark"

class DeckMetadata(BaseModel):
    topic: Optional[str] = None
    audience: str = "general"
    style: str = "modern"
    model_used: Optional[str] = None
    generation_mode: str = "manual"
    word_count: int = 0
    estimated_duration_minutes: int = 0
    tags: List[str] = []

class SharingConfig(BaseModel):
    is_public: bool = False
    share_id: Optional[str] = None
    password: Optional[str] = None
    allow_duplication: bool = True
    allow_comments: bool = False
    custom_domain: Optional[str] = None
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    og_image_url: Optional[str] = None


# ─── BLOCK SCHEMAS ──────────────────────────────────────────────────────────

class BlockStyle(BaseModel):
    alignment: str = "left"
    padding: Optional[str] = None
    margin: Optional[str] = None
    max_width: Optional[str] = None
    custom_class: Optional[str] = None

class AnimationConfig(BaseModel):
    type: str = "fade-in"
    delay: int = 0
    duration: int = 300
    stagger: Optional[int] = None

class HeadingContent(BaseModel):
    type: str = "heading"
    level: int = Field(ge=1, le=4, default=1)
    text: str = ""
    subtitle: Optional[str] = None

class TextContent(BaseModel):
    type: str = "text"
    html: str = ""

class ListContent(BaseModel):
    type: str = "bullet_list"
    items: List[Dict[str, Any]] = []

class ImageContent(BaseModel):
    type: str = "image"
    url: str = ""
    alt: str = ""
    caption: Optional[str] = None
    fit: str = "cover"
    border_radius: Optional[str] = None
    ai_prompt: Optional[str] = None

class VideoContent(BaseModel):
    type: str = "video"
    url: str = ""
    aspect_ratio: str = "16:9"

class ChartContent(BaseModel):
    type: str = "chart"
    chart_type: str = "bar"
    data: Dict[str, Any] = {"labels": [], "datasets": []}
    options: Dict[str, Any] = {"show_legend": True, "show_grid": True, "show_values": True}

class TableContent(BaseModel):
    type: str = "table"
    headers: List[str] = []
    rows: List[List[str]] = []
    striped: bool = True
    bordered: bool = True
    highlight_header: bool = True

class StatContent(BaseModel):
    type: str = "stat_card"
    stats: List[Dict[str, Any]] = []

class TimelineContent(BaseModel):
    type: str = "timeline"
    items: List[Dict[str, Any]] = []
    orientation: str = "horizontal"

class ComparisonContent(BaseModel):
    type: str = "comparison"
    columns: List[Dict[str, Any]] = []

class EmbedContent(BaseModel):
    type: str = "embed"
    url: str = ""
    embed_type: str = "generic"
    aspect_ratio: str = "16:9"

class ColumnsContent(BaseModel):
    type: str = "columns"
    columns: List[Dict[str, Any]] = []

class EquationContent(BaseModel):
    type: str = "equation"
    latex: str = ""
    display_mode: bool = True

class CodeContent(BaseModel):
    type: str = "code"
    language: str = "javascript"
    code: str = ""
    show_line_numbers: bool = True
    highlight_lines: Optional[List[int]] = None

class QuoteContent(BaseModel):
    type: str = "quote"
    text: str = ""
    attribution: Optional[str] = None
    style: str = "simple"

class CalloutContent(BaseModel):
    type: str = "callout"
    variant: str = "info"
    title: Optional[str] = None
    text: str = ""
    icon: Optional[str] = None

class DividerContent(BaseModel):
    type: str = "divider"
    style: str = "solid"

class ButtonContent(BaseModel):
    type: str = "button"
    text: str = ""
    url: str = ""
    variant: str = "primary"
    size: str = "md"

class Block(BaseModel):
    id: str
    type: str
    content: Dict[str, Any] = {}
    style: BlockStyle = BlockStyle()
    order: int = 0
    column: Optional[int] = None


# ─── CARD / SLIDE SCHEMAS ───────────────────────────────────────────────────

class BackgroundConfig(BaseModel):
    type: str = "solid"
    value: str = "#0a0a0f"
    opacity: float = 1.0
    overlay: Optional[str] = None

class TransitionConfig(BaseModel):
    type: str = "fade"
    duration: int = 300
    direction: Optional[str] = None

class CardMetadata(BaseModel):
    ai_generated: bool = False
    last_ai_edit: Optional[str] = None
    custom_css: Optional[str] = None
    custom_html: Optional[str] = None

class Card(BaseModel):
    id: str
    deck_id: Optional[str] = None
    order: int = 0
    layout: str = "full"
    background: BackgroundConfig = BackgroundConfig()
    blocks: List[Block] = []
    speaker_notes: str = ""
    transition: TransitionConfig = TransitionConfig()
    metadata: CardMetadata = CardMetadata()


# ─── DECK SCHEMAS ────────────────────────────────────────────────────────────

class DeckCreate(BaseModel):
    title: str = "Untitled"
    description: Optional[str] = None
    theme: Optional[ThemeConfig] = None

class DeckUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    theme: Optional[ThemeConfig] = None
    slides: Optional[List[Card]] = None
    version: Optional[int] = None
    is_public: Optional[bool] = None

class DeckResponse(BaseModel):
    id: str
    user_id: str
    title: str
    description: Optional[str] = None
    thumbnail_url: Optional[str] = None
    theme: Dict[str, Any] = {}
    metadata: Dict[str, Any] = {}
    card_count: int = 0
    is_public: bool = False
    is_pinned: bool = False
    is_favorited: bool = False
    version: int = 1
    share_id: Optional[str] = None
    slides: List[Card] = []
    created_at: Optional[str] = None
    updated_at: Optional[str] = None

class DeckListResponse(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    thumbnail_url: Optional[str] = None
    card_count: int = 0
    is_public: bool = False
    is_pinned: bool = False
    is_favorited: bool = False
    updated_at: Optional[str] = None


# ─── GENERATION SCHEMAS ──────────────────────────────────────────────────────

class OutlineItem(BaseModel):
    id: str
    title: str
    description: str
    suggested_layout: str = "full"
    suggested_blocks: List[str] = ["heading", "text"]
    order: int = 0
    enabled: bool = True

class GenerationConfig(BaseModel):
    topic: str
    context: Optional[str] = None
    num_cards: int = Field(ge=3, le=30, default=8)
    audience: str = "general"
    style: str = "modern"
    tone: str = "professional"
    model: str = "gemini-2.0-flash"
    language: str = "en"
    include_images: bool = True
    include_charts: bool = True
    include_speaker_notes: bool = True
    brand_colors: Optional[List[str]] = None
    reference_urls: Optional[List[str]] = None

class GenerationProgress(BaseModel):
    status: str
    current_card: int = 0
    total_cards: int = 0
    message: str = ""

class GenerateRequest(BaseModel):
    topic: str
    context: Optional[str] = None
    num_cards: int = Field(ge=3, le=30, default=8)
    audience: str = "general"
    style: str = "modern"
    tone: str = "professional"
    model: str = "gemini-2.0-flash"
    language: str = "en"
    include_images: bool = True
    include_charts: bool = True
    include_speaker_notes: bool = True
    theme: Optional[ThemeConfig] = None

class OutlineRequest(BaseModel):
    topic: str
    context: Optional[str] = None
    num_cards: int = Field(ge=3, le=30, default=8)
    audience: str = "general"
    style: str = "modern"
    tone: str = "professional"
    model: str = "gemini-2.0-flash"
    language: str = "en"

class CardsRequest(BaseModel):
    outline: List[OutlineItem]
    theme: ThemeConfig
    config: GenerationConfig


# ─── AI EDITING SCHEMAS ──────────────────────────────────────────────────────

class AIEditBlockRequest(BaseModel):
    card_id: str
    block_id: str
    instruction: str
    current_content: Optional[str] = None

class AIEditCardRequest(BaseModel):
    card_id: str
    instruction: str
    card_content: Optional[str] = None

class AIQuickActionRequest(BaseModel):
    action: str
    content: str
    language: Optional[str] = None

class AIGenerateBlockRequest(BaseModel):
    card_id: str
    block_type: Optional[str] = None
    context: str = ""
    prompt: Optional[str] = None


# ─── EXPORT SCHEMAS ──────────────────────────────────────────────────────────

class ExportPPTXRequest(BaseModel):
    deck_id: str
    slides: List[Card]

class ExportPDFRequest(BaseModel):
    deck_id: str
    slides: List[Card]
    theme: ThemeConfig

class ExportHTMLBundleRequest(BaseModel):
    deck_id: str
    slides: List[Card]
    theme: ThemeConfig

class ExportImagePackRequest(BaseModel):
    deck_id: str
    slides: List[Card]
    theme: ThemeConfig
    format: str = "png"


# ─── SHARING SCHEMAS ─────────────────────────────────────────────────────────

class CreateShareRequest(BaseModel):
    is_public: bool = True
    password: Optional[str] = None
    allow_duplication: bool = True
    allow_comments: bool = False
    expires_at: Optional[datetime] = None

class UpdateShareRequest(BaseModel):
    is_public: Optional[bool] = None
    password: Optional[str] = None
    allow_duplication: Optional[bool] = None
    allow_comments: Optional[bool] = None

class VerifySharePasswordRequest(BaseModel):
    password: str


# ─── MEDIA SCHEMAS ───────────────────────────────────────────────────────────

class ImageSearchRequest(BaseModel):
    query: str
    count: int = Field(ge=1, le=30, default=6)
    orientation: str = "landscape"

class ImageGenerateRequest(BaseModel):
    prompt: str
    size: str = "1024x1024"
    quality: str = "standard"
    style: str = "vivid"

class ImageEditRequest(BaseModel):
    image_url: str
    prompt: str
    mask_url: Optional[str] = None


# ─── IMPORT SCHEMAS ──────────────────────────────────────────────────────────

class ImportPPTXRequest(BaseModel):
    pass

class ImportPDFRequest(BaseModel):
    pass

class ImportURLRequest(BaseModel):
    url: str

class ImportTextRequest(BaseModel):
    text: str
    title: str = "Imported Presentation"


# ─── COLLABORATION SCHEMAS ───────────────────────────────────────────────────

class InviteCollaboratorRequest(BaseModel):
    email: str
    role: str = "editor"

class UpdateCollaboratorRequest(BaseModel):
    role: str


# ─── COMMENT SCHEMAS ─────────────────────────────────────────────────────────

class CreateCommentRequest(BaseModel):
    card_id: Optional[str] = None
    block_id: Optional[str] = None
    parent_id: Optional[str] = None
    text: str


# ─── ANALYTICS SCHEMAS ───────────────────────────────────────────────────────

class TrackViewRequest(BaseModel):
    share_id: str
    session_id: str

class TrackCardViewRequest(BaseModel):
    session_id: str
    card_id: str
    duration_ms: int

class DeckAnalyticsResponse(BaseModel):
    total_views: int
    unique_viewers: int
    avg_duration_seconds: float
    card_analytics: List[Dict[str, Any]] = []
    daily_views: List[Dict[str, Any]] = []
    top_referrers: List[Dict[str, Any]] = []
    geographic: List[Dict[str, Any]] = []


# ─── NOTIFICATION SCHEMAS ───────────────────────────────────────────────────

class NotificationResponse(BaseModel):
    id: str
    type: str
    title: str
    body: Optional[str] = None
    link: Optional[str] = None
    read: bool = False
    created_at: Optional[str] = None


# ─── TEMPLATE SCHEMAS ────────────────────────────────────────────────────────

class TemplateResponse(BaseModel):
    id: str
    name: str
    description: Optional[str] = None
    category: Optional[str] = None
    thumbnail_url: Optional[str] = None
    theme: Dict[str, Any] = {}
    outline: List[Dict[str, Any]] = []
    is_premium: bool = False
    usage_count: int = 0
    is_public: bool = True


# ─── COMMON SCHEMAS ──────────────────────────────────────────────────────────

class SuccessResponse(BaseModel):
    success: bool = True
    message: Optional[str] = None

class ErrorResponse(BaseModel):
    detail: str
    code: Optional[str] = None

class HealthResponse(BaseModel):
    status: str = "healthy"
    service: str = "deckforge-api"
    version: str = "1.0.0"
    ai_configured: bool = False
    images_configured: bool = False

class ModelInfo(BaseModel):
    name: str
    display_name: str
    description: str
    input_token_limit: int
    supports_vision: bool = False
    supports_audio: bool = False

class UsageResponse(BaseModel):
    action: str
    used: int
    limit: int
    remaining: int
    reset_at: Optional[str] = None


# ─── SEARCH SCHEMAS ──────────────────────────────────────────────────────────

class SearchRequest(BaseModel):
    q: str = Field(min_length=1, max_length=200)
    type: str = "all"

class SearchResponse(BaseModel):
    decks: List[DeckListResponse] = []
    templates: List[TemplateResponse] = []


# ─── LEGACY/MAIN.PY SCHEMAS ──────────────────────────────────────────────────
# These are used by main.py and other legacy files

RENDERER_TYPES = Literal[
    "html", "react", "svg", "canvas", "webgl", "d3", "chartjs", "mermaid", "katex", "python", "graphviz", "excalidraw"
]

class Slide(BaseModel):
    id: Optional[str] = None
    mode: Literal["template", "code"] = "template"
    renderer: Optional[RENDERER_TYPES] = None
    layout: Optional[str] = None
    gradient: str = "from-indigo-600 to-purple-700"
    content: Optional[Dict[str, Any]] = None
    code_content: Optional[Dict[str, Any]] = None

class Presentation(BaseModel):
    id: Optional[str] = None
    title: str
    topic: str = ""
    audience: str = "general"
    style: str = "modern"
    theme: str = "midnight"
    slides: List[Slide] = []
    mode: Literal["template", "code", "hybrid"] = "template"
    sharing: Optional[Dict[str, Any]] = None
    metadata: Optional[Dict[str, Any]] = None

class CodeGenerateRequest(BaseModel):
    topic: str
    num_slides: int = Field(default=10, ge=3, le=20)
    audience: str = "general"
    theme: str = "midnight"
    model: Optional[str] = None

class CodeRefineRequest(BaseModel):
    slide_index: int = Field(..., ge=0)
    instruction: str
    current_html: str = ""
    current_css: str = ""
    theme: str = "midnight"
    model: Optional[str] = None

class CodeValidateRequest(BaseModel):
    html: str
    css: str

class CodeValidationResult(BaseModel):
    valid: bool
    errors: List[str] = []
    warnings: List[str] = []
    sanitized_html: Optional[str] = None
    sanitized_css: Optional[str] = None

class ConvertToCodeRequest(BaseModel):
    slide_index: int = Field(..., ge=0)
    presentation: Presentation

class ConvertToCodeResponse(BaseModel):
    slide: Slide
    converted_slide_index: int

class GetSuggestionsRequest(BaseModel):
    presentation: Presentation

class GetSuggestionsResponse(BaseModel):
    suggestions: List[Dict[str, Any]] = []

class TemplateSlideContent(BaseModel):
    heading: str
    subheading: Optional[str] = None
    body: Optional[str] = None
    bullets: Optional[List[str]] = None
    image_query: Optional[str] = None
    image_url: Optional[str] = None
    quote_text: Optional[str] = None
    quote_author: Optional[str] = None
    stats: Optional[List[Dict[str, Any]]] = None
    timeline_items: Optional[List[Dict[str, Any]]] = None
    columns: Optional[List[Dict[str, Any]]] = None
    comparison: Optional[Dict[str, Any]] = None
    speaker_notes: str = ""
