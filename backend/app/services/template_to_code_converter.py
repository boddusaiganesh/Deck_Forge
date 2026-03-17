# backend/app/services/template_to_code_converter.py
"""
Template-to-Code Conversion Service
Converts template slides to custom HTML/CSS code for full customization.
"""

import json
import logging
from typing import Optional

import google.generativeai as genai

from app.config import settings
from app.schemas import Slide, TemplateSlideContent

logger = logging.getLogger(__name__)

CONVERSION_PROMPT = """You are converting a template slide to custom HTML/CSS code.

TEMPLATE SLIDE DATA:
- Layout: {layout}
- Heading: {heading}
- Subheading: {subheading}
- Body: {body}
- Bullets: {bullets}
- Stats: {stats}
- Timeline: {timeline}
- Columns: {columns}
- Quote: {quote_text} - {quote_author}
- Comparison: {comparison}
- Gradient: {gradient}

THEME: {theme}
Design tokens for {theme} theme:
{tokens}

YOUR TASK:
Generate equivalent HTML/CSS that MATCHES the template's visual output exactly.
But use modern CSS so the user can later customize ANY aspect.

REQUIREMENTS:
1. Output ONLY valid JSON with keys: "html", "css", "metadata"
2. HTML must be inside a single <div class="slide">
3. All CSS in a <style> tag
4. Use the exact viewport: 1280px × 720px
5. Use design token variables for colors (--df-bg-primary, --df-accent, etc.)
6. Include speaker_notes in metadata
7. NO JavaScript, NO external images
8. Make it visually stunning - this is going to replace a template!

RESPOND ONLY WITH JSON, no other text."""


def _get_tokens_for_theme(theme: str) -> str:
    """Get design tokens as a formatted string."""
    tokens = {
        "midnight": """
- --df-bg-primary: #0f0f1a
- --df-bg-secondary: rgba(255,255,255,0.05)
- --df-bg-card: rgba(255,255,255,0.08)
- --df-text-primary: #ffffff
- --df-text-secondary: rgba(255,255,255,0.7)
- --df-accent: #6366f1
- --df-accent-light: #818cf8
- --df-border: rgba(255,255,255,0.1)""",
        "arctic": """
- --df-bg-primary: #f8fafc
- --df-bg-secondary: rgba(0,0,0,0.03)
- --df-bg-card: rgba(0,0,0,0.05)
- --df-text-primary: #0f172a
- --df-text-secondary: rgba(15,23,42,0.7)
- --df-accent: #2563eb
- --df-accent-light: #60a5fa
- --df-border: rgba(0,0,0,0.1)""",
        "noir": """
- --df-bg-primary: #000000
- --df-bg-secondary: rgba(255,255,255,0.03)
- --df-bg-card: rgba(255,255,255,0.05)
- --df-text-primary: #ffffff
- --df-text-secondary: rgba(255,255,255,0.8)
- --df-accent: #ffffff
- --df-accent-light: #f5f5f5
- --df-border: rgba(255,255,255,0.2)""",
        "ember": """
- --df-bg-primary: #1a0a0a
- --df-bg-secondary: rgba(255,100,50,0.05)
- --df-bg-card: rgba(255,100,50,0.08)
- --df-text-primary: #fff5f0
- --df-text-secondary: rgba(255,245,240,0.7)
- --df-accent: #ff6b35
- --df-accent-light: #ff8c5a
- --df-border: rgba(255,100,50,0.15)""",
        "forest": """
- --df-bg-primary: #0a1a0f
- --df-bg-secondary: rgba(34,197,94,0.05)
- --df-bg-card: rgba(34,197,94,0.08)
- --df-text-primary: #f0fdf4
- --df-text-secondary: rgba(240,253,244,0.7)
- --df-accent: #22c55e
- --df-accent-light: #4ade80
- --df-border: rgba(34,197,94,0.15)""",
    }
    return tokens.get(theme, tokens["midnight"])


def _extract_content_fields(content: TemplateSlideContent) -> dict:
    """Extract all content fields as strings."""
    return {
        "heading": content.heading or "",
        "subheading": content.subheading or "",
        "body": content.body or "",
        "bullets": ", ".join(content.bullets) if content.bullets else "None",
        "stats": str(content.stats) if content.stats else "None",
        "timeline": str(content.timeline_items) if content.timeline_items else "None",
        "columns": str(content.columns) if content.columns else "None",
        "quote_text": content.quote_text or "",
        "quote_author": content.quote_author or "",
        "comparison": str(content.comparison) if content.comparison else "None",
    }


async def convert_template_to_code(
    slide: Slide,
    theme: str = "midnight"
) -> Slide:
    """
    Convert a template slide to code mode.
    
    Args:
        slide: The template slide to convert
        theme: The current theme
        
    Returns:
        A new Slide in code mode with HTML/CSS content
    """
    if not settings.GOOGLE_API_KEY:
        raise ValueError("GOOGLE_API_KEY is not configured")
    
    if slide.mode == "code":
        logger.info("Slide is already in code mode")
        return slide
    
    if not slide.content:
        raise ValueError("Template slide has no content to convert")
    
    content = slide.content
    layout = slide.layout or "content_bullets"
    
    content_fields = _extract_content_fields(content)
    tokens = _get_tokens_for_theme(theme)
    
    prompt = CONVERSION_PROMPT.format(
        layout=layout,
        heading=content_fields["heading"],
        subheading=content_fields["subheading"],
        body=content_fields["body"],
        bullets=content_fields["bullets"],
        stats=content_fields["stats"],
        timeline=content_fields["timeline"],
        columns=content_fields["columns"],
        quote_text=content_fields["quote_text"],
        quote_author=content_fields["quote_author"],
        comparison=content_fields["comparison"],
        gradient=slide.gradient or "",
        theme=theme,
        tokens=tokens,
    )
    
    genai.configure(api_key=settings.GOOGLE_API_KEY)
    model = genai.GenerativeModel(settings.AI_MODEL)
    
    for attempt in range(settings.MAX_RETRIES):
        try:
            response = model.generate_content(
                prompt,
                generation_config=genai.GenerationConfig(
                    temperature=0.7,
                    top_p=0.9,
                    max_output_tokens=4000,
                    response_mime_type="application/json",
                ),
            )
            
            raw = response.text.strip()
            raw = _clean_json_response(raw)
            data = json.loads(raw)
            
            from app.schemas import CodeSlideContent, CodeSlideMetadata
            
            metadata = CodeSlideMetadata(
                heading=data.get("metadata", {}).get("heading", content.heading or "Slide"),
                speaker_notes=data.get("metadata", {}).get("speaker_notes", content.speaker_notes or ""),
                image_urls=[]
            )
            
            code_content = CodeSlideContent(
                html=data.get("html", "<div class='slide'></div>"),
                css=data.get("css", ""),
                metadata=metadata
            )
            
            converted_slide = Slide(
                id=slide.id,
                mode="code",
                layout=None,
                gradient=slide.gradient,
                content=None,
                code_content=code_content,
                original_template=layout
            )
            
            logger.info(f"Successfully converted slide to code mode (layout: {layout})")
            return converted_slide
            
        except json.JSONDecodeError as e:
            logger.warning(f"Attempt {attempt + 1} JSON parse failed: {e}")
        except Exception as e:
            logger.warning(f"Attempt {attempt + 1} failed: {e}")
    
    raise ValueError(f"Template-to-code conversion failed after {settings.MAX_RETRIES} attempts")


def _clean_json_response(raw: str) -> str:
    """Strip markdown fences from LLM output."""
    import re
    cleaned = raw.strip()
    cleaned = re.sub(r"^```(?:json)?\s*\n?", "", cleaned)
    cleaned = re.sub(r"\n?\s*```\s*$", "", cleaned)
    return cleaned.strip()
