# backend/app/services/render_engine.py
"""
Playwright Rendering Engine - Renders HTML/CSS slides to PNG images.
Used for exporting code-mode slides to PPTX.
"""

import asyncio
import io
import logging
import platform
from typing import Optional

if platform.system() == "Windows":
    asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())

from playwright.async_api import async_playwright, Page, BrowserContext

logger = logging.getLogger(__name__)

SLIDE_WIDTH = 1280
SLIDE_HEIGHT = 720
SCALE = 2
FONT_INTER = "'Inter', sans-serif"


class RenderEngine:
    def __init__(self):
        self._playwright = None
        self._browser = None
        self._context = None

    async def initialize(self):
        """Initialize Playwright and browser."""
        if self._browser:
            return
        
        logger.info("Initializing Playwright render engine...")
        if not _supports_subprocess_playwright():
            logger.warning(
                "Render engine disabled: current event loop does not support subprocesses for Playwright on Windows."
            )
            return
        try:
            self._playwright = await async_playwright().start()
            self._browser = await self._playwright.chromium.launch(
                headless=True,
                args=['--disable-dev-shm-usage', '--no-sandbox']
            )
            self._context = await self._browser.new_context(
                viewport={'width': SLIDE_WIDTH, 'height': SLIDE_HEIGHT},
                device_scale_factor=SCALE,
            )
            logger.info("Playwright render engine ready")
        except Exception as e:
            logger.warning(f"Playwright initialization failed: {e}")
            self._playwright = None
            self._browser = None
            self._context = None

    async def close(self):
        """Close Playwright resources."""
        if self._context:
            await self._context.close()
        if self._browser:
            await self._browser.close()
        if self._playwright:
            await self._playwright.stop()
        self._browser = None
        self._context = None
        self._playwright = None
        logger.info("Playwright render engine closed")

    async def render_html_to_png(
        self,
        html: str,
        css: str,
        theme: str = "midnight"
    ) -> bytes:
        """
        Render HTML/CSS to a PNG image.
        
        Args:
            html: The HTML content
            css: The CSS styles
            theme: Theme name for design tokens
            
        Returns:
            PNG image bytes
        """
        if not self._browser:
            try:
                await self.initialize()
            except Exception as e:
                logger.warning(f"Failed to initialize render engine: {e}")
                raise RuntimeError("Rendering not available - browser pool initialization failed")

        if not self._context:
            raise RuntimeError("Rendering not available - browser context not initialized")

        tokens = _get_theme_tokens(theme)
        
        full_html = f"""<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        * {{ margin: 0; padding: 0; box-sizing: border-box; }}
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        body {{
            font-family: {tokens['font_body']};
            background: {tokens['bg_primary']};
            color: {tokens['text_primary']};
            width: {SLIDE_WIDTH}px;
            height: {SLIDE_HEIGHT}px;
            overflow: hidden;
        }}
        .slide {{
            width: 100%;
            height: 100%;
            position: relative;
        }}
        {css}
    </style>
</head>
<body>
    <div class="slide">{html}</div>
</body>
</html>"""

        page = await self._context.new_page()
        try:
            await page.set_content(full_html, wait_until='networkidle')
            await asyncio.sleep(0.5)
            
            screenshot_bytes = await page.screenshot(
                type='png',
                full_page=False,
            )
            
            return screenshot_bytes
        finally:
            await page.close()


def _get_theme_tokens(theme: str) -> dict:
    """Get design tokens for a theme."""
    tokens = {
        "midnight": {
            "bg_primary": "#0f0f1a",
            "text_primary": "#ffffff",
            "accent": "#6366f1",
            "font_body": FONT_INTER,
        },
        "arctic": {
            "bg_primary": "#f8fafc",
            "text_primary": "#0f172a",
            "accent": "#2563eb",
            "font_body": FONT_INTER,
        },
        "noir": {
            "bg_primary": "#000000",
            "text_primary": "#ffffff",
            "accent": "#ffffff",
            "font_body": FONT_INTER,
        },
        "ember": {
            "bg_primary": "#1a0a0a",
            "text_primary": "#fff5f0",
            "accent": "#ff6b35",
            "font_body": FONT_INTER,
        },
        "forest": {
            "bg_primary": "#0a1a0f",
            "text_primary": "#f0fdf4",
            "accent": "#22c55e",
            "font_body": FONT_INTER,
        },
    }
    return tokens.get(theme, tokens["midnight"])


def _supports_subprocess_playwright() -> bool:
    """Check if current event loop can launch subprocesses needed by Playwright."""
    if platform.system() != "Windows":
        return True
    try:
        loop = asyncio.get_running_loop()
    except RuntimeError:
        return False
    return "selector" not in loop.__class__.__name__.lower()


render_engine = RenderEngine()


async def render_slide_to_png(
    html: str,
    css: str,
    theme: str = "midnight"
) -> bytes:
    """
    Convenience function to render a slide to PNG.
    """
    return await render_engine.render_html_to_png(html, css, theme)


async def initialize_render_engine():
    """Initialize the render engine on startup."""
    await render_engine.initialize()


async def close_render_engine():
    """Close the render engine on shutdown."""
    await render_engine.close()
