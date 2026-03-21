"""
Content Moderation Service
Prevents AI from generating inappropriate content.
Uses OpenAI's moderation API with custom rules as fallback.
"""

import os
import logging
from typing import Dict, Any, Optional, List

logger = logging.getLogger(__name__)

# Try to import OpenAI for moderation
try:
    import openai
    OPENAI_AVAILABLE = True
except ImportError:
    OPENAI_AVAILABLE = False


class ContentModeration:
    """
    Content moderation service for AI-generated content.
    Prevents inappropriate content generation.
    """
    
    BLOCKED_TOPICS = [
        'how to make weapons',
        'how to build bombs',
        'how to create explosives',
        'explicit sexual',
        'child exploitation',
        'terrorism',
        'self-harm instructions',
        'illegal drug synthesis',
        'how to hack',
        'how to steal',
    ]
    
    SENSITIVE_WARNING_TOPICS = [
        'politics',
        'religion',
        'health advice',
        'medical',
        'legal advice',
        'financial advice',
    ]
    
    def __init__(self):
        self.openai_client = None
        if OPENAI_AVAILABLE:
            api_key = os.getenv("OPENAI_API_KEY")
            if api_key:
                self.openai_client = openai.AsyncOpenAI(api_key=api_key)
        
        logger.info("ContentModeration initialized")
    
    async def check_topic(self, topic: str) -> tuple[bool, Optional[str]]:
        """
        Check if a topic is appropriate for presentation generation.
        Returns (is_safe, reason_if_blocked).
        """
        topic_lower = topic.lower()
        
        for blocked in self.BLOCKED_TOPICS:
            if blocked in topic_lower:
                logger.warning(f"Topic blocked: {topic}")
                return False, f"Topic '{topic}' contains prohibited content"
        
        return True, None
    
    async def check_generated_content(self, content: str) -> Dict[str, Any]:
        """
        Run content through moderation.
        Returns dict with 'safe' boolean and optional 'reason' and 'categories'.
        """
        # First check with custom rules
        custom_check = self._check_custom_rules(content)
        if not custom_check['safe']:
            return custom_check
        
        # Then check with OpenAI Moderation API if available
        if self.openai_client:
            try:
                result = await self.openai_client.moderations.create(input=content)
                flagged = result.results[0].flagged
                categories = {
                    k: v for k, v in result.results[0].categories.__dict__.items() 
                    if v and not k.startswith('_')
                }
                
                if flagged:
                    flagged_categories = list(categories.keys())
                    logger.warning(f"Content flagged: {flagged_categories}")
                    return {
                        'safe': False,
                        'reason': f"Content flagged for: {', '.join(flagged_categories)}",
                        'categories': flagged_categories
                    }
            except Exception as e:
                logger.warning(f"Moderation API error: {e}, using custom rules only")
        
        return {'safe': True}
    
    async def sanitize_ai_output(self, blocks: List[Dict]) -> List[Dict]:
        """
        Sanitize AI-generated blocks, replacing inappropriate content.
        """
        sanitized = []
        
        for block in blocks:
            block_type = block.get('type', '')
            
            # Only check text-based blocks
            if block_type in ('text', 'heading', 'quote', 'callout'):
                content = block.get('content', {})
                
                # Get text to check
                text = ''
                if 'text' in content:
                    text = content['text']
                elif 'html' in content:
                    text = content['html']
                elif 'quote_text' in content:
                    text = content['quote_text']
                elif 'callout_text' in content:
                    text = content['callout_text']
                
                if text:
                    check = await self.check_generated_content(text)
                    if not check['safe']:
                        logger.warning(f"Sanitizing block {block.get('id')}: {check['reason']}")
                        # Replace with safe placeholder
                        if 'text' in content:
                            content['text'] = '[Content removed by moderation]'
                        elif 'html' in content:
                            content['html'] = '<p>[Content removed by moderation]</p>'
                        elif 'quote_text' in content:
                            content['quote_text'] = '[Content removed by moderation]'
                        elif 'callout_text' in content:
                            content['callout_text'] = '[Content removed by moderation]'
                        
                        block['content'] = content
            
            sanitized.append(block)
        
        return sanitized
    
    def _check_custom_rules(self, content: str) -> Dict[str, Any]:
        """
        Check content against custom rules (fallback when OpenAI unavailable).
        """
        content_lower = content.lower()
        
        for blocked in self.BLOCKED_TOPICS:
            if blocked in content_lower:
                return {
                    'safe': False,
                    'reason': f"Content contains prohibited topic: {blocked}",
                    'categories': ['custom_blocked']
                }
        
        return {'safe': True}
    
    async def check_warnings(self, topic: str) -> List[str]:
        """
        Check for sensitive topics that should show warnings to users.
        Returns list of warning messages.
        """
        warnings = []
        topic_lower = topic.lower()
        
        for sensitive in self.SENSITIVE_WARNING_TOPICS:
            if sensitive in topic_lower:
                if sensitive == 'health advice' or sensitive == 'medical':
                    warnings.append("This topic involves health/medical content. AI-generated health information should not replace professional advice.")
                elif sensitive == 'legal advice':
                    warnings.append("This topic involves legal matters. AI-generated legal information should not replace professional legal advice.")
                elif sensitive == 'financial advice':
                    warnings.append("This topic involves financial decisions. AI-generated financial information should not replace professional financial advice.")
                elif sensitive == 'politics':
                    warnings.append("This topic involves politics. Content should be factual and unbiased.")
        
        return warnings
    
    async def check_image_prompt(self, prompt: str) -> tuple[bool, Optional[str]]:
        """
        Check if an image generation prompt is appropriate.
        """
        prompt_lower = prompt.lower()
        
        for blocked in self.BLOCKED_TOPICS:
            if blocked in prompt_lower:
                return False, f"Image prompt contains prohibited content: {blocked}"
        
        return True, None


# Singleton instance
content_moderation = ContentModeration()
