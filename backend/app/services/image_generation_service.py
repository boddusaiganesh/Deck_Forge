# backend/app/services/image_generation_service.py
"""
AI Image Generation Service - DALL-E integration for AI-generated images.
"""

import logging
import base64
import io
from typing import Optional
from datetime import datetime

logger = logging.getLogger(__name__)

# Image generation cache
_image_generation_cache: dict[str, str] = {}


async def generate_image(
    prompt: str,
    size: str = "1024x1024",
    quality: str = "standard",
    style: Optional[str] = None,
) -> Optional[str]:
    """
    Generate an image using DALL-E 3 API.
    
    Args:
        prompt: Description of the image to generate
        size: Image size (1024x1024, 1024x1792, or 1792x1024)
        quality: Image quality (standard or hd)
        style: Image style (vivid or natural)
    
    Returns:
        Base64-encoded image data URL or None if failed
    """
    from app.config import settings
    
    if not settings.OPENAI_API_KEY:
        logger.warning("OPENAI_API_KEY not configured, cannot generate images")
        return None
    
    cache_key = f"{prompt}:{size}:{quality}:{style}"
    if cache_key in _image_generation_cache:
        logger.info(f"Using cached AI image for: {prompt[:50]}...")
        return _image_generation_cache[cache_key]
    
    try:
        import httpx
        
        headers = {
            "Authorization": f"Bearer {settings.OPENAI_API_KEY}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "model": "dall-e-3",
            "prompt": prompt,
            "size": size,
            "quality": quality,
            "n": 1,
        }
        
        if style:
            payload["style"] = style
        
        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                "https://api.openai.com/v1/images/generations",
                headers=headers,
                json=payload
            )
            response.raise_for_status()
            
            data = response.json()
            
            if data.get("data") and len(data["data"]) > 0:
                image_url = data["data"][0].get("url")
                
                if image_url:
                    # Download the image
                    img_response = await client.get(image_url)
                    img_response.raise_for_status()
                    
                    # Convert to base64 data URL
                    img_bytes = img_response.content
                    b64 = base64.b64encode(img_bytes).decode()
                    data_url = f"data:image/png;base64,{b64}"
                    
                    _image_generation_cache[cache_key] = data_url
                    logger.info(f"Generated AI image: {prompt[:50]}...")
                    return data_url
            
            logger.warning(f"No image generated for prompt: {prompt[:50]}")
            return None
            
    except httpx.TimeoutException:
        logger.error(f"DALL-E API timeout for prompt: {prompt[:50]}")
        return None
    except httpx.HTTPStatusError as e:
        logger.error(f"DALL-E API error {e.response.status_code}: {e.response.text}")
        return None
    except Exception as e:
        logger.error(f"Unexpected error generating image: {e}")
        return None


async def generate_variation(
    image_data_url: str,
    size: str = "1024x1024",
) -> Optional[str]:
    """
    Generate a variation of an existing image.
    
    Args:
        image_data_url: Base64 data URL of the original image
        size: Output size
    
    Returns:
        Base64-encoded image data URL or None if failed
    """
    from app.config import settings
    
    if not settings.OPENAI_API_KEY:
        logger.warning("OPENAI_API_KEY not configured")
        return None
    
    try:
        import httpx
        import json
        
        # Extract base64 data
        if "," in image_data_url:
            b64_data = image_data_url.split(",", 1)[1]
        else:
            b64_data = image_data_url
        
        # Decode, re-encode as binary
        img_bytes = base64.b64decode(b64_data)
        
        headers = {
            "Authorization": f"Bearer {settings.OPENAI_API_KEY}",
        }
        
        files = {
            "image": ("image.png", io.BytesIO(img_bytes), "image/png"),
        }
        
        data = {
            "model": "dall-e-2",
            "size": size,
            "n": "1",
        }
        
        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                "https://api.openai.com/v1/images/variations",
                headers=headers,
                files=files,
                data=data
            )
            response.raise_for_status()
            
            var_data = response.json()
            
            if var_data.get("data") and len(var_data["data"]) > 0:
                variation_url = var_data["data"][0].get("url")
                
                if variation_url:
                    img_response = await client.get(variation_url)
                    img_response.raise_for_status()
                    
                    var_bytes = img_response.content
                    var_b64 = base64.b64encode(var_bytes).decode()
                    return f"data:image/png;base64,{var_b64}"
        
        return None
        
    except Exception as e:
        logger.error(f"Error generating variation: {e}")
        return None


async def edit_image(
    image_data_url: str,
    prompt: str,
    mask_data_url: Optional[str] = None,
    size: str = "1024x1024",
) -> Optional[str]:
    """
    Edit an image using DALL-E with a prompt and optional mask.
    
    Args:
        image_data_url: Base64 data URL of the original image
        prompt: Description of desired edits
        mask_data_url: Optional base64 mask (transparent areas to edit)
        size: Output size
    
    Returns:
        Base64-encoded edited image data URL
    """
    from app.config import settings
    
    if not settings.OPENAI_API_KEY:
        logger.warning("OPENAI_API_KEY not configured")
        return None
    
    try:
        import httpx
        
        headers = {
            "Authorization": f"Bearer {settings.OPENAI_API_KEY}",
        }
        
        # Prepare image
        if "," in image_data_url:
            b64_image = image_data_url.split(",", 1)[1]
        else:
            b64_image = image_data_url
        
        image_bytes = base64.b64decode(b64_image)
        
        files = {
            "image": ("image.png", io.BytesIO(image_bytes), "image/png"),
        }
        
        data = {
            "model": "dall-e-2",
            "prompt": prompt,
            "size": size,
            "n": "1",
        }
        
        if mask_data_url:
            if "," in mask_data_url:
                b64_mask = mask_data_url.split(",", 1)[1]
            else:
                b64_mask = mask_data_url
            mask_bytes = base64.b64decode(b64_mask)
            files["mask"] = ("mask.png", io.BytesIO(mask_bytes), "image/png")
        
        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                "https://api.openai.com/v1/images/edits",
                headers=headers,
                files=files,
                data=data
            )
            response.raise_for_status()
            
            edit_data = response.json()
            
            if edit_data.get("data") and len(edit_data["data"]) > 0:
                edit_url = edit_data["data"][0].get("url")
                
                if edit_url:
                    img_response = await client.get(edit_url)
                    img_response.raise_for_status()
                    
                    edit_bytes = img_response.content
                    edit_b64 = base64.b64encode(edit_bytes).decode()
                    return f"data:image/png;base64,{edit_b64}"
        
        return None
        
    except Exception as e:
        logger.error(f"Error editing image: {e}")
        return None


# Stable Diffusion fallback (alternative to DALL-E)
async def generate_with_stable_diffusion(
    prompt: str,
    negative_prompt: str = "",
    width: int = 1024,
    height: int = 1024,
    steps: int = 30,
    cfg_scale: float = 7.5,
) -> Optional[str]:
    """
    Generate image using Stability AI Stable Diffusion API.
    
    This is an alternative to DALL-E if configured.
    """
    from app.config import settings
    
    if not settings.STABILITY_API_KEY:
        logger.debug("STABILITY_API_KEY not configured, skipping")
        return None
    
    try:
        import httpx
        import json
        
        headers = {
            "Authorization": f"Bearer {settings.STABILITY_API_KEY}",
            "Accept": "application/json"
        }
        
        payload = {
            "text_prompts": [
                {"text": prompt, "weight": 1.0}
            ],
            "cfg_scale": cfg_scale,
            "height": height,
            "width": width,
            "steps": steps,
            "samples": 1,
        }
        
        if negative_prompt:
            payload["text_prompts"].append({
                "text": negative_prompt,
                "weight": -1.0
            })
        
        async with httpx.AsyncClient(timeout=180.0) as client:
            response = await client.post(
                "https://api.stability.ai/v2beta/image-generation/text-to-image",
                headers=headers,
                json=payload
            )
            response.raise_for_status()
            
            data = response.json()
            
            if data.get("artifacts") and len(data["artifacts"]) > 0:
                b64_image = data["artifacts"][0].get("base64")
                return f"data:image/png;base64,{b64_image}"
        
        return None
        
    except Exception as e:
        logger.error(f"Error generating with Stable Diffusion: {e}")
        return None


def clear_image_cache():
    """Clear the image generation cache."""
    global _image_generation_cache
    _image_generation_cache.clear()
    logger.info("AI image cache cleared")
