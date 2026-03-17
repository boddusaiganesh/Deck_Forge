# backend/app/services/version_history.py
"""
Version History Service
Tracks all changes to presentations with full version snapshots.
"""

import uuid
import logging
from datetime import datetime
from typing import Optional, List
from copy import deepcopy

from app.schemas import Presentation, Slide, VersionEntry

logger = logging.getLogger(__name__)

_presentation_versions: dict[str, List[VersionEntry]] = {}


def create_version(
    presentation_id: str,
    slides: List[Slide],
    action: str,
    author: str = "ai"
) -> VersionEntry:
    """
    Create a new version entry for a presentation.
    
    Args:
        presentation_id: ID of the presentation
        slides: Current slides
        action: Description of the action that created this version
        author: Who created this version (ai/user)
        
    Returns:
        The created version entry
    """
    if presentation_id not in _presentation_versions:
        _presentation_versions[presentation_id] = []
    
    version_id = str(uuid.uuid4())[:8]
    
    version = VersionEntry(
        version_id=version_id,
        timestamp=datetime.utcnow().isoformat(),
        action=action,
        author=author,
        slides=deepcopy(slides),
        diff_summary=None
    )
    
    if len(_presentation_versions[presentation_id]) > 0:
        prev_version = _presentation_versions[presentation_id][-1]
        version.diff_summary = _compute_diff(prev_version.slides, slides)
    
    _presentation_versions[presentation_id].append(version)
    
    logger.info(f"Created version {version_id} for presentation {presentation_id}: {action}")
    
    return version


def get_versions(presentation_id: str) -> List[VersionEntry]:
    """
    Get all versions for a presentation.
    
    Args:
        presentation_id: ID of the presentation
        
    Returns:
        List of version entries
    """
    return _presentation_versions.get(presentation_id, [])


def get_version(presentation_id: str, version_id: str) -> Optional[VersionEntry]:
    """
    Get a specific version.
    
    Args:
        presentation_id: ID of the presentation
        version_id: ID of the version
        
    Returns:
        The version entry or None if not found
    """
    versions = _presentation_versions.get(presentation_id, [])
    for v in versions:
        if v.version_id == version_id:
            return v
    return None


def rollback_to_version(presentation_id: str, version_id: str) -> Optional[List[Slide]]:
    """
    Rollback a presentation to a specific version.
    
    Args:
        presentation_id: ID of the presentation
        version_id: ID of the version to rollback to
        
    Returns:
        The slides from that version or None if not found
    """
    version = get_version(presentation_id, version_id)
    if not version:
        logger.warning(f"Version {version_id} not found for presentation {presentation_id}")
        return None
    
    new_version = create_version(
        presentation_id=presentation_id,
        slides=version.slides,
        action=f"Rolled back to version {version_id}",
        author="user"
    )
    
    logger.info(f"Rolled back presentation {presentation_id} to version {version_id}")
    
    return version.slides


def _compute_diff(old_slides: List[Slide], new_slides: List[Slide]) -> str:
    """Compute a human-readable diff summary between two slide sets."""
    changes = []
    
    old_count = len(old_slides)
    new_count = len(new_slides)
    
    if old_count != new_count:
        changes.append(f"Slide count: {old_count} → {new_count}")
    
    for i in range(min(old_count, new_count)):
        old_slide = old_slides[i]
        new_slide = new_slides[i]
        
        if old_slide.mode != new_slide.mode:
            changes.append(f"Slide {i+1}: mode changed to {new_slide.mode}")
        
        if old_slide.layout != new_slide.layout:
            changes.append(f"Slide {i+1}: layout {old_slide.layout} → {new_slide.layout}")
        
        if old_slide.gradient != new_slide.gradient:
            changes.append(f"Slide {i+1}: gradient changed")
        
        if old_slide.mode == "code" and new_slide.mode == "code":
            if old_slide.code_content and new_slide.code_content:
                old_heading = old_slide.code_content.metadata.heading if old_slide.code_content.metadata else ""
                new_heading = new_slide.code_content.metadata.heading if new_slide.code_content.metadata else ""
                if old_heading != new_heading:
                    changes.append(f"Slide {i+1}: heading changed to '{new_heading}'")
    
    if not changes:
        return "Minor changes"
    
    return "; ".join(changes[:5])


def clear_versions(presentation_id: str):
    """Clear all versions for a presentation."""
    if presentation_id in _presentation_versions:
        del _presentation_versions[presentation_id]
        logger.info(f"Cleared version history for presentation {presentation_id}")
