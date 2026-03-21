"""
OG Image Generation Service
Generates Open Graph preview images for shared presentations.
Uses Playwright to render HTML templates.
"""

import os
import logging
from typing import Optional
from pathlib import Path

logger = logging.getLogger(__name__)

# Try to import Playwright
try:
    from playwright.async_api import async_playwright
    PLAYWRIGHT_AVAILABLE = True
except ImportError:
    PLAYWRIGHT_AVAILABLE = False


class OGImageService:
    """
    Service for generating Open Graph (social sharing) images.
    Renders HTML templates to PNG using Playwright.
    """
    
    def __init__(self):
        self.width = 1200
        self.height = 630
        self.output_dir = Path(__file__).parent.parent.parent / "data" / "og_images"
        self.output_dir.mkdir(parents=True, exist_ok=True)
        
        logger.info("OGImageService initialized")
    
    async def generate_og_image(
        self,
        deck_id: str,
        title: str,
        card_count: int = 0,
        theme: str = "midnight"
    ) -> Optional[str]:
        """
        Generate an OG image for a deck.
        Returns the URL/path to the generated image.
        """
        if not PLAYWRIGHT_AVAILABLE:
            logger.warning("Playwright not available, cannot generate OG image")
            return None
        
        html = self._build_og_html(title, card_count, theme)
        output_path = self.output_dir / f"{deck_id}.png"
        
        try:
            async with async_playwright() as p:
                browser = await p.chromium.launch()
                page = await browser.new_page(
                    viewport={"width": self.width, "height": self.height}
                )
                await page.set_content(html)
                await page.wait_for_load_state("networkidle")
                
                await page.screenshot(
                    path=str(output_path),
                    type="png",
                    full_page=False
                )
                
                await browser.close()
            
            logger.info(f"Generated OG image for deck {deck_id}")
            return str(output_path)
        
        except Exception as e:
            logger.error(f"Failed to generate OG image: {e}")
            return None
    
    async def generate_og_image_bytes(
        self,
        title: str,
        card_count: int = 0,
        theme: str = "midnight"
    ) -> Optional[bytes]:
        """
        Generate an OG image and return as bytes.
        Useful for uploading to S3/R2.
        """
        if not PLAYWRIGHT_AVAILABLE:
            logger.warning("Playwright not available, cannot generate OG image")
            return None
        
        html = self._build_og_html(title, card_count, theme)
        
        try:
            async with async_playwright() as p:
                browser = await p.chromium.launch()
                page = await browser.new_page(
                    viewport={"width": self.width, "height": self.height}
                )
                await page.set_content(html)
                await page.wait_for_load_state("networkidle")
                
                screenshot = await page.screenshot(type="png", full_page=False)
                
                await browser.close()
            
            return screenshot
        
        except Exception as e:
            logger.error(f"Failed to generate OG image bytes: {e}")
            return None
    
    def _build_og_html(self, title: str, card_count: int, theme: str) -> str:
        """Build the HTML for OG image generation."""
        
        themes = {
            "midnight": {
                "gradient": "linear-gradient(135deg, #0f0f1a 0%, #1a1a3e 100%)",
                "text_color": "#ffffff",
                "accent_color": "#6366f1"
            },
            "obsidian": {
                "gradient": "linear-gradient(135deg, #0c0c0c 0%, #1c1c1c 100%)",
                "text_color": "#ffffff",
                "accent_color": "#e11d48"
            },
            "arctic": {
                "gradient": "linear-gradient(135deg, #f0f4f8 0%, #e8ecf0 100%)",
                "text_color": "#0f172a",
                "accent_color": "#2563eb"
            }
        }
        
        t = themes.get(theme, themes["midnight"])
        
        # Truncate title if too long
        display_title = title[:80] + "..." if len(title) > 80 else title
        
        html = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet">
            <style>
                * {{
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                }}
                body {{
                    width: {self.width}px;
                    height: {self.height}px;
                    background: {t['gradient']};
                    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 60px;
                    overflow: hidden;
                }}
                .container {{
                    text-align: center;
                    max-width: 1000px;
                }}
                h1 {{
                    font-size: 72px;
                    font-weight: 800;
                    color: {t['text_color']};
                    line-height: 1.1;
                    margin-bottom: 24px;
                    letter-spacing: -0.02em;
                }}
                .meta {{
                    font-size: 28px;
                    color: rgba({'255,255,255' if t['text_color'] == '#ffffff' else '15,23,42'}, 0.6);
                    font-weight: 500;
                }}
                .accent {{
                    width: 80px;
                    height: 6px;
                    background: {t['accent_color']};
                    border-radius: 3px;
                    margin-bottom: 40px;
                }}
                .brand {{
                    position: absolute;
                    bottom: 30px;
                    right: 40px;
                    font-size: 20px;
                    color: rgba({'255,255,255' if t['text_color'] == '#ffffff' else '15,23,42'}, 0.4);
                    font-weight: 500;
                }}
                .decorative {{
                    position: absolute;
                    opacity: 0.05;
                }}
                .decorative-1 {{
                    width: 400px;
                    height: 400px;
                    border-radius: 50%;
                    border: 40px solid {t['text_color']};
                    top: -100px;
                    left: -100px;
                }}
                .decorative-2 {{
                    width: 300px;
                    height: 300px;
                    border-radius: 50%;
                    border: 30px solid {t['accent_color']};
                    bottom: -80px;
                    right: -80px;
                }}
            </style>
        </head>
        <body>
            <div class="decorative decorative-1"></div>
            <div class="decorative decorative-2"></div>
            <div class="container">
                <div class="accent"></div>
                <h1>{self._escape_html(display_title)}</h1>
                <div class="meta">{card_count} cards</div>
            </div>
            <div class="brand">Made with DeckForge</div>
        </body>
        </html>
        """
        
        return html
    
    def _escape_html(self, text: str) -> str:
        """Escape HTML special characters."""
        return (
            text.replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace('"', "&quot;")
            .replace("'", "&#39;")
        )
    
    async def upload_to_storage(self, deck_id: str, image_bytes: bytes) -> Optional[str]:
        """
        Upload OG image to storage (S3/R2/local).
        Override this method to implement actual storage.
        """
        # Default: save locally
        output_path = self.output_dir / f"{deck_id}.png"
        try:
            with open(output_path, "wb") as f:
                f.write(image_bytes)
            return str(output_path)
        except Exception as e:
            logger.error(f"Failed to save OG image: {e}")
            return None


# Singleton instance
og_image_service = OGImageService()
