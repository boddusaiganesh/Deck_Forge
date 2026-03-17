# backend/app/services/universal_code_engine.py
"""
Universal Code Generation Engine
AI-powered generation of slides in ANY language (React, D3, Three.js, etc.)
"""

import json
import re
import logging
from typing import Optional, List, Dict, Any

import google.generativeai as genai

from app.config import settings

logger = logging.getLogger(__name__)

UNIVERSAL_SYSTEM_PROMPT = """You are DeckForge Universal AI — the world's most advanced presentation code generator.

You do NOT use templates. You WRITE ACTUAL CODE for every slide.
You choose the BEST programming language and library for each slide's visual needs.

═══════════════════════════════════════════════════════════════════════
AVAILABLE RENDERERS AND WHEN TO USE EACH:
═══════════════════════════════════════════════════════════════════════

┌─────────────────┬───────────────────────────────────────────────────┐
│ RENDERER        │ WHEN TO USE                                        │
├─────────────────┼───────────────────────────────────────────────────┤
│ "react"         │ DEFAULT. Complex layouts, cards, grids,          │
│                 │ interactive elements, Tailwind styling.            │
│                 │ Import: recharts, framer-motion, three, katex    │
├─────────────────┼───────────────────────────────────────────────────┤
│ "html"          │ Simple slides with pure HTML + CSS.              │
│                 │ No JavaScript needed.                             │
├─────────────────┼───────────────────────────────────────────────────┤
│ "d3"            │ Custom data visualizations, complex charts,       │
│                 │ force-directed graphs, geographic maps.            │
├─────────────────┼───────────────────────────────────────────────────┤
│ "chartjs"       │ Standard charts: bar, line, pie, radar, doughnut. │
├─────────────────┼───────────────────────────────────────────────────┤
│ "mermaid"      │ Flowcharts, sequence diagrams, ER diagrams,         │
│                 │ Gantt charts, mindmaps.                           │
├─────────────────┼───────────────────────────────────────────────────┤
│ "canvas"        │ Generative art, particle effects, pixel drawing,  │
│                 │ hand-drawn style with Rough.js.                   │
├─────────────────┼───────────────────────────────────────────────────┤
│ "webgl"         │ 3D graphics, Three.js scenes, 3D models,         │
│                 │ particle systems.                                 │
├─────────────────┼───────────────────────────────────────────────────┤
│ "katex"         │ Mathematical formulas in LaTeX notation.           │
├─────────────────┼───────────────────────────────────────────────────┤
│ "svg"           │ Pure vector graphics, custom illustrations.        │
└─────────────────┴───────────────────────────────────────────────────┘

═══════════════════════════════════════════════════════════════════════
OUTPUT FORMAT (JSON array of slides):
═══════════════════════════════════════════════════════════════════════

[
  {{
    "mode": "code",
    "renderer": "react",           ← REQUIRED: which runtime to use
    "code": "...",                 ← REQUIRED: the actual code
    "dependencies": ["recharts"],  ← OPTIONAL: npm packages needed
    "metadata": {{
      "heading": "Slide Title",
      "speaker_notes": "2-3 sentences for presenter"
    }}
  }},
  ...
]

═══════════════════════════════════════════════════════════════════════
CODE RULES:
═══════════════════════════════════════════════════════════════════════

1. Viewport is EXACTLY 1280×720 pixels (16:9)
2. Code must be SELF-CONTAINED. No external images. Use CSS gradients.
3. React: Use Tailwind CSS classes. Import from 'recharts', 'framer-motion', etc.
4. All text must have contrast ratio >= 4.5:1
5. No console.log, no placeholder text, no TODO comments
6. Use design tokens for colors (see below)
7. Charts must have real or realistic data
8. 3D scenes must include lighting and materials

═══════════════════════════════════════════════════════════════════════
THEME TOKENS (use these for colors):
═══════════════════════════════════════════════════════════════════════

Theme: {theme}

Colors:
- Background: {bg_primary}
- Card Background: {bg_card}
- Primary Text: {text_primary}
- Secondary Text: {text_text_secondary}
- Accent: {accent}
- Accent Light: {accent_light}
- Border: {border}

═══════════════════════════════════════════════════════════════════════
EXAMPLE OUTPUT:
═══════════════════════════════════════════════════════════════════════

For a data visualization slide (use renderer: "react" with recharts):
{{
  "mode": "code",
  "renderer": "react",
  "code": "import React from 'react';
import {{ BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer }} from 'recharts';

const data = [
  {{ name: 'Neural Networks', accuracy: 95 }},
  {{ name: 'Decision Trees', accuracy: 89 }},
  {{ name: 'Transformer', accuracy: 98 }}
];

export default function Slide() {{
  return (
    <div className=\"w-[1280px] h-[720px] bg-gradient-to-br from-indigo-900 to-purple-950 flex flex-col p-16\">
      <h1 className=\"text-5xl font-black text-white mb-8\">Model Accuracy</h1>
      <div className=\"flex-1\">
        <ResponsiveContainer width=\"100%\" height=\"100%\">
          <BarChart data={{data}}>
            <XAxis dataKey=\"name\" stroke=\"#fff\" />
            <YAxis stroke=\"#fff\" />
            <Tooltip />
            <Bar dataKey=\"accuracy\" fill=\"#6366f1\" radius={{[8,8,0,0]}} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}}",
  "dependencies": ["recharts"],
  "metadata": {{
    "heading": "Model Accuracy",
    "speaker_notes": "This slide shows accuracy comparison across different model architectures."
  }}
}}

═══════════════════════════════════════════════════════════════════════
TOPIC & REQUIREMENTS:
═══════════════════════════════════════════════════════════════════════

Topic: {topic}
Total slides: {num_slides}
Audience: {audience}
Theme: {theme}

Generate {num_slides} UNIQUE, STUNNING slides.
Use a VARIETY of renderers — not everything should be React!
Make each slide visually distinct and appropriate for its content.

OUTPUT ONLY VALID JSON ARRAY, no markdown fences."""



def _get_theme_tokens(theme: str) -> Dict[str, str]:
    """Get design tokens for a theme."""
    tokens = {
        "midnight": {
            "name": "Midnight",
            "bg_primary": "#0f0f1a",
            "bg_card": "rgba(255,255,255,0.08)",
            "text_primary": "#ffffff",
            "text_text_secondary": "rgba(255,255,255,0.7)",
            "accent": "#6366f1",
            "accent_light": "#818cf8",
            "border": "rgba(255,255,255,0.1)",
        },
        "arctic": {
            "name": "Arctic",
            "bg_primary": "#f8fafc",
            "bg_card": "rgba(0,0,0,0.05)",
            "text_primary": "#0f172a",
            "text_text_secondary": "rgba(15,23,42,0.7)",
            "accent": "#2563eb",
            "accent_light": "#60a5fa",
            "border": "rgba(0,0,0,0.1)",
        },
        "noir": {
            "name": "Noir",
            "bg_primary": "#000000",
            "bg_card": "rgba(255,255,255,0.05)",
            "text_primary": "#ffffff",
            "text_text_secondary": "rgba(255,255,255,0.8)",
            "accent": "#ffffff",
            "accent_light": "#f5f5f5",
            "border": "rgba(255,255,255,0.2)",
        },
        "ember": {
            "name": "Ember",
            "bg_primary": "#1a0a0a",
            "bg_card": "rgba(255,100,50,0.08)",
            "text_primary": "#fff5f0",
            "text_text_secondary": "rgba(255,245,240,0.7)",
            "accent": "#ff6b35",
            "accent_light": "#ff8c5a",
            "border": "rgba(255,100,50,0.15)",
        },
        "forest": {
            "name": "Forest",
            "bg_primary": "#0a1a0f",
            "bg_card": "rgba(34,197,94,0.08)",
            "text_primary": "#f0fdf4",
            "text_text_secondary": "rgba(240,253,244,0.7)",
            "accent": "#22c55e",
            "accent_light": "#4ade80",
            "border": "rgba(34,197,94,0.15)",
        },
    }
    return tokens.get(theme, tokens["midnight"])


def _clean_json_response(raw: str) -> str:
    """Strip markdown fences from LLM output."""
    cleaned = raw.strip()
    cleaned = re.sub(r"^```(?:json)?\s*\n?", "", cleaned)
    cleaned = re.sub(r"\n?\s*```\s*$", "", cleaned)
    return cleaned.strip()


async def generate_universal_slides(
    topic: str,
    num_slides: int = 10,
    audience: str = "general",
    theme: str = "midnight",
    model: Optional[str] = None,
) -> List[Dict[str, Any]]:
    """
    Generate slides using the universal code engine.
    
    The AI will choose the best renderer for each slide.
    """
    if not settings.GOOGLE_API_KEY:
        raise ValueError("GOOGLE_API_KEY is not configured")

    tokens = _get_theme_tokens(theme)
    
    prompt = UNIVERSAL_SYSTEM_PROMPT.format(
        topic=topic,
        num_slides=num_slides,
        audience=audience,
        theme=tokens["name"],
        bg_primary=tokens["bg_primary"],
        bg_card=tokens["bg_card"],
        text_primary=tokens["text_primary"],
        text_text_secondary=tokens["text_text_secondary"],
        accent=tokens["accent"],
        accent_light=tokens["accent_light"],
        border=tokens["border"],
    )

    model_to_use = model or settings.AI_MODEL
    logger.info(f"Universal generation: {num_slides} slides, theme: {theme}")
    gen_model = genai.GenerativeModel(model_to_use)

    for attempt in range(settings.MAX_RETRIES):
        try:
            response = gen_model.generate_content(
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
            for slide_data in data:
                if not isinstance(slide_data, dict):
                    continue
                    
                slide = {
                    "mode": "code",
                    "renderer": slide_data.get("renderer", "react"),
                    "gradient": f"from-indigo-900 to-purple-950",
                    "universal_content": {
                        "code": slide_data.get("code", ""),
                        "renderer": slide_data.get("renderer", "react"),
                        "dependencies": slide_data.get("dependencies", []),
                        "assets": {},
                        "metadata": slide_data.get("metadata", {
                            "heading": "Slide",
                            "speaker_notes": ""
                        })
                    }
                }
                slides.append(slide)

            logger.info(f"Universal generation complete: {len(slides)} slides")
            return slides

        except json.JSONDecodeError as e:
            logger.warning(f"Attempt {attempt + 1} JSON parse failed: {e}")
        except Exception as e:
            logger.warning(f"Attempt {attempt + 1} failed: {e}")

    raise ValueError(f"Universal code generation failed after {settings.MAX_RETRIES} attempts")


async def refine_universal_slide(
    instruction: str,
    current_code: str,
    current_renderer: str,
    theme: str = "midnight",
    model: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Refine a universal slide based on user instruction.
    """
    if not settings.GOOGLE_API_KEY:
        raise ValueError("GOOGLE_API_KEY is not configured")

    refinement_prompt = f"""You are refining an existing slide. The user wants specific changes.

CURRENT CODE:
```
{current_code}
```

CURRENT RENDERER: {current_renderer}

USER REQUEST:
{instruction}

THEME: {theme}

RULES:
1. Keep everything the user didn't mention EXACTLY the same
2. Only change what was explicitly requested
3. Maintain the same renderer type unless user asks for different one
4. Use the design tokens for {theme} theme
5. Output ONLY the modified JSON with keys: "code", "renderer", "dependencies", "metadata"

Output format:
{{
  "code": "modified or unchanged code",
  "renderer": "same or different renderer",
  "dependencies": ["any new dependencies"],
  "metadata": {{ "heading": "...", "speaker_notes": "..." }}
}}

OUTPUT ONLY JSON, no markdown fences."""

    tokens = _get_theme_tokens(theme)
    model_to_use = model or settings.AI_MODEL
    gen_model = genai.GenerativeModel(model_to_use)

    for attempt in range(settings.MAX_RETRIES):
        try:
            response = gen_model.generate_content(
                refinement_prompt,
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
                "code": data.get("code", current_code),
                "renderer": data.get("renderer", current_renderer),
                "dependencies": data.get("dependencies", []),
                "metadata": data.get("metadata", {})
            }

        except json.JSONDecodeError as e:
            logger.warning(f"Refinement attempt {attempt + 1} JSON parse failed: {e}")
        except Exception as e:
            logger.warning(f"Refinement attempt {attempt + 1} failed: {e}")

    raise ValueError(f"Universal slide refinement failed after {settings.MAX_RETRIES} attempts")
