# backend/app/services/parallel_generation.py
"""
Parallel Generation Service
Generates multiple slides concurrently for faster performance.
"""

import asyncio
import logging
import json
from typing import List, Optional
from copy import deepcopy

import google.generativeai as genai

from app.config import settings
from app.schemas import Slide, Presentation

logger = logging.getLogger(__name__)

PARALLEL_SLIDE_PROMPT = """You are DeckForge AI — generating a SINGLE slide for a presentation.

TOPIC: {topic}
SLIDE POSITION: {slide_index} of {total_slides}
AUDIENCE: {audience}
THEME: {theme}
LAYOUT: {layout}

INSTRUCTIONS:
1. Output ONLY valid JSON
2. Generate ONE complete slide with HTML/CSS
3. Use the design tokens for {theme} theme
4. Make it visually stunning and unique
5. Include speaker_notes

Design tokens for {theme}:
{tokens}

JSON FORMAT:
{{
  "html": "<div class='slide'>...</div>",
  "css": "<style>...</style>",
  "metadata": {{
    "heading": "Slide title",
    "speaker_notes": "2-3 sentences"
  }},
  "gradient": "from-indigo-600 to-purple-700"
}}

OUTPUT ONLY JSON, no markdown fences."""


def _get_tokens_for_theme(theme: str) -> str:
    """Get design tokens as a string."""
    tokens = {
        "midnight": """
- --df-bg-primary: #0f0f1a
- --df-bg-card: rgba(255,255,255,0.08)
- --df-text-primary: #ffffff
- --df-text-secondary: rgba(255,255,255,0.7)
- --df-accent: #6366f1
- --df-accent-light: #818cf8
- --df-border: rgba(255,255,255,0.1)
- --df-font-body: 'Inter', sans-serif""",
        "arctic": """
- --df-bg-primary: #f8fafc
- --df-bg-card: rgba(0,0,0,0.05)
- --df-text-primary: #0f172a
- --df-text-secondary: rgba(15,23,42,0.7)
- --df-accent: #2563eb
- --df-accent-light: #60a5fa
- --df-border: rgba(0,0,0,0.1)
- --df-font-body: 'Inter', sans-serif""",
        "noir": """
- --df-bg-primary: #000000
- --df-bg-card: rgba(255,255,255,0.05)
- --df-text-primary: #ffffff
- --df-text-secondary: rgba(255,255,255,0.8)
- --df-accent: #ffffff
- --df-accent-light: #f5f5f5
- --df-border: rgba(255,255,255,0.2)
- --df-font-body: 'Inter', sans-serif""",
        "ember": """
- --df-bg-primary: #1a0a0a
- --df-bg-card: rgba(255,100,50,0.08)
- --df-text-primary: #fff5f0
- --df-text-secondary: rgba(255,245,240,0.7)
- --df-accent: #ff6b35
- --df-accent-light: #ff8c5a
- --df-border: rgba(255,100,50,0.15)
- --df-font-body: 'Inter', sans-serif""",
        "forest": """
- --df-bg-primary: #0a1a0f
- --df-bg-card: rgba(34,197,94,0.08)
- --df-text-primary: #f0fdf4
- --df-text-secondary: rgba(240,253,244,0.7)
- --df-accent: #22c55e
- --df-accent-light: #4ade80
- --df-border: rgba(34,197,94,0.15)
- --df-font-body: 'Inter', sans-serif""",
    }
    return tokens.get(theme, tokens["midnight"])


LAYOUTS = [
    "hero_center", "hero_split", "content_bullets", "two_column", 
    "three_column", "image_full", "quote", "stats_grid", 
    "timeline", "comparison", "closing"
]

GRADIENTS = [
    "from-indigo-600 to-purple-700",
    "from-blue-600 to-cyan-600", 
    "from-violet-600 to-fuchsia-700",
    "from-rose-600 to-orange-600",
    "from-emerald-600 to-teal-700",
    "from-amber-600 to-red-600",
    "from-sky-600 to-indigo-700",
    "from-pink-600 to-rose-700",
    "from-slate-700 to-slate-900",
    "from-indigo-800 to-purple-900",
    "from-cyan-600 to-blue-700",
    "from-lime-600 to-green-700",
]


def _clean_json_response(raw: str) -> str:
    """Strip markdown fences from LLM output."""
    import re
    cleaned = raw.strip()
    cleaned = re.sub(r"^```(?:json)?\s*\n?", "", cleaned)
    cleaned = re.sub(r"\n?\s*```\s*$", "", cleaned)
    return cleaned.strip()


async def _generate_single_slide(
    topic: str,
    slide_index: int,
    total_slides: int,
    audience: str,
    theme: str,
    layout: str,
    gradient: str,
    model: Optional[str] = None
) -> Optional[Slide]:
    """Generate a single slide using AI."""
    
    if not settings.GOOGLE_API_KEY:
        logger.warning("GOOGLE_API_KEY not configured")
        return None
    
    tokens = _get_tokens_for_theme(theme)
    
    prompt = PARALLEL_SLIDE_PROMPT.format(
        topic=topic,
        slide_index=slide_index + 1,
        total_slides=total_slides,
        audience=audience,
        theme=theme,
        layout=layout,
        tokens=tokens
    )
    
    model_to_use = model or settings.AI_MODEL
    genai.configure(api_key=settings.GOOGLE_API_KEY)
    gen_model = genai.GenerativeModel(model_to_use)
    
    try:
        response = gen_model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(
                temperature=0.8,
                top_p=0.95,
                max_output_tokens=2000,
                response_mime_type="application/json",
            ),
        )
        
        raw = response.text
        if not raw:
            return None
            
        cleaned = _clean_json_response(raw)
        data = json.loads(cleaned)
        
        from app.schemas import CodeSlideContent, CodeSlideMetadata
        
        metadata = CodeSlideMetadata(
            heading=data.get("metadata", {}).get("heading", f"Slide {slide_index + 1}"),
            speaker_notes=data.get("metadata", {}).get("speaker_notes", ""),
            image_urls=[]
        )
        
        code_content = CodeSlideContent(
            html=data.get("html", "<div class='slide'></div>"),
            css=data.get("css", ""),
            metadata=metadata
        )
        
        slide = Slide(
            mode="code",
            layout=layout,
            gradient=gradient,
            code_content=code_content,
            original_template=None
        )
        
        logger.info(f"Generated slide {slide_index + 1}/{total_slides}")
        return slide
        
    except json.JSONDecodeError as e:
        logger.warning(f"Slide {slide_index + 1} JSON parse failed: {e}")
        return None
    except Exception as e:
        logger.warning(f"Slide {slide_index + 1} generation failed: {e}")
        return None


async def generate_parallel(
    topic: str,
    num_slides: int = 10,
    audience: str = "general",
    theme: str = "midnight",
    model: Optional[str] = None,
    max_concurrent: int = 4
) -> List[Slide]:
    """
    Generate slides in parallel for faster performance.
    
    Args:
        topic: Presentation topic
        num_slides: Number of slides to generate
        audience: Target audience
        theme: Visual theme
        model: AI model to use
        max_concurrent: Maximum concurrent AI calls
        
    Returns:
        List of generated slides
    """
    layouts = []
    gradients = []
    
    for i in range(num_slides):
        if i == 0:
            layouts.append("hero_center")
        elif i == num_slides - 1:
            layouts.append("closing")
        else:
            layouts.append(LAYOUTS[i % len(LAYOUTS)])
        gradients.append(GRADIENTS[i % len(GRADIENTS)])
    
    semaphore = asyncio.Semaphore(max_concurrent)
    
    async def generate_with_limit(index: int) -> Slide:
        async with semaphore:
            slide = await _generate_single_slide(
                topic=topic,
                slide_index=index,
                total_slides=num_slides,
                audience=audience,
                theme=theme,
                layout=layouts[index],
                gradient=gradients[index],
                model=model
            )
            
            if slide is None:
                from app.schemas import CodeSlideContent, CodeSlideMetadata
                metadata = CodeSlideMetadata(
                    heading=f"Slide {index + 1}",
                    speaker_notes="",
                    image_urls=[]
                )
                code_content = CodeSlideContent(
                    html=f"<div class='slide'><h1>Slide {index + 1}</h1></div>",
                    css=".slide { display: flex; align-items: center; justify-content: center; height: 100vh; background: linear-gradient(135deg, #6366f1, #7c3aed); color: white; font-family: sans-serif; }",
                    metadata=metadata
                )
                slide = Slide(
                    mode="code",
                    layout=layouts[index],
                    gradient=gradients[index],
                    code_content=code_content
                )
            
            return slide
    
    tasks = [generate_with_limit(i) for i in range(num_slides)]
    slides = await asyncio.gather(*tasks)
    
    logger.info(f"Parallel generation complete: {len(slides)} slides")
    return list(slides)
