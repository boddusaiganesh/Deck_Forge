# backend/app/services/smart_suggestions.py
"""
Smart Suggestions Service
Analyzes slides and provides AI-powered improvement suggestions.
"""

import json
import logging
from typing import List

import google.generativeai as genai

from app.config import settings
from app.schemas import Presentation, SlideSuggestion

logger = logging.getLogger(__name__)

SUGGESTION_PROMPT = """You are DeckForge's AI design expert. Analyze the presentation slides and provide improvement suggestions.

PRESENTATION TITLE: {title}
THEME: {theme}
TOTAL SLIDES: {slide_count}

SLIDE DATA:
{slides_data}

Analyze each slide and provide 0-3 specific, actionable suggestions.
Focus on:
- Visual improvements (add diagrams, charts, graphics)
- Content improvements (reduce text, add data, split slides)
- Accessibility (contrast, readability)
- Engagement (add visual interest, animations)

OUTPUT FORMAT (JSON array):
[
  {{
    "slide_index": 0,
    "suggestions": ["suggestion 1", "suggestion 2"],
    "confidence": 0.9
  }},
  ...
]

Only include slides that have actionable suggestions.
OUTPUT ONLY JSON, no other text."""


def _extract_slide_data(presentation: Presentation) -> str:
    """Extract slide data as a readable string."""
    slides_data = []
    
    for i, slide in enumerate(presentation.slides):
        data = {
            "index": i,
            "mode": slide.mode,
            "layout": slide.layout,
        }
        
        if slide.mode == "code" and slide.code_content:
            if slide.code_content.metadata:
                data["heading"] = slide.code_content.metadata.heading
            data["has_custom_html"] = True
        elif slide.content:
            data["heading"] = slide.content.heading
            data["subheading"] = slide.content.subheading
            data["bullets"] = slide.content.bullets
            data["stats"] = slide.content.stats
            data["has_quote"] = bool(slide.content.quote_text)
        
        slides_data.append(data)
    
    return json.dumps(slides_data, indent=2)


async def get_suggestions(presentation: Presentation) -> List[SlideSuggestion]:
    """
    Get AI-powered suggestions for presentation slides.
    
    Args:
        presentation: The presentation to analyze
        
    Returns:
        List of slide suggestions
    """
    if not settings.GOOGLE_API_KEY:
        logger.warning("GOOGLE_API_KEY not configured, returning empty suggestions")
        return []
    
    slides_data = _extract_slide_data(presentation)
    
    prompt = SUGGESTION_PROMPT.format(
        title=presentation.title,
        theme=presentation.theme,
        slide_count=len(presentation.slides),
        slides_data=slides_data
    )
    
    genai.configure(api_key=settings.GOOGLE_API_KEY)
    model = genai.GenerativeModel(settings.AI_MODEL)
    
    try:
        response = model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(
                temperature=0.7,
                top_p=0.9,
                max_output_tokens=2000,
                response_mime_type="application/json",
            ),
        )
        
        raw = response.text.strip()
        raw = _clean_json_response(raw)
        data = json.loads(raw)
        
        suggestions = []
        for item in data:
            slide_suggestion = SlideSuggestion(
                slide_index=item.get("slide_index", 0),
                suggestions=item.get("suggestions", []),
                confidence=item.get("confidence", 0.8)
            )
            suggestions.append(slide_suggestion)
        
        logger.info(f"Generated {len(suggestions)} suggestions for presentation")
        return suggestions
        
    except Exception as e:
        logger.error(f"Failed to generate suggestions: {e}")
        return []


def _clean_json_response(raw: str) -> str:
    """Strip markdown fences from LLM output."""
    import re
    cleaned = raw.strip()
    cleaned = re.sub(r"^```(?:json)?\s*\n?", "", cleaned)
    cleaned = re.sub(r"\n?\s*```\s*$", "", cleaned)
    return cleaned.strip()
