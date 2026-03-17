# backend/app/services/export_service.py
"""
Extended Export Service - Handles PDF, HTML Bundle, and Image Pack exports.
"""

import io
import json
import logging
import zipfile
import base64
from typing import Optional
from datetime import datetime, timedelta

from app.schemas import Presentation, Slide
from app.services.render_engine import render_engine, initialize_render_engine

logger = logging.getLogger(__name__)

SLIDE_WIDTH = 1280
SLIDE_HEIGHT = 720


async def export_to_pdf(presentation: Presentation, quality: str = "high") -> bytes:
    """
    Export presentation to PDF using Playwright.
    
    Args:
        presentation: The presentation to export
        quality: Quality level (low, medium, high)
        
    Returns:
        PDF file bytes
    """
    await initialize_render_engine()
    
    scale = {"low": 1, "medium": 1.5, "high": 2}.get(quality, 2)
    
    pdf_pages = []
    
    for i, slide_data in enumerate(presentation.slides):
        logger.info(f"Rendering slide {i + 1} for PDF export")
        
        png_bytes = await _render_slide_to_image(slide_data, presentation.theme, scale)
        
        from PIL import Image
        img = Image.open(io.BytesIO(png_bytes))
        
        if img.mode == 'RGBA':
            img = img.convert('RGB')
        
        page_buffer = io.BytesIO()
        img.save(page_buffer, format='JPEG', quality=95 if quality == "high" else 85)
        pdf_pages.append(page_buffer.getvalue())
    
    pdf_bytes = _merge_to_pdf(pdf_pages)
    
    logger.info(f"PDF export complete: {len(pdf_bytes)} bytes, {len(pdf_pages)} pages")
    return pdf_bytes


async def export_to_html_bundle(
    presentation: Presentation,
    include_animations: bool = True,
    navigation: str = "keyboard"
) -> bytes:
    """
    Export presentation as a self-contained HTML bundle.
    
    Args:
        presentation: The presentation to export
        include_animations: Whether to include CSS animations
        navigation: Navigation mode (keyboard, click, auto)
        
    Returns:
        HTML file bytes
    """
    slides_html = []
    
    for i, slide_data in enumerate(presentation.slides):
        slide_html = await _get_slide_html(slide_data, presentation.theme)
        slides_html.append(slide_html)
    
    html_content = _build_html_bundle(
        title=presentation.title,
        slides=slides_html,
        theme=presentation.theme,
        include_animations=include_animations,
        navigation=navigation
    )
    
    logger.info(f"HTML bundle export complete: {len(html_content)} bytes, {len(slides_html)} slides")
    return html_content.encode('utf-8')


async def export_to_image_pack(
    presentation: Presentation,
    quality: str = "high",
    format: str = "png"
) -> bytes:
    """
    Export presentation as a ZIP of images.
    
    Args:
        presentation: The presentation to export
        quality: Quality level (low, medium, high)
        format: Image format (png, jpg)
        
    Returns:
        ZIP file bytes containing images and metadata
    """
    await initialize_render_engine()
    
    scale = {"low": 1, "medium": 1.5, "high": 2}.get(quality, 2)
    
    buffer = io.BytesIO()
    
    with zipfile.ZipFile(buffer, 'w', zipfile.ZIP_DEFLATED) as zf:
        metadata = {
            "title": presentation.title,
            "theme": presentation.theme,
            "slide_count": len(presentation.slides),
            "exported_at": datetime.utcnow().isoformat(),
            "slides": []
        }
        
        for i, slide_data in enumerate(presentation.slides):
            logger.info(f"Rendering slide {i + 1} for image pack export")
            
            png_bytes = await _render_slide_to_image(slide_data, presentation.theme, scale)
            
            filename = f"slide_{i+1:02d}.png"
            zf.writestr(filename, png_bytes)
            
            heading = _get_slide_heading(slide_data)
            metadata["slides"].append({
                "index": i,
                "filename": filename,
                "heading": heading
            })
        
        zf.writestr("metadata.json", json.dumps(metadata, indent=2))
    
    buffer.seek(0)
    logger.info(f"Image pack export complete: {buffer.tell()} bytes")
    return buffer.getvalue()


async def _render_slide_to_image(slide_data: Slide, theme: str, scale: int = 2) -> bytes:
    """Render a slide to PNG image bytes."""
    if slide_data.mode == "code" and slide_data.code_content:
        html = slide_data.code_content.html
        css = slide_data.code_content.css
    else:
        html, css = _template_slide_to_html(slide_data, theme)
    
    return await render_engine.render_html_to_png(html, css, theme)


def _get_slide_heading(slide_data: Slide) -> str:
    """Extract heading from slide data."""
    if slide_data.mode == "code" and slide_data.code_content:
        if slide_data.code_content.metadata:
            return slide_data.code_content.metadata.heading or "Slide"
    if slide_data.content:
        return slide_data.content.heading or "Slide"
    return "Untitled Slide"


async def _get_slide_html(slide_data: Slide, theme: str) -> str:
    """Get HTML content for a slide."""
    if slide_data.mode == "code" and slide_data.code_content:
        return slide_data.code_content.html
    else:
        html, _ = _template_slide_to_html(slide_data, theme)
        return html


def _template_slide_to_html(slide_data: Slide, theme: str) -> tuple[str, str]:
    """Convert template slide to HTML/CSS."""
    content = slide_data.content
    if not content:
        return "<div class='slide'></div>", ""
    
    heading = content.heading or "Slide"
    subheading = content.subheading or ""
    bullets = content.bullets or []
    
    tokens = _get_theme_tokens(theme)
    
    gradient = _get_gradient_from_string(slide_data.gradient or "")
    
    html = f"""
    <div class="slide">
        <div class="slide-content">
            <h1>{heading}</h1>
            {f'<p class="subheading">{subheading}</p>' if subheading else ''}
            {''.join(f'<li>{b}</li>' for b in bullets) if bullets else ''}
        </div>
    </div>
    """
    
    css = f"""
    .slide {{
        width: {SLIDE_WIDTH}px;
        height: {SLIDE_HEIGHT}px;
        background: linear-gradient(135deg, {gradient[0]}, {gradient[1]});
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: {tokens['font_body']};
        color: {tokens['text_primary']};
    }}
    .slide-content {{
        text-align: center;
        max-width: 80%;
    }}
    h1 {{
        font-size: 64px;
        font-weight: 800;
        margin-bottom: 20px;
    }}
    .subheading {{
        font-size: 28px;
        opacity: 0.8;
        margin-bottom: 40px;
    }}
    li {{
        font-size: 24px;
        margin: 15px 0;
        list-style: none;
    }}
    li:before {{
        content: "▸ ";
        opacity: 0.6;
    }}
    """
    
    return html, css


def _get_theme_tokens(theme: str) -> dict:
    """Get design tokens for a theme."""
    tokens = {
        "midnight": {
            "bg_primary": "#0f0f1a",
            "text_primary": "#ffffff",
            "font_body": "'Inter', sans-serif",
        },
        "arctic": {
            "bg_primary": "#f8fafc",
            "text_primary": "#0f172a",
            "font_body": "'Inter', sans-serif",
        },
        "noir": {
            "bg_primary": "#000000",
            "text_primary": "#ffffff",
            "font_body": "'Inter', sans-serif",
        },
        "ember": {
            "bg_primary": "#1a0a0a",
            "text_primary": "#fff5f0",
            "font_body": "'Inter', sans-serif",
        },
        "forest": {
            "bg_primary": "#0a1a0f",
            "text_primary": "#f0fdf4",
            "font_body": "'Inter', sans-serif",
        },
    }
    return tokens.get(theme, tokens["midnight"])


def _get_gradient_from_string(gradient_str: str) -> tuple[str, str]:
    """Extract colors from gradient string."""
    colors = {
        "indigo": ("#6366f1", "#7c3aed"),
        "purple": ("#7c3aed", "#a855f7"),
        "blue": ("#2563eb", "#06b6d4"),
        "cyan": ("#06b6d4", "#22d3ee"),
        "violet": ("#8b5cf6", "#d946ef"),
        "fuchsia": ("#d946ef", "#f472b6"),
        "rose": ("#e11d48", "#fb7185"),
        "orange": ("#ea580c", "#fb923c"),
        "emerald": ("#059669", "#14b8a6"),
        "teal": ("#0d9488", "#2dd4bf"),
        "amber": ("#d97706", "#f59e0b"),
        "red": ("#dc2626", "#f87171"),
        "sky": ("#0284c7", "#38bdf8"),
        "pink": ("#db2777", "#f472b6"),
        "slate": ("#334155", "#475569"),
        "lime": ("#65a30d", "#84cc16"),
        "green": ("#16a34a", "#22c55e"),
    }
    
    for name, color_pair in colors.items():
        if name in gradient_str:
            return color_pair
    
    return ("#6366f1", "#7c3aed")


def _merge_to_pdf(pages: list[bytes]) -> bytes:
    """Merge JPEG images into a PDF."""
    from PIL import Image
    import tempfile
    import os
    
    temp_files = []
    
    try:
        images = []
        for i, page_data in enumerate(pages):
            img = Image.open(io.BytesIO(page_data))
            if img.mode == 'RGBA':
                img = img.convert('RGB')
            
            temp_fd, temp_path = tempfile.mkstemp(suffix='.jpg')
            os.close(temp_fd)
            img.save(temp_path, 'JPEG', quality=95)
            temp_files.append(temp_path)
            images.append(Image.open(temp_path))
        
        if not images:
            return b""
        
        output = io.BytesIO()
        images[0].save(
            output,
            format='PDF',
            save_all=True,
            append_images=images[1:]
        )
        
        return output.getvalue()
    
    finally:
        for temp_path in temp_files:
            try:
                os.remove(temp_path)
            except:
                pass


def _build_html_bundle(
    title: str,
    slides: list[str],
    theme: str,
    include_animations: bool,
    navigation: str
) -> str:
    """Build the HTML bundle content."""
    
    tokens = _get_theme_tokens(theme)
    
    slides_json = json.dumps(slides)
    
    nav_script = ""
    if navigation == "keyboard":
        nav_script = """
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight' || e.key === ' ') {
                e.preventDefault();
                nextSlide();
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                prevSlide();
            } else if (e.key === 'f') {
                toggleFullscreen();
            }
        });
        """
    elif navigation == "click":
        nav_script = """
        document.addEventListener('click', (e) => {
            if (e.clientX > window.innerWidth / 2) {
                nextSlide();
            } else {
                prevSlide();
            }
        });
        """
    
    animation_css = ""
    if include_animations:
        animation_css = """
        .slide { animation: fadeIn 0.5s ease; }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        """
    
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{title}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <style>
        * {{ margin: 0; padding: 0; box-sizing: border-box; }}
        
        :root {{
            --bg-primary: {tokens['bg_primary']};
            --text-primary: {tokens['text_primary']};
        }}
        
        html, body {{
            width: 100%;
            height: 100%;
            overflow: hidden;
            font-family: {tokens['font_body']};
            background: var(--bg-primary);
            color: var(--text-primary);
        }}
        
        #presentation {{
            width: 100%;
            height: 100%;
            position: relative;
        }}
        
        .slide {{
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
        }}
        
        .slide.hidden {{
            display: none;
        }}
        
        {animation_css}
        
        .nav-controls {{
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            display: flex;
            gap: 10px;
            z-index: 1000;
            opacity: 0;
            transition: opacity 0.3s;
        }}
        
        body:hover .nav-controls {{
            opacity: 1;
        }}
        
        .nav-btn {{
            padding: 10px 20px;
            background: rgba(255,255,255,0.1);
            border: 1px solid rgba(255,255,255,0.2);
            color: white;
            border-radius: 8px;
            cursor: pointer;
            font-family: inherit;
        }}
        
        .nav-btn:hover {{
            background: rgba(255,255,255,0.2);
        }}
        
        .slide-counter {{
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 8px 16px;
            background: rgba(0,0,0,0.5);
            border-radius: 20px;
            font-size: 14px;
        }}
        
        .fullscreen-hint {{
            position: fixed;
            bottom: 20px;
            right: 20px;
            font-size: 12px;
            opacity: 0.5;
        }}
    </style>
</head>
<body>
    <div id="presentation"></div>
    
    <div class="nav-controls">
        <button class="nav-btn" onclick="prevSlide()">← Previous</button>
        <button class="nav-btn" onclick="nextSlide()">Next →</button>
    </div>
    
    <div class="slide-counter">
        <span id="current">1</span> / <span id="total">{len(slides)}</span>
    </div>
    
    <div class="fullscreen-hint">Press F for fullscreen</div>
    
    <script>
        const slides = {slides_json};
        let currentIndex = 0;
        
        function renderSlide(index) {{
            const container = document.getElementById('presentation');
            container.innerHTML = slides[index];
            document.getElementById('current').textContent = index + 1;
        }}
        
        function nextSlide() {{
            if (currentIndex < slides.length - 1) {{
                currentIndex++;
                renderSlide(currentIndex);
            }}
        }}
        
        function prevSlide() {{
            if (currentIndex > 0) {{
                currentIndex--;
                renderSlide(currentIndex);
            }}
        }}
        
        function toggleFullscreen() {{
            if (!document.fullscreenElement) {{
                document.documentElement.requestFullscreen();
            }} else {{
                document.exitFullscreen();
            }}
        }}
        
        {nav_script}
        
        renderSlide(0);
    </script>
</body>
</html>"""
    
    return html
