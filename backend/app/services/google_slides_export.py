# backend/app/services/google_slides_export.py
"""
Google Slides Export Service
Exports presentations to Google Slides format using Google Slides API.
Requires Google OAuth2 setup.
"""

import logging
from typing import Optional, Dict, Any, List
from uuid import uuid4

logger = logging.getLogger(__name__)


class GoogleSlidesExportError(Exception):
    """Error during Google Slides export."""
    pass


class GoogleSlidesExporter:
    """
    Export presentations to Google Slides.
    
    Requires:
    - Google Cloud project with Google Slides API enabled
    - OAuth2 credentials (service account or user credentials)
    """
    
    def __init__(self, credentials=None):
        """
        Initialize with Google credentials.
        
        Args:
            credentials: Google OAuth2 credentials (optional, uses default if not provided)
        """
        self.credentials = credentials
        self._service = None
    
    async def _get_service(self):
        """Lazy-load the Google Slides API service."""
        if self._service is None:
            try:
                from googleapiclient.discovery import build
                from google.oauth2 import service_account
                
                # If no credentials provided, try to load from env
                if self.credentials is None:
                    # Use service account from environment
                    import json
                    import os
                    
                    service_account_info = os.getenv('GOOGLE_SERVICE_ACCOUNT_JSON')
                    if service_account_info:
                        credentials = service_account.Credentials.from_service_account_info(
                            json.loads(service_account_info),
                            scopes=[
                                'https://www.googleapis.com/auth/presentations',
                                'https://www.googleapis.com/auth/drive.file'
                            ]
                        )
                    else:
                        raise GoogleSlidesExportError(
                            "Google credentials not configured. "
                            "Set GOOGLE_SERVICE_ACCOUNT_JSON environment variable."
                        )
                else:
                    credentials = self.credentials
                
                self._service = build('slides', 'v1', credentials=credentials)
            except ImportError as e:
                raise GoogleSlidesExportError(
                    f"Google API client not installed: {e}. "
                    "Install with: pip install google-api-python-client"
                )
        
        return self._service
    
    async def export_presentation(
        self,
        presentation_data: Dict[str, Any],
        title: str = "DeckForge Presentation"
    ) -> Dict[str, Any]:
        """
        Export presentation to Google Slides.
        
        Args:
            presentation_data: The presentation deck data
            title: Title for the Google Slides presentation
            
        Returns:
            Dict with presentation_id and web_view_url
        """
        service = await self._get_service()
        
        # Create new presentation
        create_request = {
            'title': title
        }
        
        response = service.presentations().create(body=create_request).execute()
        presentation_id = response.get('presentation_id')
        
        logger.info(f"Created Google Slides presentation: {presentation_id}")
        
        # Add slides
        slides = presentation_data.get('slides', [])
        requests = []
        
        for i, slide_data in enumerate(slides):
            # Create slide request (blank slide)
            requests.append({
                'createSlide': {
                    'objectId': f'slide_{i}_{uuid4().hex[:8]}',
                    'slideLayoutReference': {
                        'layoutId': 'BLANK'
                    }
                }
            })
        
        # Batch execute requests
        if requests:
            batch_request = {'requests': requests}
            service.presentations().batchUpdate(
                presentationId=presentation_id,
                body=batch_request
            ).execute()
        
        # Get the web view URL
        web_view_url = f"https://docs.google.com/presentation/d/{presentation_id}/edit"
        
        return {
            'presentation_id': presentation_id,
            'web_view_url': web_view_url,
            'title': title
        }
    
    async def export_deck(
        self,
        deck_data: Dict[str, Any],
        user_id: str
    ) -> Dict[str, Any]:
        """
        Export a user's deck to Google Slides.
        
        Args:
            deck_data: The deck data
            user_id: User ID for tracking
            
        Returns:
            Dict with export result
        """
        title = deck_data.get('title', 'DeckForge Presentation')
        
        try:
            result = await self.export_presentation(deck_data, title)
            logger.info(f"Exported deck '{title}' to Google Slides: {result['presentation_id']}")
            return result
        except Exception as e:
            logger.error(f"Failed to export to Google Slides: {e}")
            raise GoogleSlidesExportError(f"Export failed: {str(e)}")


# ══════════════════════════════════════════════════════════
#  EXPORT FUNCTION FOR ROUTES
# ══════════════════════════════════════════════════════════

async def export_to_google_slides(
    deck_data: Dict[str, Any],
    user_id: str,
    credentials: Any = None
) -> Dict[str, Any]:
    """
    Export a deck to Google Slides.
    
    This is the main entry point for the API route.
    """
    exporter = GoogleSlidesExporter(credentials)
    return await exporter.export_deck(deck_data, user_id)


# ══════════════════════════════════════════════════════════
#  ALTERNATIVE: CREATE PPTX FOR GOOGLE SLIDES IMPORT
# ══════════════════════════════════════════════════════════

async def create_pptx_for_google_slides(deck_data: Dict[str, Any]) -> bytes:
    """
    Create a PPTX file optimized for importing to Google Slides.
    
    This is an alternative for users who don't have Google API access.
    """
    from app.services.export_engine import build_pptx
    
    # Build PPTX using existing engine
    pptx_data = await build_pptx(deck_data)
    return pptx_data