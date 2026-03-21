# backend/app/main.py
"""
DeckForge API — Main FastAPI application.
Provides endpoints for AI presentation generation and PPTX export.
"""

import asyncio
import io
import json
import logging
import platform
import time
from collections import defaultdict, deque
from typing import Optional, List, Literal
from pydantic import BaseModel, Field

if platform.system() == "Windows":
    asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())

from fastapi import FastAPI, HTTPException, Request, Header, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import google.generativeai as genai

from app.config import settings
from app.schemas import (
    GenerateRequest, Presentation, ModelInfo,
    CodeGenerateRequest, CodeRefineRequest, CodeValidateRequest,
    CodeValidationResult, ConvertToCodeRequest, ConvertToCodeResponse,
    ExportPDFRequest, ExportHTMLBundleRequest, ExportImagePackRequest,
    GetSuggestionsRequest, GetSuggestionsResponse, Slide, TemplateSlideContent
)
from app.services.ai_engine import generate_presentation
from app.services.image_service import enrich_slides_with_images
from app.services.export_engine import build_pptx, build_pptx_async
from app.services.export_service import export_to_pdf, export_to_html_bundle, export_to_image_pack
from app.services.code_engine import generate_code_slides, refine_slide_code, get_available_themes
from app.services.code_validator import validate_code
from app.services.template_to_code_converter import convert_template_to_code
from app.services.version_history import create_version, get_versions, rollback_to_version
from app.services.smart_suggestions import get_suggestions
from app.services.parallel_generation import generate_parallel
from app.services.browser_pool import initialize_browser_pool, close_browser_pool, is_browser_pool_ready
from app.services.database import init_database, PresentationStorage, VersionStorage
from app.services.auth_service import get_current_user, User
from app.services.component_library import get_all_components, get_components_by_category
from app.services.universal_code_engine import generate_universal_slides, refine_universal_slide
from app.services.universal_validator import validate_universal_code
from app.services.image_generation_service import generate_image, generate_variation, edit_image, generate_with_stable_diffusion
from app.services.auth_service import router as auth_router

# ── Logging ────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
    datefmt="%H:%M:%S",
)
logger = logging.getLogger("deckforge")
PRESENTATION_NOT_FOUND = "Presentation not found"
RATE_LIMIT_WINDOW_SECONDS = 60
_rate_limit_buckets: dict[tuple[str, str], deque[float]] = defaultdict(deque)


def _get_client_id(request: Request) -> str:
    """Return best-effort client identifier for rate limiting."""
    forwarded_for = request.headers.get("x-forwarded-for")
    if forwarded_for:
        return forwarded_for.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def _enforce_rate_limit(request: Request, scope: str, limit: int) -> None:
    """Apply a simple sliding-window request limit per client and scope."""
    if not settings.RATE_LIMIT_ENABLED:
        return

    client_id = _get_client_id(request)
    key = (scope, client_id)
    now = time.time()
    bucket = _rate_limit_buckets[key]

    while bucket and now - bucket[0] > RATE_LIMIT_WINDOW_SECONDS:
        bucket.popleft()

    if len(bucket) >= limit:
        raise HTTPException(status_code=429, detail="Rate limit exceeded")

    bucket.append(now)


def require_api_access(x_api_key: Optional[str] = Header(default=None, alias="X-API-Key")) -> None:
    """Optionally require X-API-Key for protected endpoints."""
    if not settings.REQUIRE_API_KEY:
        return
    if not settings.API_ACCESS_KEY:
        raise HTTPException(status_code=500, detail="API key protection is enabled but server key is not configured")
    if x_api_key != settings.API_ACCESS_KEY:
        raise HTTPException(status_code=401, detail="Invalid API key")


def rate_limit_general(request: Request) -> None:
    """General API rate limit for protected endpoints."""
    _enforce_rate_limit(request, "general", settings.RATE_LIMIT_PER_MINUTE)


def rate_limit_generate(request: Request) -> None:
    """Stricter generation rate limit for expensive AI endpoints."""
    _enforce_rate_limit(request, "generate", settings.RATE_LIMIT_GENERATE_PER_MINUTE)

# ── App Instance ───────────────────────────────────────
app = FastAPI(
    title="DeckForge API",
    description="AI-powered presentation generation and export",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── Include Routers ────────────────────────────────────
app.include_router(auth_router)

# ── CORS Middleware ────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ══════════════════════════════════════════════════════════
#  STARTUP EVENT
# ══════════════════════════════════════════════════════════

@app.on_event("startup")
async def startup_event():
    """Log configuration status on startup."""
    logger.info("=" * 60)
    logger.info("  DeckForge API starting up")
    logger.info("=" * 60)

    warnings = settings.validate()
    if warnings:
        for w in warnings:
            logger.warning(f"  ⚠️  {w}")
    else:
        logger.info("  ✅  All configuration validated")

    logger.info(f"  CORS origins: {settings.CORS_ORIGINS}")
    logger.info(f"  AI model: {settings.AI_MODEL}")
    
    logger.info("  Initializing database...")
    try:
        init_database()
        logger.info("  ✅  Database initialized")
    except Exception as e:
        logger.warning(f"  ⚠️  Database init failed: {e}")
    
    logger.info("  Initializing browser pool...")
    try:
        await initialize_browser_pool()
        if is_browser_pool_ready():
            logger.info("  ✅  Browser pool ready")
        else:
            logger.warning("  ⚠️  Browser pool unavailable - rendering/export features may be limited")
    except Exception as e:
        logger.warning(f"  ⚠️  Browser pool init failed: {e}")
    
    logger.info("=" * 60)


@app.get("/health")
async def health_check():
    """Health check endpoint for monitoring."""
    return {
        "status": "healthy",
        "service": "deckforge-api",
        "version": "1.0.0",
        "ai_configured": bool(settings.GOOGLE_API_KEY),
        "images_configured": bool(settings.UNSPLASH_ACCESS_KEY),
    }


@app.get("/api/models", response_model=list[ModelInfo], responses={400: {"description": "Bad request"}, 500: {"description": "Internal server error"}})
async def list_models():
    """
    List available Gemini models for the configured API key.
    Only returns models that support text generation (generateContent).
    """
    if not settings.GOOGLE_API_KEY:
        raise HTTPException(status_code=400, detail="GOOGLE_API_KEY not configured")

    try:
        genai.configure(api_key=settings.GOOGLE_API_KEY)
        models = genai.list_models()

        available_models = []
        for m in models:
            if 'generateContent' in m.supported_generation_methods:
                display_name = m.display_name if hasattr(m, 'display_name') else m.name
                description = m.description if hasattr(m, 'description') else ""
                available_models.append(ModelInfo(
                    name=m.name,
                    display_name=display_name,
                    description=description
                ))

        logger.info(f"Found {len(available_models)} available models")
        return available_models

    except Exception as e:
        logger.error(f"Error listing models: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to list models: {str(e)}")


@app.get("/api/themes")
async def list_themes():
    """
    List available design themes with their color tokens.
    """
    return get_available_themes()


@app.post("/api/generate/outline", dependencies=[Depends(require_api_access), Depends(rate_limit_general), Depends(rate_limit_generate)], responses={422: {"description": "Validation failed"}, 500: {"description": "Internal server error"}, 401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def generate_outline_endpoint(request: GenerateRequest):
    """
    Generate a presentation outline FIRST, before full generation.
    This allows users to edit, reorder, add, or remove slides before generation.
    """
    from app.services.ai_engine import generate_outline as generate_outline_func
    
    model_to_use = request.model or settings.AI_MODEL
    
    logger.info(
        f"Outline request: topic='{request.topic}', "
        f"slides={request.num_slides}, audience={request.audience}"
    )
    
    try:
        outline = await generate_outline_func(
            topic=request.topic,
            num_slides=request.num_slides,
            audience=request.audience,
            style=request.style,
            model=model_to_use,
        )
        
        return {
            "topic": request.topic,
            "outline": outline,
            "audience": request.audience,
            "style": request.style
        }
        
    except ValueError as e:
        logger.error(f"Outline generation failed: {e}")
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        logger.error(f"Unexpected error during outline generation: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/generate/from-outline", dependencies=[Depends(require_api_access), Depends(rate_limit_general), Depends(rate_limit_generate)], responses={422: {"description": "Validation failed"}, 500: {"description": "Internal server error"}, 401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def generate_from_outline(request: dict):
    """
    Generate full presentation from a user-edited outline.
    Only generates slides where enabled=true.
    """
    from app.services.ai_engine import generate_presentation
    
    topic = request.get("topic", "Presentation")
    outline = request.get("outline", [])
    audience = request.get("audience", "general")
    style = request.get("style", "modern")
    model = request.get("model")
    
    # Filter enabled slides
    enabled_items = [item for item in outline if item.get("enabled", True)]
    num_slides = len(enabled_items)
    
    if num_slides == 0:
        raise HTTPException(status_code=422, detail="No slides enabled in outline")
    
    logger.info(f"Generating from outline: {num_slides} slides")
    
    try:
        # Generate presentation with the modified structure
        presentation = await generate_presentation(
            topic=topic,
            num_slides=num_slides,
            audience=audience,
            style=style,
            model=model,
        )
        
        return presentation
        
    except Exception as e:
        logger.error(f"Generation from outline failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/generate", response_model=Presentation, dependencies=[Depends(require_api_access), Depends(rate_limit_general), Depends(rate_limit_generate)], responses={422: {"description": "Validation failed"}, 500: {"description": "Internal server error"}, 401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def generate_deck(request: GenerateRequest):
    """
    Generate a complete AI-powered presentation.
    
    Supports three modes:
    - template: Uses predefined layout templates (fastest)
    - code: Uses AI-generated HTML/CSS (most customizable)
    - hybrid: Mix of both approaches
    """
    model_to_use = request.model or settings.AI_MODEL
    
    logger.info(
        f"Generation request: topic='{request.topic}', "
        f"slides={request.num_slides}, audience={request.audience}, "
        f"mode={request.mode}, model={model_to_use}"
    )

    try:
        if request.mode == "code":
            # Code mode - generate HTML/CSS slides
            slides = await generate_code_slides(
                topic=request.topic,
                num_slides=request.num_slides,
                audience=request.audience,
                theme=request.style,
                model=model_to_use,
            )
            
            presentation = Presentation(
                title=request.topic.title(),
                theme=request.style,
                slides=slides,
                mode="code"
            )
            
        else:
            # Template mode (default)
            presentation = await generate_presentation(
                topic=request.topic,
                num_slides=request.num_slides,
                audience=request.audience,
                style=request.style,
                model=model_to_use,
            )
            presentation.mode = request.mode

        logger.info(
            f"Successfully generated '{presentation.title}' "
            f"with {len(presentation.slides)} slides (mode: {presentation.mode})"
        )
        return presentation

    except ValueError as e:
        logger.error(f"Generation failed: {e}")
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        logger.error(f"Unexpected error during generation: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Internal server error: {str(e)}"
        )


# ══════════════════════════════════════════════════════════
#  STREAMING GENERATION (Phase 7)
# ══════════════════════════════════════════════════════════

def generate_stream(request: GenerateRequest):
    """
    Stream presentation generation using Server-Sent Events.
    
    Yields each slide as it's generated for faster perceived performance.
    """
    model_to_use = request.model or settings.AI_MODEL
    
    logger.info(
        f"Streaming generation: topic='{request.topic}', "
        f"slides={request.num_slides}, mode={request.mode}"
    )
    
    async def event_generator():
        try:
            if request.mode == "code":
                slides = await generate_code_slides(
                    topic=request.topic,
                    num_slides=request.num_slides,
                    audience=request.audience,
                    theme=request.style,
                    model=model_to_use,
                )
                
                for i, slide in enumerate(slides):
                    yield f"event: slide_start\ndata: {json.dumps({'slide_index': i, 'total': len(slides)})}\n\n"
                    
                    slide_json = slide.model_dump_json()
                    yield f"event: slide_complete\ndata: {slide_json}\n\n"
                    
                    await asyncio.sleep(0.1)
                
                yield f"event: done\ndata: {json.dumps({'title': request.topic.title(), 'slide_count': len(slides)})}\n\n"
                
            else:
                presentation = await generate_presentation(
                    topic=request.topic,
                    num_slides=request.num_slides,
                    audience=request.audience,
                    style=request.style,
                    model=model_to_use,
                )
                
                for i, slide in enumerate(presentation.slides):
                    yield f"event: slide_start\ndata: {json.dumps({'slide_index': i, 'total': len(presentation.slides)})}\n\n"
                    
                    slide_json = slide.model_dump_json()
                    yield f"event: slide_complete\ndata: {slide_json}\n\n"
                    
                    await asyncio.sleep(0.1)
                
                yield f"event: done\ndata: {json.dumps({'title': presentation.title, 'slide_count': len(presentation.slides)})}\n\n"
                
        except Exception as e:
            logger.error(f"Streaming generation error: {e}")
            yield f"event: error\ndata: {json.dumps({'error': str(e)})}\n\n"
    
    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        }
    )


@app.post("/api/generate/stream", dependencies=[Depends(require_api_access), Depends(rate_limit_general), Depends(rate_limit_generate)], responses={401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def generate_stream_endpoint(request: GenerateRequest):
    """
    Stream presentation generation using Server-Sent Events.
    
    Returns slides as they're generated for faster perceived performance.
    """
    return generate_stream(request)


@app.post("/api/code/generate", dependencies=[Depends(require_api_access), Depends(rate_limit_general), Depends(rate_limit_generate)], responses={422: {"description": "Validation failed"}, 500: {"description": "Internal server error"}, 401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def generate_code_slides_endpoint(request: CodeGenerateRequest):
    """
    Generate slides using AI-written HTML/CSS code.
    This provides complete creative freedom for each slide.
    """
    model_to_use = request.model or settings.AI_MODEL
    
    logger.info(
        f"Code generation request: topic='{request.topic}', "
        f"slides={request.num_slides}, theme={request.theme}"
    )

    try:
        slides = await generate_code_slides(
            topic=request.topic,
            num_slides=request.num_slides,
            audience=request.audience,
            theme=request.theme,
            model=model_to_use,
        )

        return {
            "title": request.topic.title(),
            "theme": request.theme,
            "slides": slides,
            "mode": "code"
        }

    except ValueError as e:
        logger.error(f"Code generation failed: {e}")
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        logger.error(f"Unexpected error during code generation: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/code/refine", dependencies=[Depends(require_api_access), Depends(rate_limit_general), Depends(rate_limit_generate)], responses={422: {"description": "Validation failed"}, 500: {"description": "Internal server error"}, 401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def refine_code_slide(request: CodeRefineRequest):
    """
    Refine a specific slide's code based on user instruction.
    Allows iterative improvements through conversation.
    """
    model_to_use = request.model or settings.AI_MODEL
    
    logger.info(
        f"Code refinement: slide={request.slide_index}, "
        f"instruction='{request.instruction[:50]}...'"
    )

    try:
        result = await refine_slide_code(
            instruction=request.instruction,
            current_html=request.current_html,
            current_css=request.current_css,
            theme=request.theme,
            model=model_to_use,
        )

        return result

    except ValueError as e:
        logger.error(f"Code refinement failed: {e}")
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        logger.error(f"Unexpected error during code refinement: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/code/validate", response_model=CodeValidationResult, dependencies=[Depends(require_api_access), Depends(rate_limit_general)], responses={401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def validate_code_endpoint(request: CodeValidateRequest):
    """
    Validate and sanitize AI-generated code.
    Returns sanitized version with any issues flagged.
    """
    result = validate_code(request.html, request.css)
    return result


# ══════════════════════════════════════════════════════════════════════
#  UNIVERSAL CODE GENERATION (v3 - All Languages)
# ══════════════════════════════════════════════════════════════════════

@app.post("/api/universal/generate", dependencies=[Depends(require_api_access), Depends(rate_limit_general), Depends(rate_limit_generate)], responses={500: {"description": "Internal server error"}, 401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def generate_universal_endpoint(request: GenerateRequest):
    """
    Generate presentation using Universal Code Engine.
    
    The AI will choose the best renderer for each slide:
    - react: Complex React components with Tailwind
    - d3: Custom D3.js visualizations
    - chartjs: Standard Chart.js charts
    - mermaid: Flowcharts and diagrams
    - webgl: Three.js 3D scenes
    - katex: Mathematical formulas
    - canvas: Generative art
    - svg: Vector graphics
    """
    model_to_use = request.model or settings.AI_MODEL
    
    logger.info(
        f"Universal generation: topic='{request.topic}', "
        f"slides={request.num_slides}, theme={request.style}"
    )
    
    try:
        slides_data = await generate_universal_slides(
            topic=request.topic,
            num_slides=request.num_slides,
            audience=request.audience,
            theme=request.style,
            model=model_to_use,
        )
        
        slides = [Slide(**slide) for slide in slides_data]
        
        presentation = Presentation(
            title=request.topic.title(),
            theme=request.style,
            slides=slides,
            mode="code"
        )
        
        logger.info(f"Universal generation complete: {len(slides)} slides")
        return presentation
        
    except Exception as e:
        logger.error(f"Universal generation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/universal/validate", dependencies=[Depends(require_api_access), Depends(rate_limit_general)], responses={401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def validate_universal_endpoint(code: str, renderer: str, theme: str = "midnight"):
    """
    Validate universal code for security and syntax.
    """
    result = validate_universal_code(code, renderer, theme)
    return {
        "valid": result.valid,
        "renderer": result.renderer,
        "errors": result.errors,
        "warnings": result.warnings,
        "sanitized_code": result.sanitized_code,
        "dependencies": result.dependencies
    }


@app.post("/api/universal/refine", dependencies=[Depends(require_api_access), Depends(rate_limit_general), Depends(rate_limit_generate)], responses={500: {"description": "Internal server error"}, 401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def refine_universal_endpoint(
    instruction: str,
    current_code: str,
    current_renderer: str,
    theme: str = "midnight",
    model: Optional[str] = None
):
    """
    Refine a universal slide based on user instruction.
    """
    try:
        result = await refine_universal_slide(
            instruction=instruction,
            current_code=current_code,
            current_renderer=current_renderer,
            theme=theme,
            model=model
        )
        return result
        
    except Exception as e:
        logger.error(f"Universal refinement failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/export/pptx", dependencies=[Depends(require_api_access), Depends(rate_limit_general)], responses={500: {"description": "Internal server error"}, 401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def export_to_pptx(presentation: Presentation):
    """
    Export a presentation to a downloadable .pptx PowerPoint file.

    Accepts the full presentation JSON and returns the compiled
    binary file as a streaming download.
    Supports both template-mode and code-mode slides.
    """
    logger.info(
        f"Export request: '{presentation.title}' "
        f"({len(presentation.slides)} slides)"
    )

    try:
        pptx_bytes = await build_pptx_async(presentation)

        safe_title = "".join(
            c for c in presentation.title
            if c.isalnum() or c in (" ", "-", "_")
        ).strip() or "presentation"

        logger.info(f"Export complete: {len(pptx_bytes)} bytes")

        return StreamingResponse(
            io.BytesIO(pptx_bytes),
            media_type=(
                "application/vnd.openxmlformats-officedocument"
                ".presentationml.presentation"
            ),
            headers={
                "Content-Disposition": f'attachment; filename="{safe_title}.pptx"'
            },
        )

    except Exception as e:
        logger.error(f"Export failed: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Export failed: {str(e)}"
        )


# ══════════════════════════════════════════════════════════
#  NEW EXPORT ENDPOINTS (Phase 3)
# ══════════════════════════════════════════════════════════

@app.post("/api/export/pdf", dependencies=[Depends(require_api_access), Depends(rate_limit_general)], responses={500: {"description": "Internal server error"}, 401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def export_to_pdf_endpoint(request: ExportPDFRequest):
    """
    Export a presentation to PDF format.
    
    Renders each slide as a high-quality image and combines into PDF.
    """
    logger.info(f"PDF export request: '{request.presentation.title}'")
    
    try:
        pdf_bytes = await export_to_pdf(
            request.presentation,
            quality=request.quality
        )
        
        safe_title = "".join(
            c for c in request.presentation.title
            if c.isalnum() or c in (" ", "-", "_")
        ).strip() or "presentation"
        
        return StreamingResponse(
            io.BytesIO(pdf_bytes),
            media_type="application/pdf",
            headers={
                "Content-Disposition": f'attachment; filename="{safe_title}.pdf"'
            },
        )
        
    except Exception as e:
        logger.error(f"PDF export failed: {e}")
        raise HTTPException(status_code=500, detail=f"PDF export failed: {str(e)}")


@app.post("/api/export/html", dependencies=[Depends(require_api_access), Depends(rate_limit_general)], responses={500: {"description": "Internal server error"}, 401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def export_to_html_endpoint(request: ExportHTMLBundleRequest):
    """
    Export a presentation as a self-contained HTML file.
    
    Includes keyboard navigation, animations, and works offline.
    """
    logger.info(f"HTML export request: '{request.presentation.title}'")
    
    try:
        html_bytes = await export_to_html_bundle(
            request.presentation,
            include_animations=request.include_animations,
            navigation=request.navigation
        )
        
        safe_title = "".join(
            c for c in request.presentation.title
            if c.isalnum() or c in (" ", "-", "_")
        ).strip() or "presentation"
        
        return StreamingResponse(
            io.BytesIO(html_bytes),
            media_type="text/html",
            headers={
                "Content-Disposition": f'attachment; filename="{safe_title}.html"'
            },
        )
        
    except Exception as e:
        logger.error(f"HTML export failed: {e}")
        raise HTTPException(status_code=500, detail=f"HTML export failed: {str(e)}")


@app.post("/api/export/images", dependencies=[Depends(require_api_access), Depends(rate_limit_general)], responses={500: {"description": "Internal server error"}, 401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def export_to_images_endpoint(request: ExportImagePackRequest):
    """
    Export a presentation as a ZIP of images.
    
    Each slide is rendered as a high-quality PNG image.
    Includes metadata.json with slide titles and notes.
    """
    logger.info(f"Image pack export request: '{request.presentation.title}'")
    
    try:
        zip_bytes = await export_to_image_pack(
            request.presentation,
            quality=request.quality,
            format=request.format
        )
        
        safe_title = "".join(
            c for c in request.presentation.title
            if c.isalnum() or c in (" ", "-", "_")
        ).strip() or "presentation"
        
        return StreamingResponse(
            io.BytesIO(zip_bytes),
            media_type="application/zip",
            headers={
                "Content-Disposition": f'attachment; filename="{safe_title}-images.zip"'
            },
        )
        
    except Exception as e:
        logger.error(f"Image pack export failed: {e}")
        raise HTTPException(status_code=500, detail=f"Image pack export failed: {str(e)}")


# ══════════════════════════════════════════════════════════
#  TEMPLATE-TO-CODE CONVERSION (Phase 6)
# ══════════════════════════════════════════════════════════

@app.post("/api/convert/to-code", response_model=ConvertToCodeResponse, dependencies=[Depends(require_api_access), Depends(rate_limit_general)], responses={400: {"description": "Bad request"}, 422: {"description": "Validation failed"}, 500: {"description": "Internal server error"}, 401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def convert_to_code_endpoint(request: ConvertToCodeRequest):
    """
    Convert a template slide to code mode.
    
    Allows full customization of previously template-based slides.
    """
    logger.info(
        f"Template-to-Code conversion: slide {request.slide_index} "
        f"of '{request.presentation.title}'"
    )
    
    try:
        if request.slide_index >= len(request.presentation.slides):
            raise HTTPException(
                status_code=400,
                detail=f"Slide index {request.slide_index} out of range"
            )
        
        slide = request.presentation.slides[request.slide_index]
        
        if slide.mode == "code":
            raise HTTPException(
                status_code=400,
                detail="Slide is already in code mode"
            )
        
        converted_slide = await convert_template_to_code(
            slide=slide,
            theme=request.presentation.theme
        )
        
        request.presentation.slides[request.slide_index] = converted_slide
        
        create_version(
            presentation_id=request.presentation.id or "default",
            slides=request.presentation.slides,
            action=f"Converted slide {request.slide_index} to code mode",
            author="user"
        )
        
        return ConvertToCodeResponse(
            slide=converted_slide,
            converted_slide_index=request.slide_index
        )
        
    except ValueError as e:
        logger.error(f"Conversion failed: {e}")
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        logger.error(f"Unexpected error during conversion: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ══════════════════════════════════════════════════════════
#  VERSION HISTORY (Phase 6)
# ══════════════════════════════════════════════════════════

@app.post("/api/versions/{presentation_id}/create", dependencies=[Depends(require_api_access), Depends(rate_limit_general)], responses={401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def create_version_endpoint(presentation_id: str, presentation: Presentation):
    """
    Create a new version snapshot of a presentation.
    """
    version = create_version(
        presentation_id=presentation_id,
        slides=presentation.slides,
        action="Manual snapshot",
        author="user"
    )
    return {
        "version_id": version.version_id,
        "timestamp": version.timestamp,
        "action": version.action
    }


@app.get("/api/versions/{presentation_id}")
async def get_versions_endpoint(presentation_id: str):
    """Get all versions for a presentation."""
    versions = get_versions(presentation_id)
    return {
        "presentation_id": presentation_id,
        "versions": [
            {
                "version_id": v.version_id,
                "timestamp": v.timestamp,
                "action": v.action,
                "author": v.author,
                "diff_summary": v.diff_summary,
                "slide_count": len(v.slides)
            }
            for v in versions
        ]
    }


@app.post("/api/versions/{presentation_id}/{version_id}/rollback", dependencies=[Depends(require_api_access), Depends(rate_limit_general)], responses={404: {"description": "Version not found"}, 401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def rollback_version_endpoint(presentation_id: str, version_id: str):
    """Rollback a presentation to a specific version."""
    slides = rollback_to_version(presentation_id, version_id)
    
    if slides is None:
        raise HTTPException(status_code=404, detail="Version not found")
    
    return {
        "presentation_id": presentation_id,
        "version_id": version_id,
        "slides": slides,
        "message": f"Successfully rolled back to version {version_id}"
    }


# ══════════════════════════════════════════════════════════
#  SMART SUGGESTIONS (Phase 5)
# ══════════════════════════════════════════════════════════

@app.post("/api/suggestions", response_model=GetSuggestionsResponse, dependencies=[Depends(require_api_access), Depends(rate_limit_general), Depends(rate_limit_generate)], responses={500: {"description": "Internal server error"}, 401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def get_suggestions_endpoint(request: GetSuggestionsRequest):
    """
    Get AI-powered improvement suggestions for slides.
    
    Analyzes content and provides actionable recommendations.
    """
    logger.info(f"Getting suggestions for: '{request.presentation.title}'")
    
    try:
        suggestions = await get_suggestions(request.presentation)
        
        return GetSuggestionsResponse(suggestions=suggestions)
        
    except Exception as e:
        logger.error(f"Suggestions failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ══════════════════════════════════════════════════════════
#  BLOCK-LEVEL AI EDITING (Phase 3)
# ══════════════════════════════════════════════════════════

class AIEditBlockRequest(BaseModel):
    """Request to edit a single block with AI."""
    card_id: str
    block_id: Optional[str] = None
    block_type: Optional[str] = None
    instruction: str
    current_content: Optional[str] = None


class AIEditCardRequest(BaseModel):
    """Request to edit an entire card with AI."""
    card_id: str
    instruction: str
    card_content: Optional[str] = None


class AIQuickActionRequest(BaseModel):
    """Request for quick AI text transformations."""
    action: Literal["rewrite", "shorten", "expand", "simplify", "formalize", "add_data", "translate", "add_speaker_notes"]
    content: str
    language: Optional[str] = None


class AIGenerateBlockRequest(BaseModel):
    """Request to generate a new block from description."""
    card_id: str
    block_type: Optional[str] = None
    prompt: Optional[str] = None
    description: Optional[str] = None
    context: Optional[str] = None


@app.post("/api/ai/edit-block", dependencies=[Depends(require_api_access), Depends(rate_limit_general), Depends(rate_limit_generate)], responses={500: {"description": "Internal server error"}, 401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def ai_edit_block(
    request: AIEditBlockRequest,
    current_user: User = Depends(get_current_user)
):
    """
    Edit a single block with AI.
    
    Allows users to make specific changes to a block's content
    using natural language instructions.
    """
    from app.services.generation_pipeline import GenerationPipeline
    
    pipeline = GenerationPipeline()
    
    logger.info(f"AI edit block: card={request.card_id}, instruction='{request.instruction[:50]}...'")
    
    try:
        result = await pipeline.edit_block(
            block_id=request.block_id,
            instruction=request.instruction,
            current_content=request.current_content,
            context={"audience": "general", "deck_topic": ""}
        )
        
        return {"content": result, "success": True}
        
    except Exception as e:
        logger.error(f"Block edit failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/ai/edit-card", dependencies=[Depends(require_api_access), Depends(rate_limit_general), Depends(rate_limit_generate)], responses={500: {"description": "Internal server error"}, 401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def ai_edit_card(
    request: AIEditCardRequest,
    current_user: User = Depends(get_current_user)
):
    """
    Edit an entire card with AI.
    
    Allows users to redesign or modify an entire card
    using natural language instructions.
    """
    from app.services.generation_pipeline import GenerationPipeline
    
    pipeline = GenerationPipeline()
    
    logger.info(f"AI edit card: card={request.card_id}, instruction='{request.instruction[:50]}...'")
    
    try:
        result = await pipeline.edit_card(
            card_id=request.card_id,
            instruction=request.instruction,
            card_content=request.card_content,
            context={"audience": "general", "deck_topic": ""}
        )
        
        return {"content": result, "success": True}
        
    except Exception as e:
        logger.error(f"Card edit failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/ai/quick-action", dependencies=[Depends(require_api_access), Depends(rate_limit_general), Depends(rate_limit_generate)], responses={500: {"description": "Internal server error"}, 401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def ai_quick_action(
    request: AIQuickActionRequest,
    current_user: User = Depends(get_current_user)
):
    """
    Apply quick AI transformations to text content.
    
    Available actions:
    - rewrite: Rewrite with better phrasing
    - shorten: Make the text more concise
    - expand: Add more detail to the text
    - simplify: Make the text easier to understand
    - formalize: Make the tone more professional
    - add_data: Inject relevant statistics and data
    - translate: Translate to specified language
    - add_speaker_notes: Generate speaker notes for content
    """
    from app.services.generation_pipeline import GenerationPipeline
    
    pipeline = GenerationPipeline()
    
    action_descriptions = {
        "rewrite": "Rewrite this text with improved phrasing while maintaining the same meaning",
        "shorten": "Make this text more concise while keeping the key points",
        "expand": "Add more detail and depth to this text",
        "simplify": "Simplify this text to be easier to understand",
        "formalize": "Make this text more professional and formal",
        "add_data": "Add relevant statistics and data to support this content",
        "translate": f"Translate this text to {request.language or 'English'}",
        "add_speaker_notes": "Write speaker notes for presenting this content"
    }
    
    instruction = action_descriptions.get(request.action, f"Apply {request.action} to this content")
    
    if request.language and request.action != "translate":
        instruction = f"{instruction}. Translate to {request.language}."
    
    logger.info(f"AI quick action: action={request.action}")
    
    try:
        result = await pipeline.edit_block(
            instruction=instruction,
            current_content=request.content
        )
        
        return {"result": result, "action": request.action, "success": True}
        
    except Exception as e:
        logger.error(f"Quick action failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/ai/generate-block", dependencies=[Depends(require_api_access), Depends(rate_limit_general), Depends(rate_limit_generate)], responses={500: {"description": "Internal server error"}, 401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def ai_generate_block(
    request: AIGenerateBlockRequest,
    current_user: User = Depends(get_current_user)
):
    """
    Generate a new block from a text description.
    
    Creates content blocks (heading, text, list, chart, etc.)
    based on natural language descriptions.
    """
    from app.services.generation_pipeline import GenerationPipeline
    
    pipeline = GenerationPipeline()
    
    prompt = request.prompt or request.description or ""
    
    logger.info(f"AI generate block: card={request.card_id}, prompt='{prompt[:50]}...'")
    
    try:
        result = await pipeline.generate_block(
            card_id=request.card_id,
            block_type=request.block_type,
            prompt=prompt,
            context=request.context or ""
        )
        
        return {"content": result, "block_type": request.block_type, "success": True}
        
    except Exception as e:
        logger.error(f"Block generation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ══════════════════════════════════════════════════════════
#  PARALLEL GENERATION (Phase 7)
# ══════════════════════════════════════════════════════════

@app.post("/api/generate/parallel", dependencies=[Depends(require_api_access), Depends(rate_limit_general), Depends(rate_limit_generate)], responses={500: {"description": "Internal server error"}, 401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def generate_parallel_endpoint(request: GenerateRequest):
    """
    Generate presentation using parallel AI calls for faster performance.
    
    Generates multiple slides concurrently (up to 4 at a time).
    """
    model_to_use = request.model or settings.AI_MODEL
    
    logger.info(
        f"Parallel generation: topic='{request.topic}', "
        f"slides={request.num_slides}"
    )
    
    try:
        slides = await generate_parallel(
            topic=request.topic,
            num_slides=request.num_slides,
            audience=request.audience,
            theme=request.style,
            model=model_to_use,
            max_concurrent=4
        )
        
        presentation = Presentation(
            title=request.topic.title(),
            theme=request.style,
            slides=slides,
            mode="code"
        )
        
        logger.info(f"Parallel generation complete: {len(slides)} slides")
        return presentation
        
    except Exception as e:
        logger.error(f"Parallel generation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ══════════════════════════════════════════════════════════
#  DATABASE STORAGE (Phase 7)
# ══════════════════════════════════════════════════════════

@app.post("/api/presentations", dependencies=[Depends(require_api_access), Depends(rate_limit_general)], responses={401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def save_presentation(presentation: Presentation, current_user: User = Depends(get_current_user)):
    """Save a presentation to database."""
    import uuid
    presentation_id = presentation.id or str(uuid.uuid4())[:12]
    
    slides_data = [slide.model_dump() for slide in presentation.slides]
    
    PresentationStorage.create(
        presentation_id=presentation_id,
        user_id=current_user.id,
        title=presentation.title,
        slides=slides_data,
        theme=presentation.theme,
        mode=presentation.mode,
        topic=getattr(presentation, 'topic', ''),
        audience=getattr(presentation, 'audience', 'general'),
        style=getattr(presentation, 'style', 'modern')
    )
    
    return {"id": presentation_id, "message": "Presentation saved"}


@app.get("/api/presentations", dependencies=[Depends(require_api_access)], responses={401: {"description": "Unauthorized"}})
async def list_presentations(
    limit: int = 50, 
    offset: int = 0,
    search: str = "",
    current_user: User = Depends(get_current_user)
):
    """List all saved presentations for current user."""
    if search:
        presentations = PresentationStorage.search(current_user.id, search, limit)
    else:
        presentations = PresentationStorage.list_by_user(current_user.id, limit, offset)
    return {"presentations": presentations, "count": len(presentations)}


@app.get("/api/presentations/{presentation_id}", responses={404: {"description": "Presentation not found"}})
async def get_presentation(presentation_id: str, current_user: User = Depends(get_current_user)):
    """Get a saved presentation."""
    presentation = PresentationStorage.get(presentation_id)
    
    if not presentation:
        raise HTTPException(status_code=404, detail=PRESENTATION_NOT_FOUND)
    
    # Check ownership or shared access
    if presentation.get("user_id") != current_user.id:
        sharing = presentation.get("sharing", {})
        if not sharing.get("is_public"):
            raise HTTPException(status_code=403, detail="Access denied")
    
    slides = [Slide(**s) for s in presentation["slides"]]
    
    return Presentation(
        id=presentation["id"],
        title=presentation["title"],
        theme=presentation.get("theme", "midnight"),
        mode=presentation.get("mode", "template"),
        slides=slides
    )


@app.put("/api/presentations/{presentation_id}", dependencies=[Depends(require_api_access), Depends(rate_limit_general)], responses={404: {"description": "Presentation not found"}, 401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def update_presentation(presentation_id: str, presentation: Presentation, current_user: User = Depends(get_current_user)):
    """Update a saved presentation."""
    existing = PresentationStorage.get(presentation_id)
    if not existing:
        raise HTTPException(status_code=404, detail=PRESENTATION_NOT_FOUND)
    
    if existing.get("user_id") != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    slides_data = [slide.model_dump() for slide in presentation.slides]
    
    success = PresentationStorage.update(
        presentation_id=presentation_id,
        user_id=current_user.id,
        title=presentation.title,
        slides=slides_data,
        theme=presentation.theme,
        mode=presentation.mode
    )
    
    if not success:
        raise HTTPException(status_code=404, detail=PRESENTATION_NOT_FOUND)
    
    return {"message": "Presentation updated"}


@app.post("/api/presentations/{presentation_id}/autosave", dependencies=[Depends(require_api_access), Depends(rate_limit_general)], responses={404: {"description": "Presentation not found"}, 401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def autosave_presentation(presentation_id: str, presentation: Presentation, current_user: User = Depends(get_current_user)):
    """Auto-save a presentation (creates if doesn't exist, updates if exists)."""
    existing = PresentationStorage.get(presentation_id)
    
    slides_data = [slide.model_dump() for slide in presentation.slides]
    
    if existing:
        if existing.get("user_id") != current_user.id:
            raise HTTPException(status_code=403, detail="Access denied")
        
        PresentationStorage.update(
            presentation_id=presentation_id,
            slides=slides_data,
            title=presentation.title,
            theme=presentation.theme,
            mode=presentation.mode
        )
        return {"id": presentation_id, "message": "Presentation auto-saved", "is_new": False}
    else:
        PresentationStorage.create(
            presentation_id=presentation_id,
            user_id=current_user.id,
            title=presentation.title,
            slides=slides_data,
            theme=presentation.theme,
            mode=presentation.mode,
            topic=getattr(presentation, 'topic', ''),
            audience=getattr(presentation, 'audience', 'general'),
            style=getattr(presentation, 'style', 'modern')
        )
        return {"id": presentation_id, "message": "Presentation created", "is_new": True}


@app.delete("/api/presentations/{presentation_id}", dependencies=[Depends(require_api_access), Depends(rate_limit_general)], responses={404: {"description": "Presentation not found"}, 401: {"description": "Unauthorized"}, 429: {"description": "Too many requests"}})
async def delete_presentation(presentation_id: str, current_user: User = Depends(get_current_user)):
    """Delete a saved presentation."""
    existing = PresentationStorage.get(presentation_id)
    if not existing:
        raise HTTPException(status_code=404, detail=PRESENTATION_NOT_FOUND)
    
    if existing.get("user_id") != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    success = PresentationStorage.soft_delete(presentation_id)
    
    if not success:
        raise HTTPException(status_code=404, detail=PRESENTATION_NOT_FOUND)
    
    return {"message": "Presentation deleted"}


# ══════════════════════════════════════════════════════════
#  SHARING & COLLABORATION
# ══════════════════════════════════════════════════════════

@app.post("/api/presentations/{presentation_id}/share", dependencies=[Depends(require_api_access)], responses={404: {"description": "Presentation not found"}, 401: {"description": "Unauthorized"}})
async def share_presentation(
    presentation_id: str,
    share_request: dict,
    current_user: User = Depends(get_current_user)
):
    """Share a presentation publicly or with specific users."""
    import uuid
    
    existing = PresentationStorage.get(presentation_id)
    if not existing:
        raise HTTPException(status_code=404, detail=PRESENTATION_NOT_FOUND)
    
    if existing.get("user_id") != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    is_public = share_request.get("is_public", True)
    share_id = str(uuid.uuid4())[:8] if is_public else None
    
    sharing = {
        "is_public": is_public,
        "share_id": share_id,
        "allow_duplication": share_request.get("allow_duplication", True),
        "allow_comments": share_request.get("allow_comments", False),
    }
    
    PresentationStorage.update(presentation_id, sharing=sharing)
    
    share_url = f"/share/{share_id}" if share_id else None
    
    return {
        "message": "Sharing updated",
        "is_public": is_public,
        "share_id": share_id,
        "share_url": share_url
    }


@app.get("/api/share/{share_id}")
async def get_shared_presentation(share_id: str):
    """Get a shared presentation by share ID."""
    presentation = PresentationStorage.get_shared(share_id)
    
    if not presentation:
        raise HTTPException(status_code=404, detail="Shared presentation not found")
    
    slides = [Slide(**s) for s in presentation["slides"]]
    
    # Return without edit capability
    return {
        "title": presentation["title"],
        "theme": presentation.get("theme", "midnight"),
        "slides": [s.model_dump() for s in slides],
        "allow_duplication": presentation.get("sharing", {}).get("allow_duplication", True)
    }


@app.post("/api/presentations/{presentation_id}/duplicate", dependencies=[Depends(require_api_access)], responses={404: {"description": "Presentation not found"}, 401: {"description": "Unauthorized"}})
async def duplicate_presentation(
    presentation_id: str,
    current_user: User = Depends(get_current_user)
):
    """Duplicate a presentation."""
    import uuid
    
    existing = PresentationStorage.get(presentation_id)
    if not existing:
        raise HTTPException(status_code=404, detail=PRESENTATION_NOT_FOUND)
    
    sharing = existing.get("sharing", {})
    if not sharing.get("is_public") and sharing.get("allow_duplication") and existing.get("user_id") != current_user.id:
        raise HTTPException(status_code=403, detail="Duplication not allowed")
    
    new_id = str(uuid.uuid4())[:12]
    
    PresentationStorage.create(
        presentation_id=new_id,
        user_id=current_user.id,
        title=f"{existing['title']} (Copy)",
        slides=existing["slides"],
        theme=existing.get("theme", "midnight"),
        mode=existing.get("mode", "template"),
        topic=existing.get("topic", ""),
        audience=existing.get("audience", "general"),
        style=existing.get("style", "modern")
    )
    
    return {"id": new_id, "message": "Presentation duplicated"}



# ══════════════════════════════════════════════════════════
#  IMPORT PIPELINE
# ══════════════════════════════════════════════════════════

class ImportRequest(BaseModel):
    """Request to import content from external sources."""
    source_type: Literal["pptx", "pdf", "url", "text"]
    content: str  # file content as base64, URL, or plain text
    title: Optional[str] = "Imported Presentation"


@app.post("/api/import", dependencies=[Depends(require_api_access), Depends(rate_limit_general)], responses={422: {"description": "Import failed"}, 500: {"description": "Internal server error"}, 401: {"description": "Unauthorized"}})
async def import_presentation(request: ImportRequest, current_user: User = Depends(get_current_user)):
    """
    Import a presentation from various sources.
    
    - pptx: Base64-encoded PowerPoint file
    - pdf: Base64-encoded PDF file  
    - url: URL to extract content from
    - text: Plain text to convert to slides
    """
    import base64
    import uuid
    
    logger.info(f"Import request: type={request.source_type}")
    
    try:
        if request.source_type == "text":
            # Simple text import - split by paragraphs/sections
            slides = await _import_from_text(request.content)
            
        elif request.source_type == "url":
            # URL import - would use Playwright to extract content
            slides = await _import_from_url(request.content)
            
        elif request.source_type == "pptx":
            # PPTX import - parse PowerPoint
            file_data = base64.b64decode(request.content)
            slides = await _import_from_pptx(file_data)
            
        elif request.source_type == "pdf":
            # PDF import - extract text from PDF
            file_data = base64.b64decode(request.content)
            slides = await _import_from_pdf(file_data)
            
        else:
            raise HTTPException(status_code=422, detail=f"Unsupported source type: {request.source_type}")
        
        # Create presentation
        presentation_id = str(uuid.uuid4())[:12]
        
        presentation = Presentation(
            id=presentation_id,
            title=request.title,
            theme="midnight",
            slides=slides,
            mode="template"
        )
        
        # Save to database
        slides_data = [slide.model_dump() for slide in slides]
        PresentationStorage.create(
            presentation_id=presentation_id,
            user_id=current_user.id,
            title=request.title,
            slides=slides_data,
            theme="midnight",
            mode="template"
        )
        
        return {
            "id": presentation_id,
            "title": request.title,
            "slides": len(slides),
            "message": "Import successful"
        }
        
    except Exception as e:
        logger.error(f"Import failed: {e}")
        raise HTTPException(status_code=422, detail=f"Import failed: {str(e)}")


async def _import_from_text(text: str) -> List[Slide]:
    """Convert plain text to slides."""
    from app.services.ai_engine import generate_outline
    
    # Use AI to create structure from text
    try:
        outline = await generate_outline(
            topic=text[:100],  # Use first 100 chars as topic
            num_slides=min(10, max(3, len(text.split('\n\n')))),
            audience="general",
            style="modern"
        )
        
        slides = []
        for i, item in enumerate(outline):
            slide = Slide(
                layout=item.get("suggested_layout", "content_bullets"),
                gradient="from-indigo-600 to-purple-700",
                content=TemplateSlideContent(
                    heading=item.get("title", f"Slide {i+1}"),
                    bullets=item.get("key_points", [])[:5],
                    speaker_notes=f"Discuss: {item.get('description', '')}"
                )
            )
            slides.append(slide)
        
        return slides
        
    except Exception:
        # Fallback: simple slide per paragraph
        paragraphs = [p.strip() for p in text.split('\n\n') if p.strip()]
        slides = []
        for i, para in enumerate(paragraphs[:10]):  # Max 10 slides
            lines = para.split('\n')
            slide = Slide(
                layout="content_bullets" if len(lines) > 1 else "hero_center",
                gradient="from-indigo-600 to-purple-700",
                content=TemplateSlideContent(
                    heading=lines[0][:50] if lines else f"Slide {i+1}",
                    bullets=lines[1:] if len(lines) > 1 else None,
                    speaker_notes=""
                )
            )
            slides.append(slide)
        return slides


async def _import_from_url(url: str) -> List[Slide]:
    """Extract content from URL using Playwright."""
    from app.services.render_engine import render_engine
    
    try:
        # Would use browser to fetch and extract content
        # For now, return placeholder
        return [
            Slide(
                layout="hero_center",
                gradient="from-indigo-600 to-purple-700",
                content=TemplateSlideContent(
                    heading="Imported from URL",
                    subheading=url[:100],
                    speaker_notes=f"Content from: {url}"
                )
            )
        ]
    except Exception as e:
        logger.error(f"URL import failed: {e}")
        raise ValueError(f"Failed to import from URL: {e}")


async def _import_from_pptx(file_data: bytes) -> List[Slide]:
    """Import from PowerPoint file."""
    try:
        from pptx import Presentation as PptxPresentation
        from io import BytesIO
        
        prs = PptxPresentation(BytesIO(file_data))
        slides = []
        
        for i, slide in enumerate(prs.slides):
            # Extract title and content
            title = ""
            bullets = []
            
            for shape in slide.shapes:
                if hasattr(shape, "text"):
                    if not title:
                        title = shape.text[:100]
                    else:
                        bullets.append(shape.text[:100])
            
            layout = "hero_center" if not bullets else "content_bullets"
            
            slides.append(Slide(
                layout=layout,
                gradient=f"from-{(['indigo', 'blue', 'violet', 'rose', 'emerald', 'cyan'])[i % 6]}-600 to-{(['purple', 'cyan', 'fuchsia', 'orange', 'teal', 'blue'])[i % 6]}-700",
                content=TemplateSlideContent(
                    heading=title or f"Slide {i+1}",
                    bullets=bullets[:5] if bullets else None,
                    speaker_notes=""
                )
            ))
        
        return slides
        
    except Exception as e:
        logger.error(f"PPTX import failed: {e}")
        raise ValueError(f"Failed to import PowerPoint: {e}")


async def _import_from_pdf(file_data: bytes) -> List[Slide]:
    """Import from PDF file."""
    try:
        import PyPDF2
        from io import BytesIO
        
        reader = PyPDF2.PdfReader(BytesIO(file_data))
        text = ""
        for page in reader.pages:
            text += page.extract_text() + "\n\n"
        
        # Convert extracted text to slides
        return await _import_from_text(text)
        
    except Exception as e:
        logger.error(f"PDF import failed: {e}")
        raise ValueError(f"Failed to import PDF: {e}")


# ══════════════════════════════════════════════════════════
#  COMPONENT LIBRARY (Phase 7)
# ══════════════════════════════════════════════════════════

@app.get("/api/components")
async def get_components():
    """Get all available components."""
    return get_all_components()


@app.get("/api/components/{category}")
async def get_components_by_category_endpoint(category: str):
    """Get components by category."""
    components = get_components_by_category(category)
    return {"category": category, "components": components}


# ══════════════════════════════════════════════════════════
#  AI IMAGE GENERATION
# ══════════════════════════════════════════════════════════

class GenerateImageRequest(BaseModel):
    """Request to generate an image with AI."""
    prompt: str = Field(..., min_length=1, max_length=4000)
    size: str = Field(default="1024x1024")
    quality: str = Field(default="standard")
    style: Optional[str] = None


class EditImageRequest(BaseModel):
    """Request to edit an image with AI."""
    image_data_url: str
    prompt: str
    mask_data_url: Optional[str] = None
    size: str = "1024x1024"


class VariationRequest(BaseModel):
    """Request to create image variation."""
    image_data_url: str
    size: str = "1024x1024"


@app.post("/api/images/generate", dependencies=[Depends(require_api_access), Depends(rate_limit_general)], responses={422: {"description": "Generation failed"}, 500: {"description": "Internal server error"}, 401: {"description": "Unauthorized"}})
async def generate_image_endpoint(
    request: GenerateImageRequest,
    current_user: User = Depends(get_current_user)
):
    """
    Generate an image using DALL-E 3.
    
    Supports:
    - DALL-E 3 (default)
    - Stable Diffusion (if configured)
    """
    logger.info(f"Image generation request: {request.prompt[:50]}...")
    
    # Try DALL-E first
    image_data = await generate_image(
        prompt=request.prompt,
        size=request.size,
        quality=request.quality,
        style=request.style
    )
    
    # Fallback to Stable Diffusion if DALL-E fails
    if not image_data:
        logger.info("DALL-E failed, trying Stable Diffusion...")
        image_data = await generate_with_stable_diffusion(
            prompt=request.prompt,
            width=1024,
            height=1024
        )
    
    if not image_data:
        raise HTTPException(
            status_code=422,
            detail="Image generation failed. Please check your API keys."
        )
    
    return {
        "image_data": image_data,
        "prompt": request.prompt,
        "size": request.size
    }


@app.post("/api/images/variation", dependencies=[Depends(require_api_access), Depends(rate_limit_general)], responses={422: {"description": "Generation failed"}, 500: {"description": "Internal server error"}, 401: {"description": "Unauthorized"}})
async def generate_variation_endpoint(
    request: VariationRequest,
    current_user: User = Depends(get_current_user)
):
    """Generate a variation of an existing image."""
    logger.info("Image variation request")
    
    image_data = await generate_variation(
        image_data_url=request.image_data_url,
        size=request.size
    )
    
    if not image_data:
        raise HTTPException(
            status_code=422,
            detail="Image variation failed"
        )
    
    return {"image_data": image_data}


@app.post("/api/images/edit", dependencies=[Depends(require_api_access), Depends(rate_limit_general)], responses={422: {"description": "Edit failed"}, 500: {"description": "Internal server error"}, 401: {"description": "Unauthorized"}})
async def edit_image_endpoint(
    request: EditImageRequest,
    current_user: User = Depends(get_current_user)
):
    """Edit an image using AI (with optional mask)."""
    logger.info("Image edit request")
    
    image_data = await edit_image(
        image_data_url=request.image_data_url,
        prompt=request.prompt,
        mask_data_url=request.mask_data_url,
        size=request.size
    )
    
    if not image_data:
        raise HTTPException(
            status_code=422,
            detail="Image edit failed"
        )
    
    return {"image_data": image_data}


# ══════════════════════════════════════════════════════════
#  SHUTDOWN EVENT
# ══════════════════════════════════════════════════════════

@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup on shutdown."""
    logger.info("DeckForge API shutting down...")
    
    try:
        await close_browser_pool()
        logger.info("Browser pool closed")
    except Exception as e:
        logger.warning(f"Error closing browser pool: {e}")
    
    logger.info("Shutdown complete")
