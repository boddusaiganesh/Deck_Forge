# backend/app/services/import_service.py
"""
Import Service - Handles importing presentations from PPTX, PDF, URL, and text.
"""

import io
import logging
from typing import Optional, List, Dict, Any
from uuid import uuid4

logger = logging.getLogger(__name__)


async def import_pptx(file_bytes: bytes, user_id: str) -> Dict[str, Any]:
    """
    Import a PowerPoint file and convert to DeckForge format.
    
    Args:
        file_bytes: The PPTX file content
        user_id: ID of the user importing the file
        
    Returns:
        DeckForge presentation dictionary
    """
    from pptx import Presentation as PptxPresentation
    
    pptx = PptxPresentation(io.BytesIO(file_bytes))
    
    cards = []
    
    for i, slide in enumerate(pptx.slides):
        blocks = []
        
        # Process shapes on the slide
        for shape in slide.shapes:
            # Text content
            if hasattr(shape, 'text_frame') and shape.text_frame:
                text = shape.text_frame.text.strip()
                if not text:
                    continue
                    
                # Determine if it's a title or body text
                if _is_likely_title(text, shape):
                    blocks.append({
                        "id": str(uuid4()),
                        "type": "heading",
                        "content": {"text": text},
                        "style": {"alignment": "left"},
                        "order": len(blocks)
                    })
                else:
                    blocks.append({
                        "id": str(uuid4()),
                        "type": "text",
                        "content": {"html": f"<p>{text}</p>"},
                        "style": {"alignment": "left"},
                        "order": len(blocks)
                    })
            
            # Tables
            if hasattr(shape, 'has_table') and shape.has_table:
                table = shape.table
                headers = [cell.text for cell in table.rows[0].cells]
                rows = [[cell.text for cell in row.cells] for row in table.rows[1:]]
                
                blocks.append({
                    "id": str(uuid4()),
                    "type": "table",
                    "content": {"headers": headers, "rows": rows},
                    "style": {},
                    "order": len(blocks)
                })
            
            # Images
            if hasattr(shape, 'shape_type'):
                # 13 is MSO_SHAPE_TYPE.PICTURE
                if shape.shape_type == 13:
                    try:
                        image = shape.image
                        image_bytes = image.blob
                        
                        blocks.append({
                            "id": str(uuid4()),
                            "type": "image",
                            "content": {
                                "url": f"data:{image.content_type};base64,{base64.b64encode(image_bytes).decode()}",
                                "alt": f"Slide {i+1} image"
                            },
                            "style": {},
                            "order": len(blocks)
                        })
                    except Exception as e:
                        logger.warning(f"Failed to extract image from slide {i}: {e}")
        
        # Determine layout based on blocks
        layout = _infer_layout(blocks)
        
        cards.append({
            "id": str(uuid4()),
            "order": i,
            "layout": layout,
            "background": {
                "type": "solid",
                "value": "#0a0a0f"
            },
            "blocks": blocks,
            "speaker_notes": "",
            "transition": {"type": "fade", "duration": 300},
            "metadata": {"imported": True}
        })
    
    return {
        "title": f"Imported Presentation",
        "theme": {
            "id": "midnight",
            "name": "Midnight",
            "colors": {
                "background": "#0a0a0f",
                "primary": "#6366f1",
                "text_primary": "#ffffff"
            }
        },
        "cards": cards
    }


def _is_likely_title(text: str, shape: Any) -> bool:
    """Determine if text is likely a title based on font size and text length."""
    try:
        if hasattr(shape, 'text_frame') and shape.text_frame.paragraphs:
            first_para = shape.text_frame.paragraphs[0]
            if first_para.runs and first_para.runs[0].font.size:
                font_size = first_para.runs[0].font.size.pt
                return font_size >= 24 or len(text) < 60
    except:
        pass
    return len(text) < 50


def _infer_layout(blocks: List[Dict]) -> str:
    """Infer the best layout based on block types."""
    has_image = any(b.get('type') == 'image' for b in blocks)
    has_table = any(b.get('type') == 'table' for b in blocks)
    heading_count = sum(1 for b in blocks if b.get('type') == 'heading')
    
    if has_image and heading_count == 1:
        return "hero-image-right"
    elif has_table:
        return "two-column"
    elif len(blocks) > 4:
        return "two-column"
    return "full"


async def import_pdf(file_bytes: bytes, user_id: str) -> Dict[str, Any]:
    """
    Import a PDF file and convert to DeckForge format.
    
    Uses AI to structure text content into presentation cards.
    """
    import fitz
    
    doc = fitz.open(stream=file_bytes, filetype="pdf")
    cards = []
    
    # Collect all text and images from PDF
    all_text = ""
    all_images = []
    
    for i, page in enumerate(doc):
        text = page.get_text()
        all_text += text + "\n\n"
        
        images = page.get_images()
        for img in images:
            try:
                xref = img[0]
                base_image = doc.extract_image(xref)
                image_bytes = base_image["image"]
                all_images.append({
                    "bytes": image_bytes,
                    "ext": base_image["ext"],
                    "page": i
                })
            except Exception as e:
                logger.warning(f"Failed to extract image from PDF page {i}: {e}")
    
    # Use AI to structure the content
    try:
        from app.services.ai_engine_v2 import generate_outline_v2
        
        # Generate outline from PDF content
        outline = await generate_outline_v2(
            topic="Imported from PDF",
            num_slides=min(len(doc), 10),
            audience="general",
            style="modern"
        )
        
        # Generate cards from outline
        from app.services.generation_pipeline import GenerationPipeline
        pipeline = GenerationPipeline()
        
        config = {
            "topic": "Imported from PDF",
            "context": all_text[:3000],
            "num_cards": len(outline),
            "audience": "general",
            "style": "modern",
            "include_images": False
        }
        
        cards = []
        for i, item in enumerate(outline):
            card = await pipeline._generate_single_card(
                item=item,
                index=i,
                total=len(outline),
                previous_cards=cards,
                theme={"colors": {"background": "#0a0a0f", "primary": "#6366f1"}},
                config=config
            )
            cards.append(card)
        
        # Add extracted images to first few cards
        if all_images:
            for i, img_data in enumerate(all_images[:min(5, len(cards))]):
                if cards[i]["blocks"]:
                    base64_img = base64.b64encode(img_data["bytes"]).decode()
                    cards[i]["blocks"].insert(0, {
                        "id": str(uuid4()),
                        "type": "image",
                        "content": {
                            "url": f"data:image/{img_data['ext']};base64,{base64_img}",
                            "alt": f"PDF page {img_data['page'] + 1}"
                        },
                        "style": {},
                        "order": -1
                    })
        
        return {
            "title": "Imported PDF",
            "theme": {
                "id": "midnight",
                "name": "Midnight",
                "colors": {"background": "#0a0a0f", "primary": "#6366f1", "text_primary": "#ffffff"}
            },
            "cards": cards
        }
        
    except Exception as e:
        logger.error(f"AI-powered PDF import failed: {e}")
        
        # Fallback: simple page-by-page extraction
        for i, page in enumerate(doc):
            text = page.get_text()
            blocks = []
            
            paragraphs = [p.strip() for p in text.split('\n') if p.strip()]
            for para in paragraphs[:10]:
                if len(para) < 60:
                    blocks.append({
                        "id": str(uuid4()),
                        "type": "heading",
                        "content": {"text": para},
                        "style": {"alignment": "left"},
                        "order": len(blocks)
                    })
                else:
                    blocks.append({
                        "id": str(uuid4()),
                        "type": "text",
                        "content": {"html": f"<p>{para}</p>"},
                        "style": {"alignment": "left"},
                        "order": len(blocks)
                    })
            
            if blocks:
                cards.append({
                    "id": str(uuid4()),
                    "order": len(cards),
                    "layout": "full",
                    "background": {"type": "solid", "value": "#0a0a0f"},
                    "blocks": blocks,
                    "speaker_notes": "",
                    "transition": {"type": "fade", "duration": 300},
                    "metadata": {"imported": True, "source": "pdf"}
                })
        
        return {
            "title": "Imported PDF",
            "theme": {
                "id": "midnight",
                "name": "Midnight",
                "colors": {"background": "#0a0a0f", "primary": "#6366f1", "text_primary": "#ffffff"}
            },
            "cards": cards
        }


async def import_url(url: str, user_id: str) -> Dict[str, Any]:
    """
    Import content from a URL and convert to DeckForge format.
    
    Fetches the page and uses AI to structure it into a presentation.
    """
    import httpx
    from bs4 import BeautifulSoup
    
    async with httpx.AsyncClient() as client:
        response = await client.get(url, timeout=30)
        html = response.text
    
    soup = BeautifulSoup(html, 'html.parser')
    
    # Remove scripts and styles
    for script in soup(["script", "style"]):
        script.decompose()
    
    # Get title
    title = soup.title.string if soup.title else "Imported from URL"
    
    # Get main content
    main_content = soup.find('main') or soup.find('article') or soup.find('body')
    
    # Extract text
    text_content = main_content.get_text(separator='\n', strip=True) if main_content else ""
    
    # Use AI to structure into presentation
    from app.services.ai_engine import generate_outline
    
    try:
        outline = await generate_outline(
            topic=title,
            num_slides=8,
            audience="general",
            style="modern"
        )
        
        # Generate cards from outline
        from app.services.generation_pipeline import GenerationPipeline
        from app.config import settings
        
        pipeline = GenerationPipeline()
        
        config = {
            "topic": title,
            "context": text_content[:2000],
            "num_cards": len(outline),
            "audience": "general",
            "style": "modern",
            "include_images": True
        }
        
        cards = []
        for i, item in enumerate(outline):
            card = await pipeline._generate_single_card(
                item=item,
                index=i,
                total=len(outline),
                previous_cards=cards,
                theme={"colors": {"background": "#0a0a0f", "primary": "#6366f1"}},
                config=config
            )
            cards.append(card)
        
        return {
            "title": title,
            "theme": {
                "id": "midnight",
                "name": "Midnight",
                "colors": {"background": "#0a0a0f", "primary": "#6366f1", "text_primary": "#ffffff"}
            },
            "cards": cards
        }
        
    except Exception as e:
        logger.error(f"Failed to generate from URL: {e}")
        # Fallback: create simple text-based cards
        paragraphs = text_content.split('\n\n')[:10]
        cards = []
        
        for i, para in enumerate(paragraphs):
            cards.append({
                "id": str(uuid4()),
                "order": i,
                "layout": "full",
                "background": {"type": "solid", "value": "#0a0a0f"},
                "blocks": [{
                    "id": str(uuid4()),
                    "type": "text",
                    "content": {"html": f"<p>{para[:500]}</p>"},
                    "style": {"alignment": "left"},
                    "order": 0
                }],
                "speaker_notes": "",
                "transition": {"type": "fade", "duration": 300},
                "metadata": {"imported": True, "source": "url"}
            })
        
        return {
            "title": title,
            "theme": {
                "id": "midnight",
                "name": "Midnight",
                "colors": {"background": "#0a0a0f", "primary": "#6366f1", "text_primary": "#ffffff"}
            },
            "cards": cards
        }


async def import_text(text: str, title: str = "Untitled", user_id: str = "") -> Dict[str, Any]:
    """
    Import raw text/notes and convert to a presentation.
    
    Uses AI to structure the text into a coherent presentation.
    """
    from app.services.ai_engine import generate_outline
    
    try:
        # Generate outline from text
        outline = await generate_outline(
            topic=title,
            context=text[:2000],
            num_slides=8,
            audience="general",
            style="modern"
        )
        
        # Generate cards
        from app.services.generation_pipeline import GenerationPipeline
        pipeline = GenerationPipeline()
        
        config = {
            "topic": title,
            "context": text[:2000],
            "num_cards": len(outline),
            "audience": "general",
            "style": "modern",
            "include_images": True
        }
        
        cards = []
        for i, item in enumerate(outline):
            card = await pipeline._generate_single_card(
                item=item,
                index=i,
                total=len(outline),
                previous_cards=cards,
                theme={"colors": {"background": "#0a0a0f", "primary": "#6366f1"}},
                config=config
            )
            cards.append(card)
        
        return {
            "title": title,
            "theme": {
                "id": "midnight",
                "name": "Midnight",
                "colors": {"background": "#0a0a0f", "primary": "#6366f1", "text_primary": "#ffffff"}
            },
            "cards": cards
        }
        
    except Exception as e:
        logger.error(f"Failed to generate from text: {e}")
        
        # Fallback: simple split into cards
        lines = [l.strip() for l in text.split('\n') if l.strip()]
        cards = []
        
        chunk_size = 5
        for i in range(0, len(lines), chunk_size):
            chunk = lines[i:i+chunk_size]
            blocks = [{
                "id": str(uuid4()),
                "type": "text",
                "content": {"html": "<p>" + "</p><p>".join(chunk) + "</p>"},
                "style": {"alignment": "left"},
                "order": 0
            }]
            
            cards.append({
                "id": str(uuid4()),
                "order": len(cards),
                "layout": "full",
                "background": {"type": "solid", "value": "#0a0a0f"},
                "blocks": blocks,
                "speaker_notes": "",
                "transition": {"type": "fade", "duration": 300},
                "metadata": {"imported": True, "source": "text"}
            })
        
        return {
            "title": title,
            "theme": {
                "id": "midnight",
                "name": "Midnight",
                "colors": {"background": "#0a0a0f", "primary": "#6366f1", "text_primary": "#ffffff"}
            },
            "cards": cards
        }


import base64