# backend/app/schemas.py
from __future__ import annotations
from pydantic import BaseModel, Field
from typing import Optional, List, Literal, Dict, Any


# ══════════════════════════════════════════════════════════
#  RENDERER TYPES (v3 - Universal)
# ══════════════════════════════════════════════════════════

RENDERER_TYPES = Literal[
    "html",       # Plain HTML+CSS
    "react",       # React JSX with Tailwind
    "svg",        # Raw SVG
    "canvas",     # Canvas 2D API
    "webgl",      # Three.js / WebGL
    "d3",         # D3.js visualizations
    "chartjs",    # Chart.js
    "mermaid",    # Mermaid diagrams
    "katex",      # KaTeX math
    "python",      # Python/matplotlib
    "graphviz",   # Graphviz DOT
    "excalidraw", # Excalidraw
]


ALLOWED_DEPENDENCIES = [
    "react", "react-dom", "react-dom/client",
    "recharts", "chart.js", "d3", "d3-selection", "d3-scale", "d3-axis", "d3-shape",
    "three", "@react-three/fiber", "@react-three/drei",
    "framer-motion", "motion",
    "mermaid", "@mermaid-js/mermaid",
    "katex",
    "roughjs", "roughjs/esm/canvas",
    "lottie-web", "lottie.js",
    "tsparticles", "tsparticles-slim",
    "gsap",
    "lucide-react",
    "clsx", "tailwind-merge",
    "@emotion/react", "@emotion/styled",
]


# ══════════════════════════════════════════════════════════
#  REQUEST SCHEMAS
# ══════════════════════════════════════════════════════════

class GenerateRequest(BaseModel):
    """Incoming request to generate a presentation."""
    topic: str = Field(..., min_length=2, max_length=500, examples=["The Future of AI"])
    num_slides: int = Field(default=10, ge=3, le=20)
    audience: str = Field(default="general", examples=["executives", "students"])
    style: str = Field(default="modern", examples=["minimal", "bold", "corporate"])
    model: Optional[str] = Field(default=None, examples=["gemini-1.5-flash"])
    mode: Literal["template", "code", "hybrid"] = Field(default="template")
    renderer: Optional[RENDERER_TYPES] = Field(default="react")


class CodeSlideMetadata(BaseModel):
    """Metadata extracted from code slides for accessibility."""
    heading: str
    speaker_notes: Optional[str] = ""
    image_urls: List[str] = Field(default_factory=list)


class CodeSlideContent(BaseModel):
    """Content for code-generated slides."""
    html: str
    css: str
    metadata: CodeSlideMetadata


class TemplateSlideContent(BaseModel):
    """Content for template-based slides."""
    heading: str
    subheading: Optional[str] = None
    body: Optional[str] = None
    bullets: Optional[List[str]] = None
    image_query: Optional[str] = None
    image_url: Optional[str] = None
    quote_text: Optional[str] = None
    quote_author: Optional[str] = None
    stats: Optional[List[StatItem]] = None
    timeline_items: Optional[List[TimelineItem]] = None
    columns: Optional[List[ColumnItem]] = None
    comparison: Optional[ComparisonData] = None
    speaker_notes: Optional[str] = ""


class SlideContentUnion(BaseModel):
    """Union type for either template or code slide content."""
    mode: Literal["template", "code"]
    template_content: Optional[TemplateSlideContent] = None
    code_content: Optional[CodeSlideContent] = None
    original_template: Optional[str] = None


# ══════════════════════════════════════════════════════════
#  SLIDE CONTENT SUB-MODELS (Template Mode)
# ══════════════════════════════════════════════════════════

class StatItem(BaseModel):
    """A single statistic card."""
    value: str = Field(..., examples=["85%"])
    label: str = Field(..., examples=["Accuracy"])


class TimelineItem(BaseModel):
    """A single timeline entry."""
    year: str = Field(..., examples=["2012"])
    event: str = Field(..., examples=["AlexNet wins ImageNet"])


class ColumnItem(BaseModel):
    """A column in multi-column layouts."""
    title: str
    body: str
    icon: str = "zap"


class ComparisonSide(BaseModel):
    """One side of a comparison layout."""
    title: str
    bullets: List[str] = Field(default_factory=list)


class ComparisonData(BaseModel):
    """Full comparison with left and right sides."""
    left: ComparisonSide
    right: ComparisonSide


# ══════════════════════════════════════════════════════════
#  SLIDE & PRESENTATION
# ══════════════════════════════════════════════════════════

class UniversalSlideContent(BaseModel):
    """Universal content for code-generated slides (v3)."""
    code: str = Field(..., description="The actual source code")
    renderer: RENDERER_TYPES = Field(default="react", description="Which runtime to use")
    dependencies: List[str] = Field(default_factory=list, description="npm packages needed")
    assets: Dict[str, Any] = Field(default_factory=dict, description="External resources")
    metadata: Optional[Dict[str, Any]] = Field(default_factory=dict)


class Slide(BaseModel):
    """A single slide with layout type and content."""
    id: Optional[str] = None
    mode: Literal["template", "code"] = "template"
    renderer: Optional[RENDERER_TYPES] = Field(default=None, examples=["react", "d3", "html"])
    layout: Optional[str] = Field(default=None, examples=["hero_center", "content_bullets"])
    gradient: Optional[str] = "from-indigo-600 to-purple-700"
    content: Optional[TemplateSlideContent] = None
    code_content: Optional[CodeSlideContent] = None
    universal_content: Optional[UniversalSlideContent] = None
    original_template: Optional[str] = None


class Presentation(BaseModel):
    """A complete presentation deck."""
    id: Optional[str] = None
    title: str
    topic: Optional[str] = ""
    audience: str = "general"
    style: str = "modern"
    theme: str = "midnight"
    slides: List[Slide]
    mode: Literal["template", "code", "hybrid"] = "template"
    sharing: Optional[Dict[str, Any]] = None
    metadata: Optional[Dict[str, Any]] = None


class SharingConfig(BaseModel):
    """Sharing configuration for a presentation."""
    is_public: bool = False
    share_id: Optional[str] = None
    password: Optional[str] = None
    allow_duplication: bool = True
    allow_comments: bool = False
    custom_domain: Optional[str] = None
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    og_image_url: Optional[str] = None


class SharePresentationRequest(BaseModel):
    """Request to share a presentation."""
    is_public: bool = True
    password: Optional[str] = None
    allow_duplication: bool = True
    allow_comments: bool = False


class ModelInfo(BaseModel):
    """Information about an available AI model."""
    name: str
    display_name: str
    description: str


# ══════════════════════════════════════════════════════════
#  CODE GENERATION SCHEMAS
# ══════════════════════════════════════════════════════════

class CodeGenerateRequest(BaseModel):
    """Request to generate code-mode slides."""
    topic: str = Field(..., min_length=2, max_length=500)
    num_slides: int = Field(default=10, ge=3, le=20)
    audience: str = Field(default="general")
    theme: str = Field(default="midnight")
    model: Optional[str] = None


class CodeRefineRequest(BaseModel):
    """Request to refine a specific slide's code."""
    slide_index: int = Field(..., ge=0)
    instruction: str = Field(..., min_length=1, max_length=500)
    current_html: str
    current_css: str
    theme: str = "midnight"
    model: Optional[str] = None


class CodeValidateRequest(BaseModel):
    """Request to validate generated code."""
    html: str
    css: str


class CodeValidationResult(BaseModel):
    """Result of code validation."""
    valid: bool
    errors: List[str] = Field(default_factory=list)
    warnings: List[str] = Field(default_factory=list)
    sanitized_html: Optional[str] = None
    sanitized_css: Optional[str] = None


class CodeGenerateResponse(BaseModel):
    """Response for code generation."""
    slides: List[Slide]
    theme: str = "midnight"


# ══════════════════════════════════════════════════════════
#  TEMPLATE-TO-CODE CONVERSION
# ══════════════════════════════════════════════════════════

class ConvertToCodeRequest(BaseModel):
    """Request to convert a template slide to code mode."""
    slide_index: int = Field(..., ge=0)
    presentation: Presentation


class ConvertToCodeResponse(BaseModel):
    """Response for template-to-code conversion."""
    slide: Slide
    converted_slide_index: int


# ══════════════════════════════════════════════════════════
#  VERSION HISTORY
# ══════════════════════════════════════════════════════════

class VersionEntry(BaseModel):
    """A single version snapshot."""
    version_id: str
    timestamp: str
    action: str
    author: Literal["ai", "user"]
    slides: List[Slide]
    diff_summary: Optional[str] = None


class PresentationVersion(BaseModel):
    """Presentation with version history."""
    presentation: Presentation
    versions: List[VersionEntry] = Field(default_factory=list)


class VersionDiff(BaseModel):
    """Diff between two versions."""
    from_version: str
    to_version: str
    changes: List[str]


# ══════════════════════════════════════════════════════════
#  EXPORT FORMATS
# ══════════════════════════════════════════════════════════

class ExportRequest(BaseModel):
    """Base export request."""
    presentation: Presentation


class ExportPDFRequest(ExportRequest):
    """Request to export as PDF."""
    quality: Literal["low", "medium", "high"] = "high"


class ExportHTMLBundleRequest(ExportRequest):
    """Request to export as HTML bundle."""
    include_animations: bool = True
    navigation: Literal["keyboard", "click", "auto"] = "keyboard"


class ExportImagePackRequest(ExportRequest):
    """Request to export as image pack (ZIP)."""
    quality: Literal["low", "medium", "high"] = "high"
    format: Literal["png", "jpg"] = "png"


class ExportJobResponse(BaseModel):
    """Response for async export job."""
    job_id: str
    status: Literal["pending", "processing", "completed", "failed"]
    download_url: Optional[str] = None
    expires_at: Optional[str] = None


# ══════════════════════════════════════════════════════════
#  SMART SUGGESTIONS
# ══════════════════════════════════════════════════════════

class SlideSuggestion(BaseModel):
    """AI-generated suggestion for a slide."""
    slide_index: int
    suggestions: List[str]
    confidence: float = 1.0


class GetSuggestionsRequest(BaseModel):
    """Request to get AI suggestions for slides."""
    presentation: Presentation


class GetSuggestionsResponse(BaseModel):
    """Response with slide suggestions."""
    suggestions: List[SlideSuggestion]


# ══════════════════════════════════════════════════════════
#  STREAMING GENERATION
# ══════════════════════════════════════════════════════════

class SlideStreamEvent(BaseModel):
    """Event for streaming slide generation."""
    event: Literal["slide_start", "slide_complete", "error", "done"]
    slide_index: int = 0
    slide_data: Optional[Slide] = None
    message: Optional[str] = None


# ══════════════════════════════════════════════════════════
#  CONVERSATION / CHAT HISTORY
# ══════════════════════════════════════════════════════════

class ChatMessage(BaseModel):
    """A single chat message."""
    role: Literal["user", "assistant"]
    content: str
    timestamp: str


class Conversation(BaseModel):
    """Conversation thread for slide refinement."""
    conversation_id: str
    presentation_id: Optional[str] = None
    messages: List[ChatMessage] = []
    created_at: str
    updated_at: str


class RefineWithHistoryRequest(BaseModel):
    """Request to refine with conversation history."""
    conversation_id: Optional[str] = None
    slide_index: int = Field(..., ge=0)
    instruction: str = Field(..., min_length=1, max_length=1000)
    current_html: str
    current_css: str
    theme: str = "midnight"
    model: Optional[str] = None
