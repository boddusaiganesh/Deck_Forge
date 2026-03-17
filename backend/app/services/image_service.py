# backend/app/services/image_service.py
"""
Image Service — Fetches relevant images from Unsplash API.
Falls back gracefully if no API key is configured.
"""

import logging
from typing import Optional

import httpx

from app.config import settings

logger = logging.getLogger(__name__)

# Cache to avoid duplicate API calls for the same query
_image_cache: dict[str, Optional[str]] = {}


async def search_image(query: str) -> Optional[str]:
    """
    Search Unsplash for a landscape image matching the query.

    Returns:
        Image URL string, or None if unavailable.
    """
    if not settings.UNSPLASH_ACCESS_KEY:
        logger.debug("Unsplash API key not configured, skipping image search")
        return None

    if not query or not query.strip():
        return None

    # Check cache first
    cache_key = query.strip().lower()
    if cache_key in _image_cache:
        logger.debug(f"Image cache hit for: {cache_key}")
        return _image_cache[cache_key]

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(
                "https://api.unsplash.com/search/photos",
                params={
                    "query": query,
                    "per_page": 1,
                    "orientation": "landscape",
                    "content_filter": "high",
                },
                headers={
                    "Authorization": f"Client-ID {settings.UNSPLASH_ACCESS_KEY}"
                },
            )
            response.raise_for_status()
            data = response.json()

            if data.get("results") and len(data["results"]) > 0:
                url = data["results"][0]["urls"].get("regular")
                _image_cache[cache_key] = url
                logger.info(f"Found image for '{query}': {url[:80]}...")
                return url
            else:
                logger.info(f"No Unsplash results for: {query}")
                _image_cache[cache_key] = None
                return None

    except httpx.TimeoutException:
        logger.warning(f"Unsplash API timeout for query: {query}")
        return None
    except httpx.HTTPStatusError as e:
        logger.warning(f"Unsplash API error {e.response.status_code} for: {query}")
        return None
    except Exception as e:
        logger.warning(f"Unexpected error fetching image for '{query}': {e}")
        return None


async def enrich_slides_with_images(slides: list) -> list:
    """
    Process all slides and fetch images for those with image_query but no image_url.
    """
    for slide in slides:
        content = slide.content
        if content.image_query and not content.image_url:
            url = await search_image(content.image_query)
            if url:
                content.image_url = url
    return slides
