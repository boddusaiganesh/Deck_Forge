# backend/app/services/export_engine.py
"""
PPTX Export Engine — Converts the JSON presentation schema into a real PowerPoint file.
Uses python-pptx to construct slides with calculated EMU coordinates.
Supports both template-mode and code-mode slides.
"""

import io
import logging
from typing import Callable, Optional

from pptx import Presentation as PptxPresentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR

from app.schemas import Presentation, Slide, TemplateSlideContent

logger = logging.getLogger(__name__)

# ══════════════════════════════════════════════════════════
#  CONSTANTS
# ══════════════════════════════════════════════════════════

# Widescreen 16:9 dimensions
SLIDE_W = Inches(13.333)
SLIDE_H = Inches(7.5)

# Color palette for gradients
GRADIENT_COLORS: dict[str, RGBColor] = {
    "indigo":  RGBColor(0x63, 0x66, 0xF1),
    "purple":  RGBColor(0x7C, 0x3A, 0xED),
    "blue":    RGBColor(0x25, 0x63, 0xEB),
    "cyan":    RGBColor(0x06, 0xB6, 0xD4),
    "violet":  RGBColor(0x8B, 0x5C, 0xF6),
    "fuchsia": RGBColor(0xC0, 0x26, 0xD3),
    "rose":    RGBColor(0xE1, 0x1D, 0x48),
    "orange":  RGBColor(0xEA, 0x58, 0x0C),
    "emerald": RGBColor(0x05, 0x96, 0x69),
    "teal":    RGBColor(0x0D, 0x94, 0x88),
    "amber":   RGBColor(0xD9, 0x77, 0x06),
    "red":     RGBColor(0xDC, 0x26, 0x26),
    "sky":     RGBColor(0x02, 0x84, 0xC7),
    "pink":    RGBColor(0xDB, 0x27, 0x77),
    "slate":   RGBColor(0x33, 0x41, 0x55),
    "lime":    RGBColor(0x65, 0xA3, 0x0D),
    "green":   RGBColor(0x16, 0xA3, 0x4A),
}

WHITE = RGBColor(0xFF, 0xFF, 0xFF)
LIGHT_GRAY = RGBColor(0xCC, 0xCC, 0xCC)
MEDIUM_GRAY = RGBColor(0x99, 0x99, 0x99)
DARK_BG = RGBColor(0x1E, 0x1E, 0x2E)


# ══════════════════════════════════════════════════════════
#  UTILITY FUNCTIONS
# ══════════════════════════════════════════════════════════

def _parse_gradient_color(gradient_str: str) -> RGBColor:
    """Extract the primary colour from a Tailwind gradient string."""
    if not gradient_str:
        return GRADIENT_COLORS["indigo"]

    for name, color in GRADIENT_COLORS.items():
        if f"from-{name}" in gradient_str:
            return color

    for name, color in GRADIENT_COLORS.items():
        if name in gradient_str:
            return color

    return GRADIENT_COLORS["indigo"]


def _set_slide_background(slide, color: RGBColor):
    """Set solid background color for a slide."""
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = color


def _add_textbox(
    slide,
    left: int,
    top: int,
    width: int,
    height: int,
    text: str,
    font_size: int = 18,
    bold: bool = False,
    color: RGBColor = WHITE,
    alignment: PP_ALIGN = PP_ALIGN.LEFT,
    font_name: str = "Calibri",
):
    """Add a formatted text box to a slide."""
    if not text:
        return None

    txBox = slide.shapes.add_textbox(left, top, width, height)
    tf = txBox.text_frame
    tf.word_wrap = True
    tf.auto_size = None

    p = tf.paragraphs[0]
    p.text = str(text)
    p.font.size = Pt(font_size)
    p.font.bold = bold
    p.font.color.rgb = color
    p.font.name = font_name
    p.alignment = alignment

    return txBox


def _add_bullet_list(
    slide,
    left: int,
    top: int,
    width: int,
    height: int,
    items: list[str],
    font_size: int = 16,
    color: RGBColor = LIGHT_GRAY,
    bullet_char: str = "▸",
):
    """Add a bulleted list to a slide."""
    if not items:
        return None

    txBox = slide.shapes.add_textbox(left, top, width, height)
    tf = txBox.text_frame
    tf.word_wrap = True

    for i, item in enumerate(items):
        if i == 0:
            p = tf.paragraphs[0]
        else:
            p = tf.add_paragraph()

        p.text = f"{bullet_char}  {item}"
        p.font.size = Pt(font_size)
        p.font.color.rgb = color
        p.font.name = "Calibri"
        p.space_after = Pt(10)

    return txBox


def _add_speaker_notes(slide, notes_text: str):
    """Add speaker notes to a slide."""
    if notes_text:
        notes_slide = slide.notes_slide
        notes_slide.notes_text_frame.text = notes_text


# ══════════════════════════════════════════════════════════
#  LAYOUT BUILDERS
# ══════════════════════════════════════════════════════════

def _build_hero_center(slide, content: TemplateSlideContent, bg_color: RGBColor):
    """Big centered title and subtitle."""
    _set_slide_background(slide, bg_color)

    _add_textbox(
        slide,
        left=Inches(1.5), top=Inches(2.2),
        width=Inches(10.3), height=Inches(1.8),
        text=content.heading,
        font_size=52, bold=True, alignment=PP_ALIGN.CENTER,
    )

    if content.subheading:
        _add_textbox(
            slide,
            left=Inches(2.5), top=Inches(4.2),
            width=Inches(8.3), height=Inches(1.2),
            text=content.subheading,
            font_size=24, color=LIGHT_GRAY, alignment=PP_ALIGN.CENTER,
        )


def _build_hero_split(slide, content: TemplateSlideContent, bg_color: RGBColor):
    """40/60 split with text on left."""
    _set_slide_background(slide, bg_color)

    _add_textbox(
        slide,
        left=Inches(0.8), top=Inches(1.0),
        width=Inches(5.2), height=Inches(1.5),
        text=content.heading,
        font_size=42, bold=True,
    )

    if content.subheading:
        _add_textbox(
            slide,
            left=Inches(0.8), top=Inches(2.8),
            width=Inches(5.2), height=Inches(0.8),
            text=content.subheading,
            font_size=20, color=LIGHT_GRAY,
        )

    if content.bullets:
        _add_bullet_list(
            slide,
            left=Inches(0.8), top=Inches(4.0),
            width=Inches(5.2), height=Inches(3.0),
            items=content.bullets, font_size=18,
        )


def _build_content_bullets(slide, content: TemplateSlideContent, bg_color: RGBColor):
    """Title with bullet points."""
    _set_slide_background(slide, bg_color)

    _add_textbox(
        slide,
        left=Inches(0.8), top=Inches(0.6),
        width=Inches(11.5), height=Inches(1.2),
        text=content.heading,
        font_size=38, bold=True,
    )

    if content.subheading:
        _add_textbox(
            slide,
            left=Inches(0.8), top=Inches(1.8),
            width=Inches(11.5), height=Inches(0.6),
            text=content.subheading,
            font_size=18, color=LIGHT_GRAY,
        )

    if content.bullets:
        _add_bullet_list(
            slide,
            left=Inches(0.8), top=Inches(3.0),
            width=Inches(11.5), height=Inches(4.0),
            items=content.bullets, font_size=22,
        )


def _build_two_column(slide, content: TemplateSlideContent, bg_color: RGBColor):
    """Two-column layout with title, body, and icons."""
    _set_slide_background(slide, bg_color)

    _add_textbox(
        slide,
        left=Inches(0.8), top=Inches(0.6),
        width=Inches(11.5), height=Inches(1.0),
        text=content.heading,
        font_size=36, bold=True,
    )

    columns = content.columns or []
    for i, col in enumerate(columns[:2]):
        x_offset = Inches(0.8 + i * 6.2)

        _add_textbox(
            slide,
            left=x_offset, top=Inches(2.5),
            width=Inches(5.5), height=Inches(0.8),
            text=col.title,
            font_size=26, bold=True,
        )

        _add_textbox(
            slide,
            left=x_offset, top=Inches(3.5),
            width=Inches(5.5), height=Inches(3.0),
            text=col.body,
            font_size=18, color=LIGHT_GRAY,
        )


def _build_three_column(slide, content: TemplateSlideContent, bg_color: RGBColor):
    """Three-column layout."""
    _set_slide_background(slide, bg_color)

    _add_textbox(
        slide,
        left=Inches(0.8), top=Inches(0.6),
        width=Inches(11.5), height=Inches(1.0),
        text=content.heading,
        font_size=36, bold=True, alignment=PP_ALIGN.CENTER,
    )

    columns = content.columns or []
    for i, col in enumerate(columns[:3]):
        x_offset = Inches(0.8 + i * 4.1)

        _add_textbox(
            slide,
            left=x_offset, top=Inches(2.8),
            width=Inches(3.6), height=Inches(0.7),
            text=col.title,
            font_size=24, bold=True, alignment=PP_ALIGN.CENTER,
        )

        _add_textbox(
            slide,
            left=x_offset, top=Inches(3.8),
            width=Inches(3.6), height=Inches(2.5),
            text=col.body,
            font_size=16, color=LIGHT_GRAY, alignment=PP_ALIGN.CENTER,
        )


def _build_image_full(slide, content: TemplateSlideContent, bg_color: RGBColor):
    """Full image with text overlay."""
    _set_slide_background(slide, bg_color)

    _add_textbox(
        slide,
        left=Inches(0.8), top=Inches(4.5),
        width=Inches(8.0), height=Inches(1.5),
        text=content.heading,
        font_size=44, bold=True,
    )

    if content.subheading:
        _add_textbox(
            slide,
            left=Inches(0.8), top=Inches(6.0),
            width=Inches(8.0), height=Inches(0.8),
            text=content.subheading,
            font_size=20, color=LIGHT_GRAY,
        )


def _build_quote(slide, content: TemplateSlideContent, bg_color: RGBColor):
    """Large centered quotation."""
    _set_slide_background(slide, bg_color)

    quote_text = content.quote_text or content.heading
    _add_textbox(
        slide,
        left=Inches(2.0), top=Inches(2.0),
        width=Inches(9.3), height=Inches(2.5),
        text=f'"{quote_text}"',
        font_size=32, alignment=PP_ALIGN.CENTER,
    )

    if content.quote_author:
        _add_textbox(
            slide,
            left=Inches(2.0), top=Inches(5.0),
            width=Inches(9.3), height=Inches(0.6),
            text=f"— {content.quote_author}",
            font_size=18, color=MEDIUM_GRAY, alignment=PP_ALIGN.CENTER,
        )


def _build_stats_grid(slide, content: TemplateSlideContent, bg_color: RGBColor):
    """Statistics grid with large numbers."""
    _set_slide_background(slide, bg_color)

    _add_textbox(
        slide,
        left=Inches(0.8), top=Inches(0.6),
        width=Inches(11.5), height=Inches(1.0),
        text=content.heading,
        font_size=36, bold=True, alignment=PP_ALIGN.CENTER,
    )

    stats = content.stats or []
    count = len(stats)
    if count == 0:
        return

    card_width = min(3.0, (11.5 - 0.5 * (count - 1)) / count)
    total_width = card_width * count + 0.5 * (count - 1)
    start_x = (13.333 - total_width) / 2

    for i, stat in enumerate(stats):
        x = start_x + i * (card_width + 0.5)

        _add_textbox(
            slide,
            left=Inches(x), top=Inches(3.0),
            width=Inches(card_width), height=Inches(1.2),
            text=stat.value,
            font_size=48, bold=True, alignment=PP_ALIGN.CENTER,
        )

        _add_textbox(
            slide,
            left=Inches(x), top=Inches(4.5),
            width=Inches(card_width), height=Inches(0.8),
            text=stat.label.upper(),
            font_size=14, color=MEDIUM_GRAY, alignment=PP_ALIGN.CENTER,
        )


def _build_timeline(slide, content: TemplateSlideContent, bg_color: RGBColor):
    """Horizontal timeline with events."""
    _set_slide_background(slide, bg_color)

    _add_textbox(
        slide,
        left=Inches(0.8), top=Inches(0.6),
        width=Inches(11.5), height=Inches(1.0),
        text=content.heading,
        font_size=36, bold=True,
    )

    items = content.timeline_items or []
    count = len(items)
    if count == 0:
        return

    spacing = 11.0 / max(count, 1)

    for i, item in enumerate(items):
        x = 1.0 + i * spacing

        _add_textbox(
            slide,
            left=Inches(x), top=Inches(3.0),
            width=Inches(spacing - 0.3), height=Inches(0.6),
            text=item.year,
            font_size=22, bold=True, alignment=PP_ALIGN.CENTER,
        )

        _add_textbox(
            slide,
            left=Inches(x), top=Inches(3.8),
            width=Inches(spacing - 0.3), height=Inches(2.0),
            text=item.event,
            font_size=14, color=LIGHT_GRAY, alignment=PP_ALIGN.CENTER,
        )


def _build_comparison(slide, content: TemplateSlideContent, bg_color: RGBColor):
    """Side-by-side comparison."""
    _set_slide_background(slide, bg_color)

    _add_textbox(
        slide,
        left=Inches(0.8), top=Inches(0.6),
        width=Inches(11.5), height=Inches(1.0),
        text=content.heading,
        font_size=36, bold=True, alignment=PP_ALIGN.CENTER,
    )

    comp = content.comparison
    if not comp:
        return

    for i, side in enumerate([comp.left, comp.right]):
        x = Inches(0.8 + i * 6.2)

        _add_textbox(
            slide,
            left=x, top=Inches(2.2),
            width=Inches(5.5), height=Inches(0.8),
            text=side.title,
            font_size=28, bold=True, alignment=PP_ALIGN.CENTER,
        )

        if side.bullets:
            _add_bullet_list(
                slide,
                left=x, top=Inches(3.3),
                width=Inches(5.5), height=Inches(3.5),
                items=side.bullets, font_size=16,
            )


def _build_closing(slide, content: TemplateSlideContent, bg_color: RGBColor):
    """Thank you / closing slide."""
    _set_slide_background(slide, bg_color)

    _add_textbox(
        slide,
        left=Inches(1.5), top=Inches(2.5),
        width=Inches(10.3), height=Inches(1.8),
        text=content.heading,
        font_size=56, bold=True, alignment=PP_ALIGN.CENTER,
    )

    if content.subheading:
        _add_textbox(
            slide,
            left=Inches(2.5), top=Inches(4.8),
            width=Inches(8.3), height=Inches(0.8),
            text=content.subheading,
            font_size=20, color=LIGHT_GRAY, alignment=PP_ALIGN.CENTER,
        )


# ══════════════════════════════════════════════════════════
#  LAYOUT DISPATCH TABLE
# ══════════════════════════════════════════════════════════

LAYOUT_BUILDERS: dict[str, Callable] = {
    "hero_center":     _build_hero_center,
    "hero_split":      _build_hero_split,
    "content_bullets": _build_content_bullets,
    "two_column":      _build_two_column,
    "three_column":    _build_three_column,
    "image_full":      _build_image_full,
    "quote":           _build_quote,
    "stats_grid":      _build_stats_grid,
    "timeline":        _build_timeline,
    "comparison":      _build_comparison,
    "closing":         _build_closing,
}


# ══════════════════════════════════════════════════════════
#  MAIN BUILD FUNCTION
# ══════════════════════════════════════════════════════════

async def build_pptx_async(presentation: Presentation) -> bytes:
    """
    Build a .pptx file from a Presentation schema.
    Supports both template-mode and code-mode slides.

    Returns:
        Raw bytes of the PowerPoint file.
    """
    from app.services.render_engine import render_engine, initialize_render_engine
    
    await initialize_render_engine()
    
    prs = PptxPresentation()
    prs.slide_width = SLIDE_W
    prs.slide_height = SLIDE_H

    blank_layout = prs.slide_layouts[6]

    for i, slide_data in enumerate(presentation.slides):
        heading = _get_slide_heading(slide_data)
        logger.info(
            f"Building slide {i + 1}: mode={slide_data.mode}, "
            f"heading='{heading[:40]}...'"
        )

        slide = prs.slides.add_slide(blank_layout)

        if slide_data.mode == "code" and slide_data.code_content:
            await _build_code_slide(slide, slide_data, presentation.theme)
        else:
            await _build_template_slide(slide, slide_data)

    buf = io.BytesIO()
    prs.save(buf)
    buf.seek(0)

    logger.info(
        f"PPTX built successfully: {len(presentation.slides)} slides, "
        f"{len(buf.getvalue())} bytes"
    )
    return buf.getvalue()


def _get_slide_heading(slide_data: Slide) -> str:
    """Extract heading from either template or code slide."""
    if slide_data.mode == "code" and slide_data.code_content:
        return slide_data.code_content.metadata.heading if slide_data.code_content.metadata else ""
    if slide_data.content:
        return slide_data.content.heading or ""
    return ""


async def _build_code_slide(slide, slide_data: Slide, theme: str):
    """Build a code-mode slide by rendering HTML to PNG."""
    code_content = slide_data.code_content
    if not code_content:
        return

    try:
        from app.services.render_engine import render_slide_to_png
        png_bytes = await render_slide_to_png(
            code_content.html,
            code_content.css,
            theme
        )

        image_stream = io.BytesIO(png_bytes)
        slide.shapes.add_picture(
            image_stream,
            Emu(0), Emu(0),
            width=SLIDE_W,
            height=SLIDE_H,
        )

        if code_content.metadata and code_content.metadata.speaker_notes:
            _add_speaker_notes(slide, code_content.metadata.speaker_notes)

    except Exception as e:
        logger.error(f"Failed to render code slide: {e}")
        _set_slide_background(slide, DARK_BG)
        _add_textbox(
            slide,
            left=Inches(1), top=Inches(3),
            width=Inches(11), height=Inches(1),
            text=f"[Code slide render failed: {str(e)[:50]}]",
            font_size=18, color=LIGHT_GRAY,
        )


async def _build_template_slide(slide, slide_data: Slide):
    """Build a template-mode slide."""
    bg_color = _parse_gradient_color(slide_data.gradient or "")

    builder = LAYOUT_BUILDERS.get(slide_data.layout, _build_content_bullets)
    builder(slide, slide_data.content, bg_color)

    if slide_data.content and slide_data.content.speaker_notes:
        _add_speaker_notes(slide, slide_data.content.speaker_notes)


def build_pptx(presentation: Presentation) -> bytes:
    """
    Synchronous wrapper for build_pptx_async.
    For backwards compatibility.
    """
    import asyncio
    try:
        loop = asyncio.get_event_loop()
        if loop.is_running():
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)
            return loop.run_until_complete(build_pptx_async(presentation))
        else:
            return loop.run_until_complete(build_pptx_async(presentation))
    except RuntimeError:
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        try:
            return loop.run_until_complete(build_pptx_async(presentation))
        finally:
            loop.close()
