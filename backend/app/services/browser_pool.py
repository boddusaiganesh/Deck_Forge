# backend/app/services/browser_pool.py
"""
Browser Pool Service
Manages a pool of Playwright browser instances for concurrent rendering.
"""

import asyncio
import logging
import platform
from contextlib import asynccontextmanager

logger = logging.getLogger(__name__)

SLIDE_WIDTH = 1280
SLIDE_HEIGHT = 720
SCALE = 2
FONT_INTER = "'Inter', sans-serif"

if platform.system() == "Windows":
    asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())

from playwright.async_api import async_playwright, Browser


class BrowserPool:
    """
    A pool of browser contexts for concurrent slide rendering.
    """
    
    def __init__(self, pool_size: int = 3):
        self.pool_size = pool_size
        self._playwright = None
        self._browsers: list[Browser] = []
        self._available_contexts: asyncio.Queue = asyncio.Queue()
        self._lock = asyncio.Lock()
        self._initialized = False
    
    async def initialize(self):
        """Initialize the browser pool."""
        if self._initialized:
            return
        
        async with self._lock:
            if self._initialized:
                return
            
            logger.info(f"Initializing browser pool with {self.pool_size} browsers...")

            if not _supports_subprocess_playwright():
                logger.warning(
                    "Browser pool disabled: current event loop does not support subprocesses for Playwright on Windows. "
                    "Start without reload or use an event loop policy that supports subprocesses."
                )
                return
            
            try:
                self._playwright = await async_playwright().start()
            except Exception as e:
                logger.warning(f"Failed to start playwright: {e}")
                self._playwright = None
                return
            
            for i in range(self.pool_size):
                try:
                    browser = await self._playwright.chromium.launch(
                        headless=True,
                        args=[
                            '--disable-dev-shm-usage',
                            '--no-sandbox',
                            '--disable-setuid-sandbox',
                            '--disable-web-security',
                        ]
                    )
                    self._browsers.append(browser)
                    
                    for _ in range(2):
                        context = await browser.new_context(
                            viewport={'width': SLIDE_WIDTH, 'height': SLIDE_HEIGHT},
                            device_scale_factor=SCALE,
                        )
                        await self._available_contexts.put(context)
                except Exception as e:
                    logger.warning(f"Failed to launch browser {i}: {e}")
                    continue
            
            if not self._browsers:
                logger.warning("No browsers available in pool - rendering features will be disabled")
                if self._playwright:
                    try:
                        await self._playwright.stop()
                    except Exception:
                        pass
                self._playwright = None
                return
            
            self._initialized = True
            logger.info(f"Browser pool ready: {len(self._browsers)} browsers")

    def is_ready(self) -> bool:
        """Return whether browser pool is initialized and usable."""
        return self._initialized and bool(self._browsers)
    
    @asynccontextmanager
    async def acquire_context(self):
        """Acquire a browser context from the pool."""
        if not self._initialized or not self._browsers:
            raise RuntimeError("Browser pool not available")
        
        context = await self._available_contexts.get()
        
        try:
            yield context
        finally:
            await self._available_contexts.put(context)
    
    async def render_slide(
        self,
        html: str,
        css: str,
        theme: str = "midnight"
    ) -> bytes:
        """
        Render a slide to PNG using a pooled browser context.
        """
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
        
        async with self.acquire_context() as context:
            page = await context.new_page()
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
    
    async def render_slides_parallel(
        self,
        slides: list[tuple[str, str, str]],
        max_concurrent: int = 4
    ) -> list[bytes]:
        """
        Render multiple slides in parallel.
        
        Args:
            slides: List of (html, css, theme) tuples
            max_concurrent: Maximum concurrent renders
            
        Returns:
            List of PNG bytes in same order
        """
        semaphore = asyncio.Semaphore(max_concurrent)
        
        async def render_with_limit(html: str, css: str, theme: str) -> bytes:
            async with semaphore:
                return await self.render_slide(html, css, theme)
        
        tasks = [
            render_with_limit(html, css, theme)
            for html, css, theme in slides
        ]
        
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        rendered = []
        for i, result in enumerate(results):
            if isinstance(result, Exception):
                logger.error(f"Failed to render slide {i}: {result}")
                rendered.append(b"")
            else:
                rendered.append(result)
        
        return rendered
    
    async def close(self):
        """Close all browser resources."""
        if not self._initialized:
            return
        
        logger.info("Closing browser pool...")
        
        while not self._available_contexts.empty():
            try:
                self._available_contexts.get_nowait()
            except asyncio.QueueEmpty:
                break
        
        for browser in self._browsers:
            try:
                await browser.close()
            except Exception:
                pass
        
        if self._playwright:
            await self._playwright.stop()
        
        self._browsers.clear()
        self._initialized = False
        
        logger.info("Browser pool closed")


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


browser_pool = BrowserPool(pool_size=3)


async def initialize_browser_pool():
    """Initialize the global browser pool."""
    await browser_pool.initialize()


async def close_browser_pool():
    """Close the global browser pool."""
    await browser_pool.close()


def is_browser_pool_ready() -> bool:
    """Expose browser pool readiness to callers."""
    return browser_pool.is_ready()


async def render_slide_pooled(
    html: str,
    css: str,
    theme: str = "midnight"
) -> bytes:
    """Render a slide using the pooled browser."""
    return await browser_pool.render_slide(html, css, theme)


async def render_slides_parallel_pooled(
    slides: list[tuple[str, str, str]],
    max_concurrent: int = 4
) -> list[bytes]:
    """Render multiple slides in parallel using the pool."""
    return await browser_pool.render_slides_parallel(slides, max_concurrent)
