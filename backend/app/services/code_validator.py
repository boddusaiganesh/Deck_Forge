# backend/app/services/code_validator.py
"""
Code Validator Service - Sanitizes and validates AI-generated HTML/CSS.
Ensures security and quality before rendering.
"""

import re
import logging
from typing import List, Tuple

from app.schemas import CodeValidationResult

logger = logging.getLogger(__name__)

# Maximum allowed sizes
MAX_HTML_SIZE = 50 * 1024  # 50KB
MAX_CSS_SIZE = 20 * 20 * 1024  # 20KB
MAX_TOTAL_SIZE = MAX_HTML_SIZE + MAX_CSS_SIZE

# Dangerous patterns to strip
DANGEROUS_TAGS = [
    '<script',
    '<object',
    '<embed',
    '<iframe',
    '<form',
    '<input',
    '<button',  # forms
    '<meta',
    '<link',    # external resources
    'javascript:',
    'onerror=',
    'onclick=',
    'onload=',
    'onmouseover=',
    'onfocus=',
    'onblur=',
    'expression(',
    'behavior:',
]

# Allowed URL patterns
ALLOWED_URL_PATTERNS = [
    r'^https://fonts\.googleapis\.com',
    r'^https://fonts\.gstatic\.com',
    r'^data:image/svg\+xml',
]


def _extract_css_urls(css: str) -> List[str]:
    """Extract all URL references from CSS."""
    url_pattern = r'url\(\s*[\"\']?([^\)\"\']+)[\"\']?\s*\)'
    return re.findall(url_pattern, css, re.IGNORECASE)


def _validate_urls(urls: List[str]) -> Tuple[List[str], List[str]]:
    """Validate that URLs are allowed."""
    valid_urls = []
    invalid_urls = []
    
    for url in urls:
        is_allowed = False
        for pattern in ALLOWED_URL_PATTERNS:
            if re.match(pattern, url, re.IGNORECASE):
                is_allowed = True
                break
        
        if is_allowed:
            valid_urls.append(url)
        else:
            invalid_urls.append(url)
    
    return valid_urls, invalid_urls


def _sanitize_html(html: str) -> str:
    """Remove dangerous elements from HTML."""
    sanitized = html
    
    # Remove script tags completely
    sanitized = re.sub(r'<script[^>]*>.*?</script>', '', sanitized, flags=re.IGNORECASE | re.DOTALL)
    sanitized = re.sub(r'<script[^>]*/>', '', sanitized, flags=re.IGNORECASE)
    
    # Remove object, embed, iframe
    sanitized = re.sub(r'<object[^>]*>.*?</object>', '', sanitized, flags=re.IGNORECASE | re.DOTALL)
    sanitized = re.sub(r'<embed[^>]*/?>', '', sanitized, flags=re.IGNORECASE)
    sanitized = re.sub(r'<iframe[^>]*>.*?</iframe>', '', sanitized, flags=re.IGNORECASE | re.DOTALL)
    
    # Remove form elements
    sanitized = re.sub(r'<form[^>]*>.*?</form>', '', sanitized, flags=re.IGNORECASE | re.DOTALL)
    sanitized = re.sub(r'<input[^>]*/?>', '', sanitized, flags=re.IGNORECASE)
    sanitized = re.sub(r'<button[^>]*>.*?</button>', '', sanitized, flags=re.IGNORECASE | re.DOTALL)
    sanitized = re.sub(r'<select[^>]*>.*?</select>', '', sanitized, flags=re.IGNORECASE | re.DOTALL)
    sanitized = re.sub(r'<textarea[^>]*>.*?</textarea>', '', sanitized, flags=re.IGNORECASE | re.DOTALL)
    
    # Remove event handlers
    sanitized = re.sub(r'\s*on\w+\s*=\s*["\'][^"\']*["\']', '', sanitized, flags=re.IGNORECASE)
    sanitized = re.sub(r'\s*on\w+\s*=\s*[^\s>]+', '', sanitized, flags=re.IGNORECASE)
    
    # Remove javascript: URLs
    sanitized = re.sub(r'javascript:[^\s<>"{}]+', '', sanitized, flags=re.IGNORECASE)
    
    # Remove data: URLs except small SVGs
    sanitized = re.sub(r'data:image/(?!svg\+xml)[^,]+,[^\s<>"{}]+', '', sanitized, flags=re.IGNORECASE)
    
    return sanitized


def _sanitize_css(css: str) -> str:
    """Remove dangerous properties from CSS."""
    sanitized = css
    
    # Remove expression() (IE-specific, dangerous)
    sanitized = re.sub(r'expression\s*\([^)]*\)', '', sanitized, flags=re.IGNORECASE)
    
    # Remove behavior: (IE-specific)
    sanitized = re.sub(r'behavior\s*:[^;]+;', '', sanitized, flags=re.IGNORECASE)
    
    # Remove -moz-binding (Firefox-specific)
    sanitized = re.sub(r'-moz-binding\s*:[^;]+;', '', sanitized, flags=re.IGNORECASE)
    
    # Remove @import except Google Fonts
    lines = sanitized.split('\n')
    filtered_lines = []
    for line in lines:
        if '@import' in line:
            if 'fonts.googleapis.com' in line or 'fonts.gstatic.com' in line:
                filtered_lines.append(line)
            # Skip other @import statements
        else:
            filtered_lines.append(line)
    
    sanitized = '\n'.join(filtered_lines)
    
    return sanitized


def _check_html_structure(html: str) -> List[str]:
    """Check HTML structure for issues."""
    issues = []
    
    # Simple check - not perfect but catches major issues
    if '<div' in html and '</div>' not in html:
        issues.append("Possible unclosed <div> tag")
    
    if '<style' in html and '</style>' not in html:
        issues.append("Possible unclosed <style> tag")
    
    return issues


def _extract_heading(html: str) -> str:
    """Extract heading from HTML for metadata."""
    # Try to find h1, h2, or title
    h1_match = re.search(r'<h1[^>]*>([^<]+)</h1>', html, re.IGNORECASE)
    if h1_match:
        return h1_match.group(1).strip()
    
    h2_match = re.search(r'<h2[^>]*>([^<]+)</h2>', html, re.IGNORECASE)
    if h2_match:
        return h2_match.group(1).strip()
    
    # Try to find any text in a large font
    style_match = re.search(r'font-size:\s*(\d+)px[^>]*>([^<]+)<', html, re.IGNORECASE)
    if style_match and int(style_match.group(1)) >= 36:
        return style_match.group(2).strip()
    
    return "Untitled Slide"


def validate_code(html: str, css: str) -> CodeValidationResult:
    """
    Validate and sanitize AI-generated code.
    
    Returns a CodeValidationResult with:
    - valid: bool indicating if code passed validation
    - errors: list of critical errors
    - warnings: list of non-critical issues
    - sanitized_html: cleaned HTML
    - sanitized_css: cleaned CSS
    """
    errors = []
    warnings = []
    
    # Size checks
    html_size = len(html.encode('utf-8'))
    css_size = len(css.encode('utf-8'))
    total_size = html_size + css_size
    
    if html_size > MAX_HTML_SIZE:
        errors.append(f"HTML exceeds maximum size: {html_size}KB > {MAX_HTML_SIZE}KB")
    
    if css_size > MAX_CSS_SIZE:
        errors.append(f"CSS exceeds maximum size: {css_size}KB > {MAX_CSS_SIZE}KB")
    
    if total_size > MAX_TOTAL_SIZE:
        warnings.append(f"Total size is large: {total_size}KB. Consider optimizing.")
    
    # Security checks - HTML
    html_lower = html.lower()
    for dangerous in DANGEROUS_TAGS:
        if dangerous.lower() in html_lower:
            errors.append(f"Dangerous pattern found in HTML: {dangerous}")
    
    # Security checks - CSS
    css_urls = _extract_css_urls(css)
    _, invalid_urls = _validate_urls(css_urls)
    
    if invalid_urls:
        errors.append(f"Disallowed URLs in CSS: {invalid_urls}")
    
    # Structure checks
    structure_issues = _check_html_structure(html)
    warnings.extend(structure_issues)
    
    # Sanitize
    sanitized_html = _sanitize_html(html)
    sanitized_css = _sanitize_css(css)
    
    # Check if sanitization changed anything (possible injection attempt)
    if sanitized_html != html:
        warnings.append("Some unsafe content was removed from HTML")
    
    if sanitized_css != css:
        warnings.append("Some unsafe CSS properties were removed")
    
    # Extract heading for accessibility
    heading = _extract_heading(sanitized_html)
    if not heading or heading == "Untitled Slide":
        warnings.append("No clear heading found - may affect accessibility")
    
    # Determine validity
    is_valid = len(errors) == 0
    
    if is_valid:
        logger.info(f"Code validation passed (HTML: {html_size}B, CSS: {css_size}B)")
    else:
        logger.warning(f"Code validation failed: {errors}")
    
    return CodeValidationResult(
        valid=is_valid,
        errors=errors,
        warnings=warnings,
        sanitized_html=sanitized_html,
        sanitized_css=sanitized_css
    )
