# backend/app/services/version_history.py
"""
Version History Service
Tracks all changes to presentations with full version snapshots.
Now persists to database instead of in-memory storage.
"""

import uuid
import json
import logging
from datetime import datetime
from typing import Optional, List, TYPE_CHECKING
from copy import deepcopy

from app.schemas import Presentation, Slide, VersionEntry

if TYPE_CHECKING:
    from sqlalchemy.orm import Session
    from app.models import Version

logger = logging.getLogger(__name__)

_db_session: "Session" = None


def init_db_session(session: "Session"):
    """Initialize the database session for version history."""
    global _db_session
    _db_session = session


def create_version(
    presentation_id: str,
    slides: List[Slide],
    action: str,
    author: str = "ai",
    user_id: str = None
) -> VersionEntry:
    """
    Create a new version entry for a presentation and persist to database.
    
    Args:
        presentation_id: ID of the presentation
        slides: Current slides
        action: Description of the action that created this version
        author: Who created this version (ai/user)
        user_id: ID of the user making the change
        
    Returns:
        The created version entry
    """
    from app.models import Version, Presentation as PresentationModel
    
    version_id = str(uuid.uuid4())[:8]
    
    # Serialize slides to JSON
    slides_json = json.dumps([slide.model_dump() if hasattr(slide, 'model_dump') else slide for slide in slides], default=str)
    
    # Calculate diff from previous version
    diff_summary = None
    if _db_session:
        try:
            prev_version = _db_session.query(Version).filter(
                Version.presentation_id == presentation_id
            ).order_by(Version.version_number.desc()).first()
            
            if prev_version:
                diff_summary = _compute_diff(
                    json.loads(prev_version.slides_json) if prev_version.slides_json else [],
                    slides
                )
        except Exception as e:
            logger.warning(f"Failed to compute diff: {e}")
    
    # Get next version number
    version_number = 1
    if _db_session:
        try:
            latest = _db_session.query(Version).filter(
                Version.presentation_id == presentation_id
            ).order_by(Version.version_number.desc()).first()
            if latest:
                version_number = latest.version_number + 1
        except Exception as e:
            logger.warning(f"Failed to get version number: {e}")
    
    # Create version entry
    version_entry = VersionEntry(
        version_id=version_id,
        timestamp=datetime.utcnow().isoformat(),
        action=action,
        author=author,
        slides=deepcopy(slides),
        diff_summary=diff_summary
    )
    
    # Persist to database
    if _db_session:
        try:
            db_version = Version(
                id=version_id,
                presentation_id=presentation_id,
                version_number=version_number,
                slides_json=slides_json,
                change_description=action,
                created_by=user_id,
                created_at=datetime.utcnow()
            )
            _db_session.add(db_version)
            _db_session.commit()
            logger.info(f"Persisted version {version_id} (v{version_number}) for presentation {presentation_id}")
        except Exception as e:
            logger.error(f"Failed to persist version: {e}")
            _db_session.rollback()
    
    return version_entry


def get_versions(presentation_id: str) -> List[VersionEntry]:
    """
    Get all versions for a presentation from database.
    
    Args:
        presentation_id: ID of the presentation
        
    Returns:
        List of version entries
    """
    from app.models import Version
    
    versions = []
    
    if _db_session:
        try:
            db_versions = _db_session.query(Version).filter(
                Version.presentation_id == presentation_id
            ).order_by(Version.version_number.desc()).all()
            
            for v in db_versions:
                slides = []
                if v.slides_json:
                    try:
                        slides = json.loads(v.slides_json)
                    except json.JSONDecodeError:
                        slides = []
                
                versions.append(VersionEntry(
                    version_id=v.id,
                    timestamp=v.created_at.isoformat() if v.created_at else "",
                    action=v.change_description or "",
                    author=v.created_by or "unknown",
                    slides=slides,
                    diff_summary=None
                ))
        except Exception as e:
            logger.error(f"Failed to get versions from database: {e}")
            # Fallback to empty list
            versions = []
    else:
        logger.warning("Database session not initialized, returning empty versions")
    
    return versions


def get_version(presentation_id: str, version_id: str) -> Optional[VersionEntry]:
    """
    Get a specific version from database.
    
    Args:
        presentation_id: ID of the presentation
        version_id: ID of the version
        
    Returns:
        The version entry or None if not found
    """
    from app.models import Version
    
    if not _db_session:
        return None
    
    try:
        v = _db_session.query(Version).filter(
            Version.presentation_id == presentation_id,
            Version.id == version_id
        ).first()
        
        if not v:
            return None
        
        slides = []
        if v.slides_json:
            try:
                slides = json.loads(v.slides_json)
            except json.JSONDecodeError:
                slides = []
        
        return VersionEntry(
            version_id=v.id,
            timestamp=v.created_at.isoformat() if v.created_at else "",
            action=v.change_description or "",
            author=v.created_by or "unknown",
            slides=slides,
            diff_summary=None
        )
    except Exception as e:
        logger.error(f"Failed to get version from database: {e}")
        return None


def rollback_to_version(presentation_id: str, version_id: str, user_id: str = None) -> Optional[List[Slide]]:
    """
    Rollback a presentation to a specific version.
    
    Args:
        presentation_id: ID of the presentation
        version_id: ID of the version to rollback to
        user_id: ID of the user performing rollback
        
    Returns:
        The slides from that version or None if not found
    """
    version = get_version(presentation_id, version_id)
    if not version:
        logger.warning(f"Version {version_id} not found for presentation {presentation_id}")
        return None
    
    # Create a new version entry for the rollback
    new_version = create_version(
        presentation_id=presentation_id,
        slides=version.slides,
        action=f"Rolled back to version {version_id}",
        author="user",
        user_id=user_id
    )
    
    logger.info(f"Rolled back presentation {presentation_id} to version {version_id}")
    
    return version.slides


def _compute_diff(old_slides: List[dict], new_slides: List[dict]) -> str:
    """Compute a human-readable diff summary between two slide sets."""
    changes = []
    
    old_count = len(old_slides)
    new_count = len(new_slides)
    
    if old_count != new_count:
        changes.append(f"Slide count: {old_count} → {new_count}")
    
    for i in range(min(old_count, new_count)):
        old_slide = old_slides[i] if isinstance(old_slides[i], dict) else old_slides[i].model_dump() if hasattr(old_slides[i], 'model_dump') else {}
        new_slide = new_slides[i] if isinstance(new_slides[i], dict) else new_slides[i].model_dump() if hasattr(new_slides[i], 'model_dump') else {}
        
        old_mode = old_slide.get('mode', 'template')
        new_mode = new_slide.get('mode', 'template')
        
        if old_mode != new_mode:
            changes.append(f"Slide {i+1}: mode changed to {new_mode}")
        
        old_layout = old_slide.get('layout', '')
        new_layout = new_slide.get('layout', '')
        if old_layout != new_layout:
            changes.append(f"Slide {i+1}: layout {old_layout} → {new_layout}")
        
        old_gradient = old_slide.get('gradient', '')
        new_gradient = new_slide.get('gradient', '')
        if old_gradient != new_gradient:
            changes.append(f"Slide {i+1}: gradient changed")
        
        if old_mode == "code" and new_mode == "code":
            old_code_content = old_slide.get('code_content', {})
            new_code_content = new_slide.get('code_content', {})
            
            if old_code_content and new_code_content:
                old_heading = old_code_content.get('metadata', {}).get('heading', '') if isinstance(old_code_content.get('metadata'), dict) else getattr(old_code_content.get('metadata'), 'heading', '')
                new_heading = new_code_content.get('metadata', {}).get('heading', '') if isinstance(new_code_content.get('metadata'), dict) else getattr(new_code_content.get('metadata'), 'heading', '')
                if old_heading != new_heading:
                    changes.append(f"Slide {i+1}: heading changed to '{new_heading}'")
    
    if not changes:
        return "Minor changes"
    
    return "; ".join(changes[:5])


def clear_versions(presentation_id: str):
    """Clear all versions for a presentation from database."""
    from app.models import Version
    
    if _db_session:
        try:
            _db_session.query(Version).filter(
                Version.presentation_id == presentation_id
            ).delete()
            _db_session.commit()
            logger.info(f"Cleared version history for presentation {presentation_id}")
        except Exception as e:
            logger.error(f"Failed to clear versions: {e}")
            _db_session.rollback()
