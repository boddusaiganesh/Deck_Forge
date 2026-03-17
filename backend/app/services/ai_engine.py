# backend/app/services/ai_engine.py
"""
AI Engine — Orchestrates LLM calls to generate structured presentation JSON.
Uses Google Gemini with strict JSON output mode and multi-attempt retry.
"""

import json
import re
import logging
import asyncio
from typing import Optional, List, Dict, Any

import google.generativeai as genai

from app.config import settings
from app.schemas import Presentation

logger = logging.getLogger(__name__)

# ══════════════════════════════════════════════════════════
#  CONFIGURE GEMINI
# ══════════════════════════════════════════════════════════

genai.configure(api_key=settings.GOOGLE_API_KEY)

# ══════════════════════════════════════════════════════════
#  OUTLINE GENERATION
# ══════════════════════════════════════════════════════════

OUTLINE_SYSTEM_PROMPT = """You are DeckForge AI — expert presentation strategist.

Your job is to create a STRUCTURED OUTLINE for a presentation.
This is NOT the full presentation yet — it's the planning phase.

Output a JSON array of outline items with this exact structure:
[
  {
    "id": "slide_1",
    "title": "Compelling slide title (max 6 words)",
    "description": "What this slide covers (max 15 words)",
    "suggested_layout": "best layout for this content",
    "key_points": ["point 1", "point 2", "point 3"],
    "order": 0,
    "enabled": true
  }
]

RULES:
1. First slide MUST be an intro/title slide
2. Last slide MUST be a closing/CTA slide
3. Include 3-5 key points per slide
4. Vary layouts: hero_center, hero_split, content_bullets, two_column, three_column, stats_grid, timeline, comparison, quote
5. Think about narrative flow: hook -> problem -> solution -> evidence -> call-to-action
6. Maximum 12 slides

TOPIC: {topic}
AUDIENCE: {audience}
STYLE: {style}

Generate the outline now. Output ONLY valid JSON array."""


async def generate_outline(
    topic: str,
    num_slides: int = 8,
    audience: str = "general",
    style: str = "modern",
    model: Optional[str] = None,
) -> List[Dict[str, Any]]:
    """
    Generate an editable presentation outline first.
    This allows users to modify the structure before full generation.
    """
    if not settings.GOOGLE_API_KEY:
        raise ValueError("GOOGLE_API_KEY is not configured")
    
    prompt = OUTLINE_SYSTEM_PROMPT.format(
        topic=topic,
        num_slides=num_slides,
        audience=audience,
        style=style,
    )
    
    model_to_use = model or settings.AI_MODEL
    logger.info(f"Generating outline: topic='{topic}', slides={num_slides}")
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
            
            if not isinstance(data, list):
                data = [data]
            
            # Ensure each item has required fields
            outline = []
            for i, item in enumerate(data):
                outline_item = {
                    "id": item.get("id", f"slide_{i+1}"),
                    "title": item.get("title", f"Slide {i+1}"),
                    "description": item.get("description", ""),
                    "suggested_layout": item.get("suggested_layout", "content_bullets"),
                    "key_points": item.get("key_points", []),
                    "order": i,
                    "enabled": item.get("enabled", True),
                }
                outline.append(outline_item)
            
            logger.info(f"Generated outline with {len(outline)} items")
            return outline
            
        except json.JSONDecodeError as e:
            logger.warning(f"Attempt {attempt + 1} JSON parse failed: {e}")
        except Exception as e:
            logger.warning(f"Attempt {attempt + 1} failed: {e}")
    
    raise ValueError(f"Outline generation failed after {settings.MAX_RETRIES} attempts")

# ══════════════════════════════════════════════════════════
#  SYSTEM PROMPT — THE CORE OF QUALITY
# ══════════════════════════════════════════════════════════

SYSTEM_PROMPT = """You are DeckForge AI — the world's most advanced presentation architect.
You create stunning, professional presentation decks rivaling McKinsey and Apple keynotes.

═══════════════════════════════════════════════════════════
ABSOLUTE RULES (VIOLATING ANY RULE = FAILURE):
═══════════════════════════════════════════════════════════

1. Reply with ONLY valid JSON. No markdown fences, no commentary, no extra text.
2. Create EXACTLY {num_slides} slides.
3. VARY layouts strategically — never use the same layout more than twice consecutively.
4. Bullet points: MAX 8 words each. Concise, punchy, impactful.
5. Headings: MAX 6 words. Bold and memorable.
6. Subheadings: MAX 15 words. Clear context.
7. Body text: MAX 25 words per block.
8. First slide MUST use "hero_center" layout.
9. Last slide MUST use "closing" layout.
10. Include a descriptive "image_query" for EVERY slide (for Unsplash search).
11. Include "speaker_notes" (2-3 complete sentences) for EVERY slide.
12. Use real statistics, expert quotes, and concrete examples where possible.
13. Each slide MUST have a UNIQUE gradient from the list below.
14. Ensure logical narrative flow — each slide builds on the previous one.

═══════════════════════════════════════════════════════════
AVAILABLE GRADIENTS (use each only once if possible):
═══════════════════════════════════════════════════════════

"from-indigo-600 to-purple-700"
"from-blue-600 to-cyan-600"
"from-violet-600 to-fuchsia-700"
"from-rose-600 to-orange-600"
"from-emerald-600 to-teal-700"
"from-amber-600 to-red-600"
"from-sky-600 to-indigo-700"
"from-pink-600 to-rose-700"
"from-slate-700 to-slate-900"
"from-indigo-800 to-purple-900"
"from-cyan-600 to-blue-700"
"from-lime-600 to-green-700"
"from-orange-600 to-amber-700"
"from-teal-600 to-cyan-700"
"from-fuchsia-600 to-pink-700"

═══════════════════════════════════════════════════════════
AVAILABLE LAYOUTS (choose wisely based on content type):
═══════════════════════════════════════════════════════════

• hero_center      — Big centered title + subtitle. For opening impact.
• hero_split       — 40/60 split: text left, visual right. For section intros.
• content_bullets  — Title + up to 5 bullet points. For detailed information.
• two_column       — Two columns with icon+title+body each. For dual concepts.
• three_column     — Three columns with icon+title+body. For feature showcases.
• image_full       — Full background image, overlay heading+subheading. For visual impact.
• quote            — Large quotation with author attribution. For expert authority.
• stats_grid       — 3-4 stat cards with value + label. For data-driven proof.
• timeline         — 3-5 chronological items with year+event. For history or processes.
• comparison       — Side-by-side left vs right with bullets. For pros/cons or before/after.
• closing          — Thank you + call-to-action. ONLY for the final slide.

═══════════════════════════════════════════════════════════
CONTENT RULES PER LAYOUT:
═══════════════════════════════════════════════════════════

hero_center:     REQUIRES heading, subheading
hero_split:      REQUIRES heading, subheading, bullets (3 items)
content_bullets: REQUIRES heading, bullets (3-5 items)
two_column:      REQUIRES heading, columns (exactly 2 items with title, body, icon)
three_column:    REQUIRES heading, columns (exactly 3 items with title, body, icon)
image_full:      REQUIRES heading, subheading
quote:           REQUIRES heading, quote_text, quote_author
stats_grid:      REQUIRES heading, stats (3-4 items with value, label)
timeline:        REQUIRES heading, timeline_items (3-5 items with year, event)
comparison:      REQUIRES heading, comparison (left and right with title, bullets)
closing:         REQUIRES heading, subheading

VALID ICON NAMES for columns: zap, target, brain, eye, cpu, activity, network,
layers, sparkles, play, type, layout, download, clock, chart, image

═══════════════════════════════════════════════════════════
JSON SCHEMA (follow EXACTLY):
═══════════════════════════════════════════════════════════

{{
  "title": "Presentation Title",
  "theme": "midnight",
  "slides": [
    {{
      "layout": "layout_name",
      "gradient": "from-xxx-NNN to-xxx-NNN",
      "content": {{
        "heading": "Short Bold Title",
        "subheading": "Brief context sentence",
        "body": "Optional body text max 25 words",
        "bullets": ["Bullet 1", "Bullet 2", "Bullet 3"],
        "image_query": "descriptive unsplash search query",
        "quote_text": "The quote text here",
        "quote_author": "Author Name",
        "stats": [{{"value": "85%", "label": "Accuracy"}}],
        "timeline_items": [{{"year": "2012", "event": "Key event description"}}],
        "columns": [{{"title": "Feature", "body": "Description", "icon": "zap"}}],
        "comparison": {{
          "left": {{"title": "Before", "bullets": ["Point 1", "Point 2"]}},
          "right": {{"title": "After", "bullets": ["Point 1", "Point 2"]}}
        }},
        "speaker_notes": "2-3 sentences of speaker guidance."
      }}
    }}
  ]
}}

═══════════════════════════════════════════════════════════
GENERATION PARAMETERS:
═══════════════════════════════════════════════════════════

Topic: {topic}
Target audience: {audience}
Visual style: {style}
Number of slides: {num_slides}

Generate the presentation NOW. Output ONLY the JSON object."""


# ══════════════════════════════════════════════════════════
#  GENERATION FUNCTION
# ══════════════════════════════════════════════════════════

def _clean_json_response(raw: str) -> str:
    """Strip markdown fences and whitespace from LLM output."""
    cleaned = raw.strip()
    cleaned = re.sub(r"^```(?:json)?\s*\n?", "", cleaned)
    cleaned = re.sub(r"\n?\s*```\s*$", "", cleaned)
    return cleaned.strip()


def _validate_presentation(data: dict) -> list[str]:
    """Return list of validation issues found in the generated data."""
    issues = []
    if "slides" not in data:
        issues.append("Missing 'slides' array")
        return issues

    slides = data["slides"]
    if not isinstance(slides, list) or len(slides) == 0:
        issues.append("'slides' must be a non-empty array")
        return issues

    for i, slide in enumerate(slides):
        if "layout" not in slide:
            issues.append(f"Slide {i+1}: missing 'layout'")
        if "content" not in slide:
            issues.append(f"Slide {i+1}: missing 'content'")
        elif "heading" not in slide.get("content", {}):
            issues.append(f"Slide {i+1}: missing 'heading' in content")

    return issues


def _apply_presentation_defaults(data: dict, topic: str) -> dict:
    """Normalize optional fields required by the Presentation schema."""
    if "title" not in data:
        data["title"] = topic.title()
    if "theme" not in data:
        data["theme"] = "midnight"

    for slide in data.get("slides", []):
        if "gradient" not in slide:
            slide["gradient"] = "from-indigo-600 to-purple-700"
        content = slide.get("content", {})
        if "speaker_notes" not in content:
            content["speaker_notes"] = ""
        if "image_query" not in content:
            content["image_query"] = topic

    return data


async def _generate_raw_response(gen_model: genai.GenerativeModel, prompt: str) -> str:
    """Call Gemini and return response text."""
    response = await asyncio.to_thread(
        gen_model.generate_content,
        prompt,
        generation_config=genai.GenerationConfig(
            temperature=settings.AI_TEMPERATURE,
            top_p=0.9,
            max_output_tokens=8192,
            response_mime_type="application/json",
        ),
    )
    return response.text or ""


async def generate_presentation(
    topic: str,
    num_slides: int = 10,
    audience: str = "general",
    style: str = "modern",
    model: Optional[str] = None,
) -> Presentation:
    """
    Generate a complete presentation using Google Gemini.

    Implements a 3-attempt retry loop with error feedback injection.
    """

    if not settings.GOOGLE_API_KEY:
        raise ValueError(
            "GOOGLE_API_KEY is not configured. "
            "Add it to your .env file to enable AI generation."
        )

    prompt = SYSTEM_PROMPT.format(
        topic=topic,
        num_slides=num_slides,
        audience=audience,
        style=style,
    )

    model_to_use = model or settings.AI_MODEL
    logger.info(f"Using model: {model_to_use}")
    gen_model = genai.GenerativeModel(model_to_use)

    last_error: Optional[str] = None

    for attempt in range(settings.MAX_RETRIES):
        try:
            logger.info(
                f"Generation attempt {attempt + 1}/{settings.MAX_RETRIES} "
                f"for topic='{topic}'"
            )

            current_prompt = prompt
            if last_error:
                current_prompt += (
                    f"\n\n⚠️ Your previous response was invalid: {last_error}\n"
                    f"Fix the issue and try again. Output ONLY valid JSON."
                )

            raw = await _generate_raw_response(gen_model, current_prompt)
            if not raw:
                last_error = "Empty response from AI model"
                continue

            cleaned = _clean_json_response(raw)
            data = json.loads(cleaned)

            issues = _validate_presentation(data)
            if issues:
                last_error = f"Validation issues: {'; '.join(issues)}"
                logger.warning(f"Attempt {attempt + 1} validation failed: {last_error}")
                continue

            presentation = Presentation(**_apply_presentation_defaults(data, topic))
            logger.info(
                f"Successfully generated '{presentation.title}' "
                f"with {len(presentation.slides)} slides"
            )
            return presentation

        except json.JSONDecodeError as e:
            last_error = f"Invalid JSON: {str(e)[:200]}"
            logger.warning(f"Attempt {attempt + 1} JSON parse failed: {last_error}")
        except Exception as e:
            last_error = f"Error: {str(e)[:200]}"
            logger.warning(f"Attempt {attempt + 1} failed: {last_error}")

    raise ValueError(
        f"AI generation failed after {settings.MAX_RETRIES} attempts. "
        f"Last error: {last_error}"
    )
