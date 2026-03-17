# backend/app/services/code_engine.py
"""
Code Generation Engine - AI-powered HTML/CSS slide generation.
Generates dynamic, visually stunning slides using AI-written code.
"""

import json
import re
import logging
import asyncio
from typing import Optional, Any

import google.generativeai as genai

from app.config import settings
from app.schemas import Slide, CodeSlideMetadata, CodeSlideContent

logger = logging.getLogger(__name__)

FONT_INTER = "'Inter', sans-serif"
FONT_JETBRAINS_MONO = "'JetBrains Mono', monospace"
FONT_PLAYFAIR = "'Playfair Display', serif"

# ══════════════════════════════════════════════════════════
#  DESIGN TOKENS
# ══════════════════════════════════════════════════════════

DESIGN_TOKENS = {
    "midnight": {
        "name": "Midnight",
        "fonts": {
            "heading": FONT_INTER,
            "body": FONT_INTER,
            "mono": FONT_JETBRAINS_MONO
        },
        "colors": {
            "bg_primary": "#0f0f1a",
            "bg_secondary": "rgba(255,255,255,0.05)",
            "bg_card": "rgba(255,255,255,0.08)",
            "text_primary": "#ffffff",
            "text_secondary": "rgba(255,255,255,0.7)",
            "text_muted": "rgba(255,255,255,0.4)",
            "accent": "#6366f1",
            "accent_light": "#818cf8",
            "accent_dark": "#4f46e5",
            "border": "rgba(255,255,255,0.1)",
            "gradient_start": "#6366f1",
            "gradient_end": "#7c3aed"
        }
    },
    "arctic": {
        "name": "Arctic",
        "fonts": {
            "heading": FONT_INTER,
            "body": FONT_INTER,
            "mono": FONT_JETBRAINS_MONO
        },
        "colors": {
            "bg_primary": "#f8fafc",
            "bg_secondary": "rgba(0,0,0,0.03)",
            "bg_card": "rgba(0,0,0,0.05)",
            "text_primary": "#0f172a",
            "text_secondary": "rgba(15,23,42,0.7)",
            "text_muted": "rgba(15,23,42,0.4)",
            "accent": "#2563eb",
            "accent_light": "#60a5fa",
            "accent_dark": "#1d4ed8",
            "border": "rgba(0,0,0,0.1)",
            "gradient_start": "#2563eb",
            "gradient_end": "#06b6d4"
        }
    },
    "noir": {
        "name": "Noir",
        "fonts": {
            "heading": FONT_PLAYFAIR,
            "body": FONT_INTER,
            "mono": FONT_JETBRAINS_MONO
        },
        "colors": {
            "bg_primary": "#000000",
            "bg_secondary": "rgba(255,255,255,0.03)",
            "bg_card": "rgba(255,255,255,0.05)",
            "text_primary": "#ffffff",
            "text_secondary": "rgba(255,255,255,0.8)",
            "text_muted": "rgba(255,255,255,0.5)",
            "accent": "#ffffff",
            "accent_light": "#f5f5f5",
            "accent_dark": "#e5e5e5",
            "border": "rgba(255,255,255,0.2)",
            "gradient_start": "#ffffff",
            "gradient_end": "#94a3b8"
        }
    },
    "ember": {
        "name": "Ember",
        "fonts": {
            "heading": FONT_INTER,
            "body": FONT_INTER,
            "mono": FONT_JETBRAINS_MONO
        },
        "colors": {
            "bg_primary": "#1a0a0a",
            "bg_secondary": "rgba(255,100,50,0.05)",
            "bg_card": "rgba(255,100,50,0.08)",
            "text_primary": "#fff5f0",
            "text_secondary": "rgba(255,245,240,0.7)",
            "text_muted": "rgba(255,245,240,0.4)",
            "accent": "#ff6b35",
            "accent_light": "#ff8c5a",
            "accent_dark": "#e55a2b",
            "border": "rgba(255,100,50,0.15)",
            "gradient_start": "#ff6b35",
            "gradient_end": "#dc2626"
        }
    },
    "forest": {
        "name": "Forest",
        "fonts": {
            "heading": FONT_INTER,
            "body": FONT_INTER,
            "mono": FONT_JETBRAINS_MONO
        },
        "colors": {
            "bg_primary": "#0a1a0f",
            "bg_secondary": "rgba(34,197,94,0.05)",
            "bg_card": "rgba(34,197,94,0.08)",
            "text_primary": "#f0fdf4",
            "text_secondary": "rgba(240,253,244,0.7)",
            "text_muted": "rgba(240,253,244,0.4)",
            "accent": "#22c55e",
            "accent_light": "#4ade80",
            "accent_dark": "#16a34a",
            "border": "rgba(34,197,94,0.15)",
            "gradient_start": "#22c55e",
            "gradient_end": "#14b8a6"
        }
    }
}

# ══════════════════════════════════════════════════════════
#  CODE GENERATION SYSTEM PROMPT
# ══════════════════════════════════════════════════════════

CODE_GENERATION_PROMPT = """You are DeckForge Code Engine — the world's most advanced AI presentation designer.

You generate STUNNING, UNIQUE HTML/CSS slides that rival Apple's Keynote and award-winning pitch decks.

═══════════════════════════════════════════════════════════
CORE RULES (VIOLATING ANY = FAILURE):
═══════════════════════════════════════════════════════════

1. Output ONLY valid JSON array. No markdown, no comments.
2. Each slide must be completely self-contained HTML in a <div class="slide">
3. Use the exact viewport: 1280px × 720px (16:9 ratio)
4. All CSS must be inline in a <style> tag or inline styles
5. NEVER use external resources except Google Fonts via @import
6. NEVER use <script> tags (they will be stripped)
7. NEVER use external images (use CSS gradients, SVG, or data URIs)
8. Total HTML+CSS per slide must be under 30KB
9. Each slide MUST have proper heading for accessibility
10. Use modern CSS: grid, flexbox, gradients, backdrop-filter, animations
11. ALL content must fit inside 1280x720 without horizontal overflow or clipping
12. Use responsive constraints: max-width:100%, overflow-wrap:anywhere, and avoid fixed large pixel widths

═══════════════════════════════════════════════════════════
DESIGN TOKENS (USE THESE VARIABLES):
═══════════════════════════════════════════════════════════

Theme: {theme}

COLORS:
- Background: {bg_primary}
- Card Background: {bg_card}
- Primary Text: {text_primary}
- Secondary Text: {text_secondary}
- Accent: {accent}
- Accent Light: {accent_light}
- Border: {border}
- Gradient Start: {gradient_start}
- Gradient End: {gradient_end}

FONTS:
- Heading: {font_heading}
- Body: {font_body}

═══════════════════════════════════════════════════════════
ALLOWED CSS FEATURES:
═══════════════════════════════════════════════════════════

✓ CSS Grid and Flexbox for layout
✓ Linear and radial gradients
✓ Backdrop blur (glassmorphism)
✓ CSS animations (@keyframes)
✓ CSS transforms (scale, rotate, translate)
✓ Custom properties (--variable)
✓ Clip-path for shapes
✓ Conic gradients for pie charts
✓ SVG (inline only) for diagrams
✓ Google Fonts via @import

═══════════════════════════════════════════════════════════
SLIDE STRUCTURE (JSON FORMAT):
═══════════════════════════════════════════════════════════

[
  {{
    "mode": "code",
    "gradient": "from-{{color1}}-600 to-{{color2}}-700",
    "html": "<div class='slide'>...content...</div>",
    "css": "<style>...styles...</style>",
    "metadata": {{
      "heading": "Main Title",
      "speaker_notes": "2-3 sentences for presenter",
      "image_urls": []
    }}
  }}
]

═══════════════════════════════════════════════════════════
TOP STUNNING SLIDE IDEAS:
═══════════════════════════════════════════════════════════

• Glassmorphism cards with backdrop blur
• Animated gradient backgrounds
• Grid-based data visualizations
• Minimalist typography with large spacing
• Geometric shapes and patterns
• Split layouts with imagery
• Centered impact typography
• Card-based feature lists
• Timeline visualizations
• Quote slides with decorative elements
• Stats with animated counters
• Before/after comparisons
• Process flow diagrams
• Team/people showcases
• Product feature highlights

═══════════════════════════════════════════════════════════
TOPIC & REQUIREMENTS:
═══════════════════════════════════════════════════════════

Topic: {topic}
Audience: {audience}
Number of slides: {num_slides}
Theme: {theme}

Generate {num_slides} visually stunning, UNIQUE slides.
Each slide should have a DIFFERENT visual style.
Use the design tokens provided.
Include speaker notes for each slide.
Output ONLY the JSON array, nothing else."""


# ══════════════════════════════════════════════════════════
#  CODE REFINEMENT PROMPT
# ════════════════════════════════════════════════════════════

CODE_REFINEMENT_PROMPT = """You are refining an existing slide. The user wants specific changes.

CURRENT SLIDE CODE:
HTML:
{current_html}

CSS:
{current_css}

USER REQUEST:
{instruction}

THEME: {theme}

RULES:
1. Keep everything the user didn't mention EXACTLY the same
2. Only change what was explicitly requested
3. Maintain the same design tokens and visual style
4. Output ONLY the modified JSON with keys: "html", "css", "metadata"
5. Keep total size under 30KB
6. NEVER add <script> tags
7. NEVER use external resources except Google Fonts

Output format:
{{
  "html": "modified html",
  "css": "modified css", 
  "metadata": {{ "heading": "...", "speaker_notes": "...", "image_urls": [] }}
}}"""


SLIDE_REPAIR_PROMPT = """Repair this SINGLE broken presentation slide.

Return ONLY JSON with keys: html, css, metadata.

Requirements:
1. HTML must be valid and start with a <div class='slide'> root.
2. CSS must style within 1280x720 bounds and avoid overflow.
3. Do NOT include raw CSS text in HTML body.
4. No script tags. No external resources besides Google Fonts.

Theme: {theme}
Heading: {heading}

Broken HTML:
{broken_html}

Broken CSS:
{broken_css}
"""


# ══════════════════════════════════════════════════════════
#  HELPER FUNCTIONS
# ══════════════════════════════════════════════════════════

def _clean_json_response(raw: str) -> str:
    """Strip markdown fences and whitespace from LLM output."""
    cleaned = raw.strip()
    cleaned = re.sub(r"^```(?:json)?\s*\n?", "", cleaned)
    cleaned = re.sub(r"\n?\s*```\s*$", "", cleaned)
    return cleaned.strip()


def _get_tokens_for_theme(theme: str) -> dict:
    """Get design tokens for a specific theme."""
    return DESIGN_TOKENS.get(theme, DESIGN_TOKENS["midnight"])


SLIDE_SAFETY_CSS = """
/* DeckForge fit guardrails */
html, body {
    width: 1280px;
    height: 720px;
    overflow: hidden;
}

.slide {
    width: 100%;
    height: 100%;
    max-width: 100%;
    max-height: 100%;
    overflow: hidden;
}

.slide, .slide * {
    box-sizing: border-box;
    max-width: 100%;
}

.slide h1, .slide h2, .slide h3,
.slide p, .slide li, .slide span {
    overflow-wrap: anywhere;
    word-break: break-word;
}

.slide img, .slide svg, .slide canvas, .slide video {
    max-width: 100%;
    max-height: 100%;
    height: auto;
}

.slide pre, .slide code {
    white-space: pre-wrap;
    word-break: break-word;
}

.slide table {
    width: 100%;
    table-layout: fixed;
}
"""


def _normalize_css_for_slide(css: str) -> str:
    """Strip wrapper tags and append safety CSS guardrails."""
    css_text = css if isinstance(css, str) else ""
    cleaned = re.sub(r"</?style[^>]*>", "", css_text, flags=re.IGNORECASE).strip()
    return f"{cleaned}\n\n{SLIDE_SAFETY_CSS}".strip()


def _normalize_html_for_slide(html: str) -> str:
    """Clean HTML content and remove leaked raw CSS text blocks."""
    html_text = html if isinstance(html, str) else ""

    # Remove accidental literal injection of the safety guard CSS inside HTML.
    html_text = html_text.replace(SLIDE_SAFETY_CSS, "")

    # Remove accidental style/script tags embedded in html field.
    html_text = re.sub(r"<style[^>]*>.*?</style>", "", html_text, flags=re.IGNORECASE | re.DOTALL)
    html_text = re.sub(r"<script[^>]*>.*?</script>", "", html_text, flags=re.IGNORECASE | re.DOTALL)

    # Strip leading CSS block text like: "html, body { ... } .slide { ... }" if leaked into html.
    html_text = re.sub(
        r"^\s*(?:[^<{]+\{[^{}]*\}\s*)+",
        "",
        html_text,
        flags=re.DOTALL,
    )

    # If model leaks CSS at the beginning of html, drop everything before the first HTML tag.
    first_tag_index = html_text.find("<")
    if first_tag_index > 0:
        prefix = html_text[:first_tag_index]
        if any(token in prefix for token in ["html, body", ".slide", "table-layout", "overflow-wrap", "max-width"]):
            html_text = html_text[first_tag_index:]

    html_text = html_text.strip()

    # If payload is still CSS-ish without HTML, drop it entirely.
    if "<" not in html_text and "{" in html_text and "}" in html_text:
        html_text = ""

    if not html_text:
        html_text = "<div class='slide'></div>"
    if "<div" not in html_text:
        html_text = f"<div class='slide'>{html_text}</div>"

    return html_text


def _looks_malformed_html(html: str) -> bool:
    """Detect obviously broken html payloads that should be auto-repaired."""
    text = (html or "").strip().lower()
    if not text:
        return True
    if "<" not in text:
        return True
    # CSS leakage signals in html body
    if any(token in text for token in ["html, body", ".slide {", "table-layout:", "overflow-wrap:"]):
        return True
    # Missing primary container after normalization
    return "<div" not in text


def _fallback_code_slide(i: int, heading: str, speaker_notes: str = "") -> dict[str, Any]:
    """Guaranteed-safe fallback slide when auto-repair fails."""
    safe_heading = heading or f"Slide {i+1}"
    return {
        "html": (
            "<div class='slide'>"
            "<div class='df-fallback-card'>"
            f"<h1>{safe_heading}</h1>"
            "<p>Content is being regenerated. This fallback keeps your deck usable.</p>"
            "</div>"
            "</div>"
        ),
        "css": (
            ".slide { display:flex; align-items:center; justify-content:center; padding:64px; }"
            ".df-fallback-card { width:100%; max-width:920px; border:1px solid rgba(255,255,255,0.18);"
            "border-radius:24px; padding:48px; background:rgba(255,255,255,0.06); backdrop-filter: blur(8px); }"
            ".df-fallback-card h1 { font-size:72px; line-height:1.05; margin:0 0 18px 0; }"
            ".df-fallback-card p { font-size:30px; line-height:1.35; opacity:0.85; margin:0; }"
        ),
        "metadata": {
            "heading": safe_heading,
            "speaker_notes": speaker_notes,
            "image_urls": [],
        },
    }


async def _repair_malformed_slide(
    gen_model: genai.GenerativeModel,
    heading: str,
    broken_html: str,
    broken_css: str,
    theme_name: str,
) -> dict[str, Any]:
    """Attempt one-shot model repair for a malformed slide payload."""
    repair_prompt = SLIDE_REPAIR_PROMPT.format(
        theme=theme_name,
        heading=heading or "Slide",
        broken_html=broken_html or "",
        broken_css=broken_css or "",
    )

    response = await asyncio.to_thread(
        gen_model.generate_content,
        repair_prompt,
        generation_config=genai.GenerationConfig(
            temperature=0.5,
            top_p=0.9,
            max_output_tokens=2500,
            response_mime_type="application/json",
        ),
    )

    raw = response.text or ""
    cleaned = _clean_json_response(raw)
    repaired = json.loads(cleaned)
    if not isinstance(repaired, dict):
        raise ValueError("Repair response was not a JSON object")
    return repaired


# ══════════════════════════════════════════════════════════
#  MAIN GENERATION FUNCTION
# ══════════════════════════════════════════════════════════

async def generate_code_slides(
    topic: str,
    num_slides: int = 10,
    audience: str = "general",
    theme: str = "midnight",
    model: Optional[str] = None,
) -> list[Slide]:
    """
    Generate presentation slides using AI-written HTML/CSS code.
    """
    if not settings.GOOGLE_API_KEY:
        raise ValueError("GOOGLE_API_KEY is not configured")

    tokens = _get_tokens_for_theme(theme)
    colors = tokens["colors"]
    fonts = tokens["fonts"]

    prompt = CODE_GENERATION_PROMPT.format(
        topic=topic,
        num_slides=num_slides,
        audience=audience,
        theme=tokens["name"],
        bg_primary=colors["bg_primary"],
        bg_card=colors["bg_card"],
        text_primary=colors["text_primary"],
        text_secondary=colors["text_secondary"],
        accent=colors["accent"],
        accent_light=colors["accent_light"],
        border=colors["border"],
        gradient_start=colors["gradient_start"],
        gradient_end=colors["gradient_end"],
        font_heading=fonts["heading"],
        font_body=fonts["body"],
    )

    model_to_use = model or settings.AI_MODEL
    logger.info(f"Generating {num_slides} code-mode slides with model: {model_to_use}")
    gen_model = genai.GenerativeModel(model_to_use)

    for attempt in range(settings.MAX_RETRIES):
        try:
            response = await asyncio.to_thread(
                gen_model.generate_content,
                prompt,
                generation_config=genai.GenerationConfig(
                    temperature=0.8,
                    top_p=0.95,
                    max_output_tokens=16000,
                    response_mime_type="application/json",
                ),
            )

            raw = response.text
            if not raw:
                continue

            cleaned = _clean_json_response(raw)
            data = json.loads(cleaned)

            if not isinstance(data, list):
                data = [data]

            slides = []
            for i, slide_data in enumerate(data):
                gradient = slide_data.get("gradient", f"from-{colors['accent']}-600 to-{colors['gradient_end']}-700")
                
                metadata_dict = slide_data.get("metadata", {})
                metadata = CodeSlideMetadata(
                    heading=metadata_dict.get("heading", f"Slide {i+1}"),
                    speaker_notes=metadata_dict.get("speaker_notes", ""),
                    image_urls=metadata_dict.get("image_urls", [])
                )

                raw_html = slide_data.get("html", "<div class='slide'></div>")
                raw_css = slide_data.get("css", "")
                normalized_html = _normalize_html_for_slide(raw_html)
                normalized_css = _normalize_css_for_slide(raw_css)

                if _looks_malformed_html(normalized_html):
                    logger.warning(f"Slide {i+1} looks malformed; attempting auto-repair")
                    try:
                        repaired = await _repair_malformed_slide(
                            gen_model=gen_model,
                            heading=metadata.heading,
                            broken_html=raw_html,
                            broken_css=raw_css,
                            theme_name=tokens["name"],
                        )
                        normalized_html = _normalize_html_for_slide(repaired.get("html", ""))
                        normalized_css = _normalize_css_for_slide(repaired.get("css", ""))

                        if _looks_malformed_html(normalized_html):
                            raise ValueError("Repair still malformed")

                        metadata_dict = repaired.get("metadata", {}) if isinstance(repaired.get("metadata", {}), dict) else {}
                        metadata = CodeSlideMetadata(
                            heading=metadata_dict.get("heading", metadata.heading),
                            speaker_notes=metadata_dict.get("speaker_notes", metadata.speaker_notes),
                            image_urls=metadata_dict.get("image_urls", metadata.image_urls),
                        )
                    except Exception as repair_error:
                        logger.warning(f"Slide {i+1} auto-repair failed: {repair_error}; using safe fallback")
                        fallback = _fallback_code_slide(i=i, heading=metadata.heading, speaker_notes=metadata.speaker_notes)
                        normalized_html = _normalize_html_for_slide(fallback["html"])
                        normalized_css = _normalize_css_for_slide(fallback["css"])
                        metadata = CodeSlideMetadata(**fallback["metadata"])

                code_content = CodeSlideContent(
                    html=normalized_html,
                    css=normalized_css,
                    metadata=metadata
                )

                slide = Slide(
                    mode="code",
                    gradient=gradient,
                    code_content=code_content,
                    metadata=metadata
                )
                slides.append(slide)

            logger.info(f"Successfully generated {len(slides)} code-mode slides")
            return slides

        except json.JSONDecodeError as e:
            logger.warning(f"Attempt {attempt + 1} JSON parse failed: {e}")
        except Exception as e:
            logger.warning(f"Attempt {attempt + 1} failed: {e}")

    raise ValueError(f"Code generation failed after {settings.MAX_RETRIES} attempts")


async def refine_slide_code(
    instruction: str,
    current_html: str,
    current_css: str,
    theme: str = "midnight",
    model: Optional[str] = None,
) -> dict:
    """
    Refine a specific slide's code based on user instruction.
    """
    if not settings.GOOGLE_API_KEY:
        raise ValueError("GOOGLE_API_KEY is not configured")

    tokens = _get_tokens_for_theme(theme)
    prompt = CODE_REFINEMENT_PROMPT.format(
        current_html=current_html,
        current_css=current_css,
        instruction=instruction,
        theme=tokens["name"]
    )

    model_to_use = model or settings.AI_MODEL
    logger.info(f"Refining slide with instruction: {instruction[:50]}...")
    gen_model = genai.GenerativeModel(model_to_use)

    for attempt in range(settings.MAX_RETRIES):
        try:
            response = await asyncio.to_thread(
                gen_model.generate_content,
                prompt,
                generation_config=genai.GenerationConfig(
                    temperature=0.7,
                    top_p=0.9,
                    max_output_tokens=4000,
                    response_mime_type="application/json",
                ),
            )

            raw = response.text
            if not raw:
                continue

            cleaned = _clean_json_response(raw)
            data = json.loads(cleaned)

            return {
                "html": _normalize_html_for_slide(data.get("html", current_html)),
                "css": _normalize_css_for_slide(data.get("css", current_css)),
                "metadata": data.get("metadata", {"heading": "", "speaker_notes": "", "image_urls": []})
            }

        except json.JSONDecodeError as e:
            logger.warning(f"Refinement attempt {attempt + 1} JSON parse failed: {e}")
        except Exception as e:
            logger.warning(f"Refinement attempt {attempt + 1} failed: {e}")

    raise ValueError(f"Code refinement failed after {settings.MAX_RETRIES} attempts")


def get_available_themes() -> list[dict]:
    """Return list of available themes with their tokens."""
    return [
        {
            "id": theme_id,
            "name": tokens["name"],
            "colors": tokens["colors"],
            "fonts": tokens["fonts"]
        }
        for theme_id, tokens in DESIGN_TOKENS.items()
    ]
