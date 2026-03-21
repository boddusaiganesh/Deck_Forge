# backend/app/services/generation_pipeline.py
"""
Three-Stage Generation Pipeline matching Gamma's approach.
Stage 1: Outline Generation (editable by user)
Stage 2: Card-by-Card Content Generation (streaming via SSE)
Stage 3: Media Enrichment (Unsplash/DALL-E images)
"""

import asyncio
import json
import re
import hashlib
from typing import AsyncGenerator, List, Dict, Any, Optional
from uuid import uuid4
import logging

import google.generativeai as genai
from app.config import settings
from app.services.image_service import ImageService

logger = logging.getLogger("deckforge.pipeline")

class AIResponseParser:
    """Robust parser for AI responses with multiple fallback strategies."""
    
    @staticmethod
    def parse_json_response(raw: str, expected_keys: List[str] = None) -> dict:
        """Try multiple strategies to extract valid JSON from AI response."""
        
        # Strategy 1: Direct parse
        try:
            data = json.loads(raw.strip())
            if expected_keys and not all(k in data for k in expected_keys):
                raise ValueError(f"Missing keys: {set(expected_keys) - set(data.keys())}")
            return data
        except (json.JSONDecodeError, ValueError):
            pass
        
        # Strategy 2: Extract from markdown code blocks
        patterns = [
            r'```json\s*([\s\S]*?)```',
            r'```\s*([\s\S]*?)```',
            r'\{[\s\S]*\}',
            r'\[[\s\S]*\]',
        ]
        
        for pattern in patterns:
            match = re.search(pattern, raw)
            if match:
                try:
                    candidate = match.group(1) if match.lastindex else match.group(0)
                    data = json.loads(candidate.strip())
                    return data
                except (json.JSONDecodeError, IndexError):
                    continue
        
        # Strategy 3: Fix common JSON errors
        fixed = raw.strip()
        fixed = re.sub(r',\s*([\]}])', r'\1', fixed)
        fixed = fixed.replace("'", '"')
        fixed = re.sub(r'//.*?\n', '\n', fixed)
        
        try:
            return json.loads(fixed)
        except json.JSONDecodeError:
            pass
        
        raise ValueError(f"Could not parse AI response as JSON. Raw (500 chars): {raw[:500]}")
    
    @staticmethod
    def validate_card_response(data: dict) -> dict:
        """Validate and fix a card generation response."""
        
        if 'blocks' not in data:
            if isinstance(data, list):
                data = {'blocks': data, 'speaker_notes': ''}
            else:
                data = {'blocks': [], 'speaker_notes': ''}
        
        valid_blocks = []
        for block in data.get('blocks', []):
            if not isinstance(block, dict):
                continue
            if 'type' not in block:
                continue
            if 'content' not in block:
                block['content'] = {}
            
            # Type-specific validation
            if block['type'] == 'heading':
                block['content'].setdefault('text', 'Untitled')
                block['content'].setdefault('level', 1)
                block['content']['text'] = block['content']['text'][:200]
            
            elif block['type'] == 'bullet_list':
                items = block['content'].get('items', [])
                if isinstance(items, list) and all(isinstance(i, str) for i in items):
                    block['content']['items'] = [{'text': i} for i in items]
            
            elif block['type'] == 'chart':
                chart_data = block['content'].get('data', {})
                if not chart_data.get('labels') or not chart_data.get('datasets'):
                    continue
            
            valid_blocks.append(block)
        
        data['blocks'] = valid_blocks
        
        if not data['blocks']:
            data['blocks'] = [{
                'type': 'heading',
                'content': {'type': 'heading', 'level': 1, 'text': 'Content'},
                'style': {'alignment': 'center'},
                'order': 0
            }]
        
        return data


class GenerationPipeline:
    """
    Three-stage generation pipeline matching Gamma's approach.
    """
    
    def __init__(self):
        self.image_service = ImageService()
        self.parser = AIResponseParser()
        if settings.GOOGLE_API_KEY:
            genai.configure(api_key=settings.GOOGLE_API_KEY)
    
    # ─── STAGE 1: OUTLINE GENERATION ─────────────────────────────────────────
    
    async def generate_outline(
        self,
        topic: str,
        context: str = None,
        num_cards: int = 8,
        audience: str = "general",
        style: str = "modern",
        tone: str = "professional",
        model: str = "gemini-2.0-flash",
        language: str = "en"
    ) -> List[Dict[str, Any]]:
        """Generate editable outline from topic."""
        
        system_prompt = self._build_outline_system_prompt()
        user_prompt = self._build_outline_user_prompt(
            topic=topic,
            context=context,
            num_cards=num_cards,
            audience=audience,
            style=style,
            tone=tone,
            language=language
        )
        
        response = await self._call_ai(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            model=model,
            temperature=0.7
        )
        
        try:
            outline_data = self.parser.parse_json_response(response)
            
            if isinstance(outline_data, dict) and 'outline' in outline_data:
                outline_data = outline_data['outline']
            
            if not isinstance(outline_data, list):
                outline_data = [outline_data]
            
            outline_items = []
            for i, item in enumerate(outline_data):
                if isinstance(item, dict):
                    outline_items.append({
                        "id": str(uuid4()),
                        "title": item.get('title', f'Slide {i+1}')[:60],
                        "description": item.get('description', '')[:200],
                        "suggested_layout": item.get('suggested_layout', 'full'),
                        "suggested_blocks": item.get('suggested_content_types', item.get('suggested_blocks', ['heading', 'text'])),
                        "key_points": item.get('key_points', []),
                        "order": i,
                        "enabled": True
                    })
            
            return outline_items
            
        except Exception as e:
            logger.error(f"Failed to parse outline: {e}")
            # Return a basic outline as fallback
            return self._generate_fallback_outline(topic, num_cards)
    
    def _build_outline_system_prompt(self) -> str:
        return """You are a world-class presentation strategist who has designed 
presentations for TED Talks, Fortune 500 companies, and Silicon Valley startups.

Your job is to create a compelling narrative structure for a presentation. 
Think about:
1. Hook — grab attention in the first card
2. Context — why this matters
3. Evidence — data, examples, case studies
4. Insights — what the audience should learn
5. Action — what the audience should do next

Vary card layouts for visual interest. Don't use the same layout twice in a row.

Output ONLY valid JSON — no markdown, no code blocks, no explanation."""

    def _build_outline_user_prompt(
        self,
        topic: str,
        context: str = None,
        num_cards: int = 8,
        audience: str = "general",
        style: str = "modern",
        tone: str = "professional",
        language: str = "en"
    ) -> str:
        return f"""Create an outline for a {num_cards}-card presentation.

Topic: {topic}
Additional Context: {context or 'None provided'}
Target Audience: {audience}
Tone: {tone}
Style: {style}
Language: {language}

Output a JSON array where each element has:
{{
  "title": "Card title (max 60 chars)",
  "description": "What this card should convey (1-2 sentences)",
  "suggested_layout": "full|two-column|two-column-wide-left|hero-image-right|hero-image-left|hero-image-full|three-column",
  "suggested_content_types": ["heading", "text", "bullet_list", "chart", "stat_card", "image", "timeline", "quote", "comparison", "callout", "table"],
  "key_points": ["point 1", "point 2", "point 3"]
}}

Rules:
- First card: compelling title with hook or startling statistic
- Last card: clear call to action or memorable takeaway
- Middle cards: alternate between data-heavy and visual cards
- Include at least one card with statistics/data
- Include at least one card with a visual element (image/chart)
- Don't use the same layout more than twice"""
    
    def _generate_fallback_outline(self, topic: str, num_cards: int) -> List[Dict[str, Any]]:
        """Generate a basic outline when AI fails."""
        outline = []
        layouts = ['full', 'two-column', 'hero-image-left', 'full', 'two-column', 'full', 'two-column', 'full']
        
        for i in range(num_cards):
            outline.append({
                "id": str(uuid4()),
                "title": f"Slide {i+1}" if i > 0 else topic[:60],
                "description": f"Content for slide {i+1}",
                "suggested_layout": layouts[i % len(layouts)],
                "suggested_blocks": ["heading", "text"] if i > 0 else ["heading", "text", "image"],
                "key_points": [],
                "order": i,
                "enabled": True
            })
        return outline
    
    # ─── STAGE 2: CARD GENERATION (Streaming) ────────────────────────────────
    
    async def generate_cards_stream(
        self,
        outline: List[Dict[str, Any]],
        theme: Dict[str, Any],
        config: Dict[str, Any]
    ) -> AsyncGenerator[Dict[str, Any], None]:
        """
        Generate cards one by one, yielding each as completed.
        This powers the SSE endpoint for progressive loading.
        """
        
        enabled_items = [item for item in outline if item.get('enabled', True)]
        total = len(enabled_items)
        generated_cards = []
        
        for i, item in enumerate(enabled_items):
            # Yield progress update
            yield {
                "type": "progress",
                "data": {
                    "status": "generating",
                    "current_card": i + 1,
                    "total_cards": total,
                    "message": f"Creating: {item.get('title', f'Slide {i+1}')}"
                }
            }
            
            try:
                # Generate card content
                card = await self._generate_single_card(
                    item=item,
                    index=i,
                    total=total,
                    previous_cards=generated_cards,
                    theme=theme,
                    config=config
                )
                
                generated_cards.append(card)
                
                # Yield completed card
                yield {
                    "type": "card",
                    "data": card
                }
                
            except Exception as e:
                logger.error(f"Failed to generate card {i}: {e}")
                yield {
                    "type": "error",
                    "data": {
                        "card_index": i,
                        "message": str(e)
                    }
                }
        
        # Stage 3: Enrich media
        yield {
            "type": "progress",
            "data": {
                "status": "images",
                "message": "Finding images..."
            }
        }
        
        enriched_cards = await self._enrich_media(generated_cards, config.get('include_images', True))
        
        yield {
            "type": "complete",
            "data": {
                "cards": enriched_cards
            }
        }
    
    async def _generate_single_card(
        self,
        item: Dict[str, Any],
        index: int,
        total: int,
        previous_cards: List[Dict],
        theme: Dict[str, Any],
        config: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Generate content for a single card."""
        
        # Build context from previous cards
        prev_context = ""
        if previous_cards:
            last = previous_cards[-1]
            first_block = next((b for b in last.get('blocks', []) if b.get('type') == 'heading'), None)
            if first_block:
                prev_context = f"Previous card was about: {first_block.get('content', {}).get('text', '')}"
        
        system_prompt = self._build_card_system_prompt(theme)
        user_prompt = self._build_card_user_prompt(
            item=item,
            index=index,
            total=total,
            prev_context=prev_context,
            config=config
        )
        
        response = await self._call_ai(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            model=config.get('model', 'gemini-2.0-flash'),
            temperature=0.6
        )
        
        card_data = self.parser.parse_json_response(response)
        card_data = self.parser.validate_card_response(card_data)
        
        # Parse blocks
        blocks = []
        for j, block_data in enumerate(card_data.get('blocks', [])):
            blocks.append({
                "id": str(uuid4()),
                "type": block_data.get('type', 'text'),
                "content": block_data.get('content', {}),
                "style": block_data.get('style', {'alignment': 'left'}),
                "order": j
            })
        
        card = {
            "id": str(uuid4()),
            "order": index,
            "layout": item.get('suggested_layout', 'full'),
            "background": {
                "type": "solid",
                "value": theme.get('colors', {}).get('background', '#0a0a0f'),
                "opacity": 1.0
            },
            "blocks": blocks,
            "speaker_notes": card_data.get('speaker_notes', ''),
            "transition": {"type": "fade", "duration": 300},
            "metadata": {"ai_generated": True}
        }
        
        return card
    
    def _build_card_system_prompt(self, theme: Dict[str, Any]) -> str:
        colors = theme.get('colors', {})
        return f"""You are a presentation content creator. Generate rich, professional 
content for a single presentation card.

You MUST output a JSON object with this structure:
{{
  "blocks": [
    {{ "type": "block_type", "content": {{...}}, "style": {{...}} }}
  ],
  "speaker_notes": "Notes for the presenter..."
}}

Available block types:
- heading: {{"type": "heading", "level": 1-4, "text": "...", "subtitle": "..."}}
- text: {{"type": "text", "html": "<p>Rich HTML text...</p>"}}
- bullet_list: {{"type": "bullet_list", "items": [{{"text": "...", "icon": "optional"}}]}}
- image: {{"type": "image", "url": "...", "alt": "...", "search_query": "..."}}
- chart: {{"type": "chart", "chart_type": "bar|line|pie", "data": {{"labels": [], "datasets": []}}, "options": {{}}}}
- stat_card: {{"type": "stat_card", "stats": [{{"value": "95%", "label": "Accuracy", "change": "+5%"}}]}}
- quote: {{"type": "quote", "text": "...", "attribution": "..."}}
- callout: {{"type": "callout", "variant": "info|warning|success|error", "title": "...", "text": "..."}}
- table: {{"type": "table", "headers": [], "rows": []}}
- timeline: {{"type": "timeline", "items": [{{"date": "2025", "title": "...", "description": "..."}}]}}
- comparison: {{"type": "comparison", "columns": [{{"title": "...", "items": []}}]}}

Theme context:
- Primary color: {colors.get('primary', '#6366f1')}
- Style: {theme.get('mode', 'dark')}, {theme.get('name', 'Modern')}
- Font: {theme.get('fonts', {}).get('heading', 'Inter')}

Content guidelines:
1. Use 2-5 blocks per card (less is more)
2. Always start with a heading
3. Use REAL, plausible statistics and data
4. Keep text concise — max 30 words per text block
5. For images, provide a descriptive 'search_query' field
6. For charts, provide realistic data
7. Make speaker notes detailed (3-5 sentences)

Output ONLY valid JSON."""

    def _build_card_user_prompt(
        self,
        item: Dict[str, Any],
        index: int,
        total: int,
        prev_context: str,
        config: Dict[str, Any]
    ) -> str:
        key_points = item.get('key_points', [])
        key_points_text = '\n'.join(f'  - {p}' for p in key_points) if key_points else 'No specific points - be creative'
        
        return f"""Generate content for card {index + 1} of {total}.

Card Title: {item.get('title', f'Slide {index+1}')}
Card Purpose: {item.get('description', '')}
Suggested Layout: {item.get('suggested_layout', 'full')}
Suggested Content Types: {', '.join(item.get('suggested_blocks', ['heading', 'text']))}
Key Points to Cover:
{key_points_text}

Context:
- {prev_context or 'This is the first card'}
- Audience: {config.get('audience', 'general')}
- Tone: {config.get('tone', 'professional')}
- Style: {config.get('style', 'modern')}

{"Include a relevant chart with realistic data." if 'chart' in item.get('suggested_blocks', []) else ""}
{"Include a search query for a relevant stock image." if 'image' in item.get('suggested_blocks', []) else ""}
{"Include 3-4 statistics with values." if 'stat_card' in item.get('suggested_blocks', []) else ""}"""
    
    # ─── STAGE 3: MEDIA ENRICHMENT ─────────────────────────────────────────
    
    async def _enrich_media(self, cards: List[Dict[str, Any]], include_images: bool) -> List[Dict[str, Any]]:
        """Find/generate images for all image blocks in parallel."""
        
        if not include_images:
            return cards
        
        tasks = []
        card_indices = []
        
        for card_idx, card in enumerate(cards):
            for block_idx, block in enumerate(card.get('blocks', [])):
                if block.get('type') == 'image' and not block.get('content', {}).get('url'):
                    search_query = block.get('content', {}).get('search_query', '')
                    if search_query:
                        tasks.append(
                            self._enrich_image_block(cards, card_idx, block_idx, search_query)
                        )
        
        if tasks:
            results = await asyncio.gather(*tasks, return_exceptions=True)
            # Results are applied in-place
        
        return cards
    
    async def _enrich_image_block(
        self,
        cards: List[Dict[str, Any]],
        card_idx: int,
        block_idx: int,
        search_query: str
    ):
        """Find stock image or generate AI image for a block."""
        
        try:
            # Try Unsplash first (free, fast)
            if settings.UNSPLASH_ACCESS_KEY:
                image_result = await self.image_service.search_unsplash(search_query)
                if image_result and len(image_result) > 0:
                    cards[card_idx]['blocks'][block_idx]['content']['url'] = image_result[0].get('url', '')
                    cards[card_idx]['blocks'][block_idx]['content']['source'] = 'unsplash'
                    return
        
            # Fallback to AI generation
            if settings.OPENAI_API_KEY:
                image_url = await self.image_service.generate_image(search_query)
                if image_url:
                    cards[card_idx]['blocks'][block_idx]['content']['url'] = image_url
                    cards[card_idx]['blocks'][block_idx]['content']['source'] = 'ai_generated'
                    return
        
            # Use placeholder
            placeholder_url = f"https://placehold.co/800x600/1a1a2e/ffffff?text={search_query[:20]}"
            cards[card_idx]['blocks'][block_idx]['content']['url'] = placeholder_url
            cards[card_idx]['blocks'][block_idx]['content']['source'] = 'placeholder'
            
        except Exception as e:
            logger.error(f"Failed to enrich image: {e}")
    
    # ─── AI CALL HELPERS ────────────────────────────────────────────────────
    
    async def _call_ai(
        self,
        system_prompt: str,
        user_prompt: str,
        model: str = "gemini-2.0-flash",
        temperature: float = 0.7
    ) -> str:
        """Call the AI model with the given prompts."""
        
        if not settings.GOOGLE_API_KEY:
            raise ValueError("Google API key not configured")
        
        try:
            model_instance = genai.GenerativeModel(model)
            
            response = model_instance.generate_content(
                contents=[{
                    "role": "user",
                    "parts": [{"text": f"System: {system_prompt}\n\nUser: {user_prompt}"}]
                }],
                generation_config=genai.types.GenerationConfig(
                    temperature=temperature,
                    max_output_tokens=8192,
                )
            )
            
            return response.text
            
        except Exception as e:
            logger.error(f"AI call failed: {e}")
            raise
    
    # ─── AI EDITING METHODS ──────────────────────────────────────────────────
    
    async def edit_block(
        self,
        block_id: str = None,
        instruction: str = "",
        current_content: str = None,
        block: Dict[str, Any] = None,
        context: Dict[str, str] = None
    ) -> str:
        """Edit a single block with AI."""
        
        block_data = block or {"id": block_id, "content": current_content or ""}
        
        system_prompt = """You are an AI assistant that edits presentation blocks.
Given a block and an instruction, generate the updated content.
Output ONLY the updated content text, no JSON."""
        
        user_prompt = f"""Edit this block according to the instruction.

Block:
{block_data.get('content', '')}

Block Type: {block_data.get('type', 'text')}
Instruction: {instruction}

Context: {context or {}}

Output ONLY the updated content text."""

        response = await self._call_ai(system_prompt, user_prompt, temperature=0.5)
        
        return response.strip()
    
    async def edit_card(
        self,
        card_id: str = None,
        instruction: str = "",
        card_content: str = None,
        card: Dict[str, Any] = None,
        context: Dict[str, str] = None
    ) -> str:
        """Edit an entire card with AI."""
        
        card_data = card or {"id": card_id, "content": card_content or ""}
        
        system_prompt = """You are an AI assistant that edits presentation cards.
Given a card and an instruction, generate the updated card content.
Output ONLY the updated content text, no JSON."""
        
        user_prompt = f"""Edit this card according to the instruction.

Card:
{card_data.get('content', card_content or '')}

Instruction: {instruction}

Context: {context or {}}

Output ONLY the updated content text."""
        
        response = await self._call_ai(system_prompt, user_prompt, temperature=0.5)
        return response.strip()
    
    async def edit_card_from_prompt(
        self,
        card: Dict[str, Any],
        instruction: str,
        context: Dict[str, str] = None
    ) -> str:
        """Edit an entire card with AI."""
        
        system_prompt = """You are an AI assistant that edits presentation cards.
Given a card and an instruction, generate the updated card content.
Output ONLY the updated content text, no JSON."""
        
        user_prompt = f"""Edit this card according to the instruction.

Card:
{json.dumps(card, indent=2)}

Instruction: {instruction}

Context: {context or {}}

Output ONLY the updated content text."""

        response = await self._call_ai(system_prompt, user_prompt, temperature=0.5)
        return response.strip()
    
    async def generate_block(
        self,
        card_id: str = None,
        block_type: str = None,
        prompt: str = None,
        description: str = None,
        context: str = ""
    ) -> str:
        """Generate a new block from a description."""
        
        desc = prompt or description or ""
        
        system_prompt = """You are an AI assistant that generates presentation block content.
Given a description, generate the appropriate content.
Output ONLY the generated content text, no JSON."""
        
        user_prompt = f"""Generate content for a block based on this description:

Description: {desc}
Block Type: {block_type or 'auto-detect'}
Context: {context}

Output ONLY the generated content text."""

        response = await self._call_ai(system_prompt, user_prompt, temperature=0.6)
        return response.strip()
