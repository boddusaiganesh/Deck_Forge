# backend/app/services/ai_engine_v2.py
"""
Enhanced AI Engine with model fallback chain and response caching.
Provides intelligent fallback when primary model fails.
"""

import json
import re
import hashlib
import logging
import asyncio
import time
from typing import Optional, List, Dict, Any, AsyncGenerator
from datetime import datetime, timedelta

import google.generativeai as genai

from app.config import settings

logger = logging.getLogger(__name__)

# ══════════════════════════════════════════════════════════
#  CACHE SERVICE - Simple in-memory cache with TTL
# ══════════════════════════════════════════════════════════

class AICache:
    """Simple in-memory cache for AI responses."""
    
    def __init__(self, ttl_seconds: int = 3600):
        self._cache: Dict[str, Dict[str, Any]] = {}
        self._ttl = ttl_seconds
    
    def _make_key(self, prompt: str, model: str) -> str:
        """Create a cache key from prompt and model."""
        content = f"{model}:{prompt[:500]}"
        return hashlib.sha256(content.encode()).hexdigest()
    
    def get(self, prompt: str, model: str) -> Optional[str]:
        """Get cached response if available and not expired."""
        key = self._make_key(prompt, model)
        entry = self._cache.get(key)
        if entry:
            if time.time() - entry['timestamp'] < self._ttl:
                logger.info(f"Cache hit for prompt (first 50 chars): {prompt[:50]}...")
                return entry['response']
            else:
                del self._cache[key]
        return None
    
    def set(self, prompt: str, model: str, response: str):
        """Store response in cache."""
        key = self._make_key(prompt, model)
        self._cache[key] = {
            'response': response,
            'timestamp': time.time()
        }
    
    def clear(self):
        """Clear all cached entries."""
        self._cache.clear()


# Global cache instance
ai_cache = AICache(ttl_seconds=3600)

# ══════════════════════════════════════════════════════════
#  MODEL FALLBACK CHAIN
# ══════════════════════════════════════════════════════════

class ModelFallbackChain:
    """
    Manages fallback chain: Gemini → GPT-4 → Claude
    Falls back to next model when primary fails.
    """
    
    # Model configurations
    MODELS = {
        'gemini': {
            'provider': 'google',
            'model_name': 'gemini-1.5-pro',
            'max_tokens': 8192,
            'temperature': 0.7,
        },
        'gpt4': {
            'provider': 'openai',
            'model_name': 'gpt-4-turbo',
            'max_tokens': 4096,
            'temperature': 0.7,
        },
        'claude': {
            'provider': 'anthropic',
            'model_name': 'claude-3-sonnet',
            'max_tokens': 4096,
            'temperature': 0.7,
        }
    }
    
    # Fallback order
    FALLBACK_ORDER = ['gemini', 'gpt4', 'claude']
    
    def __init__(self):
        self._current_model_index = 0
    
    def reset(self):
        """Reset to primary model."""
        self._current_model_index = 0
    
    def get_current_model(self) -> str:
        """Get the current model identifier."""
        return self.FALLBACK_ORDER[self._current_model_index]
    
    def get_model_config(self) -> Dict[str, Any]:
        """Get configuration for current model."""
        model_key = self.get_current_model()
        return self.MODELS.get(model_key, self.MODELS['gemini'])
    
    def fallback(self) -> bool:
        """Move to next model in chain. Returns False if no more models."""
        self._current_model_index += 1
        if self._current_model_index >= len(self.FALLBACK_ORDER):
            logger.error("All models in fallback chain have failed")
            return False
        next_model = self.get_current_model()
        logger.info(f"Falling back to: {next_model}")
        return True
    
    async def generate_with_fallback(
        self,
        prompt: str,
        system_prompt: str,
        cache_key: Optional[str] = None,
        response_format: str = "json"
    ) -> Optional[str]:
        """
        Generate response with automatic fallback chain.
        Tries each model in order until one succeeds.
        """
        # Check cache first
        if cache_key:
            cached = ai_cache.get(cache_key, self.get_current_model())
            if cached:
                return cached
        
        last_error = None
        
        while True:
            model_config = self.get_model_config()
            model_key = self.get_current_model()
            
            try:
                logger.info(f"Attempting generation with: {model_key}")
                
                response = await self._generate_with_model(
                    model_config=model_config,
                    system_prompt=system_prompt,
                    user_prompt=prompt,
                    response_format=response_format
                )
                
                if response:
                    # Cache successful response
                    if cache_key:
                        ai_cache.set(cache_key, model_key, response)
                    return response
                    
            except Exception as e:
                last_error = str(e)
                logger.warning(f"{model_key} failed: {last_error}")
            
            # Try fallback
            if not self.fallback():
                break
        
        return None
    
    async def _generate_with_model(
        self,
        model_config: Dict[str, Any],
        system_prompt: str,
        user_prompt: str,
        response_format: str
    ) -> Optional[str]:
        """Generate response using specific model."""
        provider = model_config['provider']
        
        if provider == 'google':
            return await self._generate_gemini(
                model_config, system_prompt, user_prompt, response_format
            )
        elif provider == 'openai':
            return await self._generate_openai(
                model_config, system_prompt, user_prompt, response_format
            )
        elif provider == 'anthropic':
            return await self._generate_anthropic(
                model_config, system_prompt, user_prompt, response_format
            )
        
        return None
    
    async def _generate_gemini(
        self,
        model_config: Dict[str, Any],
        system_prompt: str,
        user_prompt: str,
        response_format: str
    ) -> Optional[str]:
        """Generate using Google Gemini."""
        if not settings.GOOGLE_API_KEY:
            raise ValueError("Google API key not configured")
        
        genai.configure(api_key=settings.GOOGLE_API_KEY)
        model = genai.GenerativeModel(model_config['model_name'])
        
        full_prompt = f"{system_prompt}\n\n{user_prompt}"
        
        response = await asyncio.to_thread(
            model.generate_content,
            full_prompt,
            generation_config=genai.GenerationConfig(
                temperature=model_config['temperature'],
                top_p=0.9,
                max_output_tokens=model_config['max_tokens'],
                response_mime_type="application/json" if response_format == "json" else "text/plain",
            ),
        )
        
        return response.text if response.text else None
    
    async def _generate_openai(
        self,
        model_config: Dict[str, Any],
        system_prompt: str,
        user_prompt: str,
        response_format: str
    ) -> Optional[str]:
        """Generate using OpenAI GPT-4."""
        try:
            from openai import AsyncOpenAI
        except ImportError:
            raise ImportError("openai package not installed")
        
        if not settings.OPENAI_API_KEY:
            raise ValueError("OpenAI API key not configured")
        
        client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]
        
        response = await client.chat.completions.create(
            model=model_config['model_name'],
            messages=messages,
            temperature=model_config['temperature'],
            max_tokens=model_config['max_tokens'],
            response_format={"type": "json_object"} if response_format == "json" else None
        )
        
        return response.choices[0].message.content
    
    async def _generate_anthropic(
        self,
        model_config: Dict[str, Any],
        system_prompt: str,
        user_prompt: str,
        response_format: str
    ) -> Optional[str]:
        """Generate using Anthropic Claude."""
        try:
            import anthropic
        except ImportError:
            raise ImportError("anthropic package not installed")
        
        if not settings.ANTHROPIC_API_KEY:
            raise ValueError("Anthropic API key not configured")
        
        client = anthropic.AsyncAnthropic(api_key=settings.ANTHROPIC_API_KEY)
        
        full_prompt = f"{system_prompt}\n\n{user_prompt}"
        
        response = await client.messages.create(
            model=model_config['model_name'],
            max_tokens=model_config['max_tokens'],
            temperature=model_config['temperature'],
            system=system_prompt,
            messages=[{"role": "user", "content": user_prompt}]
        )
        
        return response.content[0].text


# Global fallback chain instance
model_chain = ModelFallbackChain()

# ══════════════════════════════════════════════════════════
#  STREAMLINED PROMPTS FOR GENERATION
# ══════════════════════════════════════════════════════════

OUTLINE_SYSTEM_PROMPT = """You are DeckForge AI — expert presentation strategist.

Your job is to create a STRUCTURED OUTLINE for a presentation.

Output a JSON array with this exact structure:
[
  {
    "id": "slide_1",
    "title": "Compelling slide title (max 6 words)",
    "description": "What this slide covers (max 15 words)",
    "suggested_layout": "hero_center|hero_split|content_bullets|two_column|three_column|stats_grid|timeline|comparison|quote|closing",
    "key_points": ["point 1", "point 2", "point 3"],
    "order": 0,
    "enabled": true
  }
]

RULES:
1. First slide MUST be an intro/title slide (hero_center)
2. Last slide MUST be a closing/CTA slide (closing)
3. Include 3-5 key points per slide
4. Maximum 12 slides
5. Output ONLY valid JSON array."""


PRESENTATION_SYSTEM_PROMPT = """You are DeckForge AI — the world's most advanced presentation architect.
You create stunning, professional presentation decks.

ABSOLUTE RULES:
1. Reply with ONLY valid JSON. No markdown fences.
2. Create EXACTLY {num_slides} slides.
3. VARY layouts — never use the same layout more than twice consecutively.
4. First slide MUST use "hero_center" layout.
5. Last slide MUST use "closing" layout.
6. Include "image_query" for EVERY slide.
7. Include "speaker_notes" for EVERY slide.
8. Use real statistics and concrete examples.

LAYOUTS:
• hero_center — Big centered title + subtitle
• hero_split — 40/60 split: text left, visual right
• content_bullets — Title + up to 5 bullet points
• two_column — Two columns with icon+title+body
• three_column — Three columns with icon+title+body
• image_full — Full background image with overlay
• quote — Large quotation with author
• stats_grid — 3-4 stat cards
• timeline — 3-5 chronological items
• comparison — Side-by-side comparison
• closing — Thank you + call-to-action

JSON SCHEMA:
{{
  "title": "Presentation Title",
  "theme": "midnight",
  "slides": [{{
    "layout": "layout_name",
    "gradient": "from-indigo-600 to-purple-700",
    "content": {{
      "heading": "Short Bold Title",
      "subheading": "Brief context sentence",
      "bullets": ["Bullet 1", "Bullet 2", "Bullet 3"],
      "image_query": "descriptive search query",
      "speaker_notes": "2-3 sentences of speaker guidance."
    }}
  }}
]

Output ONLY the JSON object."""


# ══════════════════════════════════════════════════════════
#  HELPER FUNCTIONS
# ══════════════════════════════════════════════════════════

def _clean_json_response(raw: str) -> str:
    """Strip markdown fences and whitespace from LLM output."""
    cleaned = raw.strip()
    cleaned = re.sub(r"^```(?:json)?\s*\n?", "", cleaned)
    cleaned = re.sub(r"\n?\s*```\s*$", "", cleaned)
    return cleaned.strip()


def _make_cache_key(topic: str, num_slides: int, audience: str, style: str, prompt_type: str) -> str:
    """Create cache key for generation request."""
    content = f"{prompt_type}:{topic}:{num_slides}:{audience}:{style}"
    return hashlib.sha256(content.encode()).hexdigest()


# ══════════════════════════════════════════════════════════
#  MAIN GENERATION FUNCTIONS
# ══════════════════════════════════════════════════════════

async def generate_outline_v2(
    topic: str,
    num_slides: int = 8,
    audience: str = "general",
    style: str = "modern",
    use_cache: bool = True
) -> List[Dict[str, Any]]:
    """
    Generate an editable presentation outline with model fallback and caching.
    """
    model_chain.reset()
    
    cache_key = None
    if use_cache:
        cache_key = _make_cache_key(topic, num_slides, audience, style, "outline")
        cached = ai_cache.get(cache_key, model_chain.get_current_model())
        if cached:
            return json.loads(cached)
    
    user_prompt = f"""Create an outline for a {num_slides}-card presentation.

Topic: {topic}
Target audience: {audience}
Style: {style}

Output a JSON array of outline items."""

    response = await model_chain.generate_with_fallback(
        prompt=user_prompt,
        system_prompt=OUTLINE_SYSTEM_PROMPT,
        cache_key=cache_key,
        response_format="json"
    )
    
    if not response:
        raise ValueError("All models failed to generate outline")
    
    cleaned = _clean_json_response(response)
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
    
    # Cache successful response
    if cache_key:
        ai_cache.set(cache_key, model_chain.get_current_model(), json.dumps(outline))
    
    logger.info(f"Generated outline with {len(outline)} items")
    return outline


async def generate_presentation_v2(
    topic: str,
    num_slides: int = 10,
    audience: str = "general",
    style: str = "modern",
    use_cache: bool = True
) -> Dict[str, Any]:
    """
    Generate a complete presentation with model fallback and caching.
    """
    from app.schemas import Presentation
    
    model_chain.reset()
    
    cache_key = None
    if use_cache:
        cache_key = _make_cache_key(topic, num_slides, audience, style, "presentation")
        cached = ai_cache.get(cache_key, model_chain.get_current_model())
        if cached:
            data = json.loads(cached)
            return Presentation(**data)
    
    user_prompt = f"""Generate a {num_slides}-slide presentation.

Topic: {topic}
Target audience: {audience}
Style: {style}

Output ONLY valid JSON presentation object."""

    system_prompt = PRESENTATION_SYSTEM_PROMPT.format(
        num_slides=num_slides,
        topic=topic,
        audience=audience,
        style=style
    )
    
    response = await model_chain.generate_with_fallback(
        prompt=user_prompt,
        system_prompt=system_prompt,
        cache_key=cache_key,
        response_format="json"
    )
    
    if not response:
        raise ValueError("All models failed to generate presentation")
    
    cleaned = _clean_json_response(response)
    data = json.loads(cleaned)
    
    # Apply defaults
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
    
    # Cache successful response
    if cache_key:
        ai_cache.set(cache_key, model_chain.get_current_model(), json.dumps(data))
    
    return Presentation(**data)


# ══════════════════════════════════════════════════════════
#  AI EDITING FUNCTIONS
# ══════════════════════════════════════════════════════════

AI_EDIT_SYSTEM_PROMPT = """You are a presentation editing assistant.
Given a block or slide content and an editing instruction, apply the change.
Output ONLY valid JSON with the modified content."""

async def edit_block_with_ai(
    block_content: Dict[str, Any],
    instruction: str,
    context: Optional[Dict[str, Any]] = None
) -> Dict[str, Any]:
    """Edit a single block with AI."""
    model_chain.reset()
    
    user_prompt = f"""Edit the following block content based on this instruction:
Instruction: {instruction}

Current content:
{json.dumps(block_content, indent=2)}

{context and f"Context: {json.dumps(context, indent=2)}" or ""}

Output the modified content as JSON."""

    response = await model_chain.generate_with_fallback(
        prompt=user_prompt,
        system_prompt=AI_EDIT_SYSTEM_PROMPT,
        response_format="json"
    )
    
    if not response:
        raise ValueError("AI failed to edit block")
    
    cleaned = _clean_json_response(response)
    return json.loads(cleaned)


async def edit_card_with_ai(
    card_content: Dict[str, Any],
    instruction: str,
    context: Optional[Dict[str, Any]] = None
) -> Dict[str, Any]:
    """Edit an entire card/slide with AI."""
    model_chain.reset()
    
    user_prompt = f"""Edit the following slide based on this instruction:
Instruction: {instruction}

Current slide:
{json.dumps(card_content, indent=2)}

{context and f"Context: {json.dumps(context, indent=2)}" or ""}

Output the modified slide as JSON."""

    response = await model_chain.generate_with_fallback(
        prompt=user_prompt,
        system_prompt=AI_EDIT_SYSTEM_PROMPT,
        response_format="json"
    )
    
    if not response:
        raise ValueError("AI failed to edit card")
    
    cleaned = _clean_json_response(response)
    return json.loads(cleaned)


async def apply_global_command(
    slides: List[Dict[str, Any]],
    command: str,
    deck_topic: str
) -> List[Dict[str, Any]]:
    """Apply a global command to all slides (e.g., 'make shorter', 'add speaker notes')."""
    model_chain.reset()
    
    # Map commands to instructions
    command_map = {
        "make_shorter": "Reduce content in each slide to be more concise",
        "make_longer": "Expand content in each slide with more detail",
        "add_speaker_notes": "Add detailed speaker notes to each slide",
        "simplify": "Simplify the language to be more accessible",
        "formalize": "Make the tone more professional and formal",
        "casualize": "Make the tone more casual and friendly",
    }
    
    instruction = command_map.get(command, command)
    
    user_prompt = f"""Apply this command to all slides in the presentation:
Command: {instruction}
Deck topic: {deck_topic}

Slides:
{json.dumps(slides, indent=2)}

Output the modified slides as a JSON array."""

    response = await model_chain.generate_with_fallback(
        prompt=user_prompt,
        system_prompt=AI_EDIT_SYSTEM_PROMPT,
        response_format="json"
    )
    
    if not response:
        raise ValueError("AI failed to apply global command")
    
    cleaned = _clean_json_response(response)
    result = json.loads(cleaned)
    
    if isinstance(result, list):
        return result
    return slides


# ══════════════════════════════════════════════════════════
#  QUICK ACTIONS
# ══════════════════════════════════════════════════════════

async def quick_action(
    content: str,
    action: str,
    language: Optional[str] = None
) -> str:
    """Perform quick AI action on content."""
    model_chain.reset()
    
    action_prompts = {
        "rewrite": "Rewrite this content to be more polished and professional",
        "shorten": "Shorten this content to be more concise",
        "expand": "Expand this content with more detail",
        "simplify": "Simplify this content to be more accessible",
        "formalize": "Rewrite this in a more formal tone",
        "casualize": "Rewrite this in a more casual, friendly tone",
        "translate": f"Translate this content to {language or 'English'}",
    }
    
    instruction = action_prompts.get(action, action)
    
    user_prompt = f"""{instruction}:

{content}

Output ONLY the modified text, no JSON."""

    response = await model_chain.generate_with_fallback(
        prompt=user_prompt,
        system_prompt="You are a text editing assistant. Output ONLY the modified text, no formatting.",
        response_format="text"
    )
    
    return response or content


# ══════════════════════════════════════════════════════════
#  GENERATE NEW BLOCK
# ══════════════════════════════════════════════════════════

async def generate_block(
    description: str,
    block_type: str,
    card_context: str
) -> Dict[str, Any]:
    """Generate a new block from description."""
    model_chain.reset()
    
    type_schemas = {
        "heading": '{"type": "heading", "content": {"level": 1, "text": "Title"}}',
        "text": '{"type": "text", "content": {"html": "<p>Text content</p>"}}',
        "bullet_list": '{"type": "bulleted_list", "content": {"items": [{"text": "Item 1"}]}}',
        "image": '{"type": "image", "content": {"url": "image_url", "alt": "description"}}',
        "chart": '{"type": "chart", "content": {"chart_type": "bar", "data": {"labels": [], "datasets": []}}}',
        "quote": '{"type": "quote", "content": {"text": "Quote", "attribution": "Author"}}',
        "callout": '{"type": "callout", "content": {"variant": "info", "title": "Title", "text": "Content"}}',
        "stat_card": '{"type": "stat_card", "content": {"stats": [{"value": "0", "label": "Label"}]}}',
    }
    
    schema_example = type_schemas.get(block_type, '{}')
    
    user_prompt = f"""Generate a {block_type} block based on this description:
Description: {description}
Card context: {card_context}

Output JSON matching this schema:
{schema_example}

Output ONLY the JSON object."""

    response = await model_chain.generate_with_fallback(
        prompt=user_prompt,
        system_prompt="You are a block generator. Output ONLY valid JSON.",
        response_format="json"
    )
    
    if not response:
        raise ValueError("AI failed to generate block")
    
    cleaned = _clean_json_response(response)
    return json.loads(cleaned)